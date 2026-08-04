#!/usr/bin/env python3
"""
Sincroniza as tabelas do schema "public" de um banco de dados (DB1) com
snapshots locais em JSON e propaga as linhas novas para um segundo banco
de dados (DB2).

Para cada tabela encontrada em DB1:
  1. Se não existir um arquivo <tabela>.json na pasta de snapshots, ele é
     criado com todas as linhas da tabela (um objeto JSON por linha).
  2. Se o arquivo já existir, cada linha atual de DB1 é comparada com o
     conteúdo do arquivo (pela chave primária da tabela, ou pela linha
     inteira quando não há chave primária). As linhas que ainda não
     constam no arquivo formam a `pending_list` daquela tabela.
  3. A `pending_list` é usada para (a) atualizar o arquivo local,
     acrescentando essas linhas, e (b) inserir essas mesmas linhas em DB2
     (respeitando a ordem de dependência das foreign keys).

Uso:
    python3 sync_tables.py [--env-file .env] [--snapshots-dir DIR] [--dry-run]

Configuração (variáveis de ambiente, ex: em um arquivo .env):
    # DB1 (origem) - reaproveita os nomes já usados em .env.development
    POSTGRES_HOST=...
    POSTGRES_PORT=...
    POSTGRES_DB=...
    POSTGRES_USER=...
    POSTGRES_PASSWORD=...

    # DB2 (destino)
    DB2_POSTGRES_HOST=...
    DB2_POSTGRES_PORT=...
    DB2_POSTGRES_DB=...
    DB2_POSTGRES_USER=...
    DB2_POSTGRES_PASSWORD=...

Dependências: psycopg2-binary, python-dotenv
    pip install psycopg2-binary python-dotenv
"""

import argparse
import datetime
import decimal
import json
import uuid
from pathlib import Path

import psycopg2
import psycopg2.extras
from psycopg2 import sql
from dotenv import load_dotenv
import os

SNAPSHOTS_DIR_DEFAULT = Path(__file__).parent / "snapshots"


class RowEncoder(json.JSONEncoder):
    """Serializa tipos do psycopg2/Postgres que o json padrão não conhece."""

    def default(self, obj):
        if isinstance(obj, (datetime.date, datetime.datetime, datetime.time)):
            return obj.isoformat()
        if isinstance(obj, decimal.Decimal):
            return str(obj)
        if isinstance(obj, uuid.UUID):
            return str(obj)
        if isinstance(obj, (bytes, bytearray)):
            return obj.hex()
        return super().default(obj)


def db_config(prefix=""):
    def env(name, default=None):
        return os.environ.get(f"{prefix}{name}", default)

    return {
        "host": env("POSTGRES_HOST"),
        "port": env("POSTGRES_PORT"),
        "dbname": env("POSTGRES_DB"),
        "user": env("POSTGRES_USER"),
        "password": env("POSTGRES_PASSWORD"),
    }


def connect(config):
    return psycopg2.connect(**config)


def list_public_tables(conn):
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
            ORDER BY table_name
            """
        )
        return [row[0] for row in cur.fetchall()]


def get_primary_key_columns(conn, table_name):
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT kcu.column_name
            FROM information_schema.table_constraints tc
            JOIN information_schema.key_column_usage kcu
              ON tc.constraint_name = kcu.constraint_name
             AND tc.table_schema = kcu.table_schema
            WHERE tc.constraint_type = 'PRIMARY KEY'
              AND tc.table_schema = 'public'
              AND tc.table_name = %s
            ORDER BY kcu.ordinal_position
            """,
            (table_name,),
        )
        return [row[0] for row in cur.fetchall()]


def order_tables_by_dependency(conn, tables):
    """Ordena as tabelas de forma que uma tabela referenciada por FK sempre
    apareça antes da tabela que a referencia (necessário para inserir em
    DB2 sem violar constraints)."""
    deps = {t: set() for t in tables}
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT tc.table_name AS dependent_table,
                   ccu.table_name AS referenced_table
            FROM information_schema.table_constraints tc
            JOIN information_schema.constraint_column_usage ccu
              ON tc.constraint_name = ccu.constraint_name
             AND tc.table_schema = ccu.table_schema
            WHERE tc.constraint_type = 'FOREIGN KEY'
              AND tc.table_schema = 'public'
            """
        )
        for dependent, referenced in cur.fetchall():
            if dependent in deps and referenced in deps and dependent != referenced:
                deps[dependent].add(referenced)

    ordered = []
    visited = set()
    in_progress = set()

    def visit(table):
        if table in visited or table in in_progress:
            return
        in_progress.add(table)
        for referenced in deps.get(table, ()):
            visit(referenced)
        in_progress.discard(table)
        visited.add(table)
        ordered.append(table)

    for table in tables:
        visit(table)
    return ordered


def fetch_all_rows(conn, table_name, pk_columns):
    order_clause = sql.SQL("")
    if pk_columns:
        order_clause = sql.SQL(" ORDER BY {}").format(
            sql.SQL(", ").join(sql.Identifier(c) for c in pk_columns)
        )
    query = sql.SQL("SELECT * FROM {}").format(sql.Identifier(table_name)) + order_clause
    with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute(query)
        return [dict(row) for row in cur.fetchall()]


def row_identity(row, pk_columns):
    if pk_columns:
        return tuple(str(row[c]) for c in pk_columns)
    return tuple(sorted((k, str(v)) for k, v in row.items()))


def load_snapshot(path):
    if not path.exists():
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        print(f"  [aviso] {path.name} está com JSON inválido; tratando como vazio.")
        return []


def save_snapshot(path, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(rows, cls=RowEncoder, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )


def insert_rows(conn, table_name, rows, pk_columns, dry_run):
    if not rows:
        return 0
    if dry_run:
        print(f"  [dry-run] {len(rows)} linha(s) seriam inseridas em DB2.{table_name}")
        return len(rows)

    columns = list(rows[0].keys())
    query = sql.SQL("INSERT INTO {table} ({cols}) VALUES ({placeholders})").format(
        table=sql.Identifier(table_name),
        cols=sql.SQL(", ").join(sql.Identifier(c) for c in columns),
        placeholders=sql.SQL(", ").join([sql.Placeholder()] * len(columns)),
    )
    if pk_columns:
        query += sql.SQL(" ON CONFLICT ({}) DO NOTHING").format(
            sql.SQL(", ").join(sql.Identifier(c) for c in pk_columns)
        )

    inserted = 0
    with conn.cursor() as cur:
        for row in rows:
            try:
                cur.execute(query, [row[c] for c in columns])
                inserted += 1
            except Exception as exc:
                conn.rollback()
                print(f"  [erro] falha ao inserir linha em DB2.{table_name}: {exc}")
    return inserted


def process_table(db1_conn, db2_conn, table_name, snapshots_dir, dry_run):
    pk_columns = get_primary_key_columns(db1_conn, table_name)
    rows = fetch_all_rows(db1_conn, table_name, pk_columns)
    snapshot_path = snapshots_dir / f"{table_name}.json"

    existing_rows = load_snapshot(snapshot_path)

    if existing_rows is None:
        if not dry_run:
            save_snapshot(snapshot_path, rows)
        print(f"[{table_name}] arquivo criado com {len(rows)} linha(s).")
        return

    existing_keys = {row_identity(r, pk_columns) for r in existing_rows}
    pending_list = [r for r in rows if row_identity(r, pk_columns) not in existing_keys]

    if not pending_list:
        print(f"[{table_name}] nada pendente ({len(rows)} linha(s) já sincronizadas).")
        return

    if not dry_run:
        save_snapshot(snapshot_path, existing_rows + pending_list)

    inserted = insert_rows(db2_conn, table_name, pending_list, pk_columns, dry_run)
    print(
        f"[{table_name}] {len(pending_list)} linha(s) pendente(s); "
        f"{inserted} inserida(s) em DB2."
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--env-file", default=None, help="Caminho do arquivo .env")
    parser.add_argument(
        "--snapshots-dir",
        default=str(SNAPSHOTS_DIR_DEFAULT),
        help="Pasta onde os arquivos <tabela>.json são lidos/gravados",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Não grava arquivos nem insere em DB2, apenas mostra o que faria",
    )
    args = parser.parse_args()

    load_dotenv(args.env_file)
    snapshots_dir = Path(args.snapshots_dir)

    db1 = connect(db_config(prefix=""))
    db2 = connect(db_config(prefix="DB2_"))
    db2.autocommit = True

    try:
        tables = list_public_tables(db1)
        tables = order_tables_by_dependency(db1, tables)

        for table_name in tables:
            process_table(db1, db2, table_name, snapshots_dir, args.dry_run)
    finally:
        db1.close()
        db2.close()


if __name__ == "__main__":
    main()
