#!/usr/bin/env python3
"""
Extrai o "Quadro de Obreiros" de um PDF do GOB e gera 3 arquivos JSON:

  1. <slug>-membros.json   -> dados cadastrais de cada obreiro
  2. <slug>-cargos.json    -> obreiros que ocupam cargos "oficiais" da loja
  3. <slug>-funcoes.json   -> obreiros com outros cargos (não oficiais)

Onde <slug> é derivado do nome da loja identificado no PDF
(ex: "135 - CARIDADE" -> "135-caridade").

Uso:
    python3 extract_obreiros.py caminho/para/arquivo.pdf [pasta_saida]

Dependências: pandas, pdfplumber
"""

import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import pandas as pd
import pdfplumber

# --------------------------------------------------------------------------
# Limites (x0) de cada coluna da tabela, em pontos PDF.
#
# Definidos não apenas pela posição do texto do cabeçalho, mas pela posição
# REAL onde o conteúdo de cada coluna começa a ser desenhado (que nem
# sempre coincide com o x0 do rótulo do cabeçalho — ex: a coluna "Título"
# tem rótulo em x≈466, mas o conteúdo às vezes começa em x≈446).
# Os pontos de corte abaixo foram calibrados a partir de uma inspeção
# palavra-a-palavra de todas as páginas do relatório.
# --------------------------------------------------------------------------
COLUMN_BOUNDS = {
    "num": (0, 60),
    "codigo": (60, 110),
    "nome": (110, 305),
    "grau": (305, 345),
    "cargo": (345, 427),
    "titulo": (427, 505),
    "rcl": (505, 700),
}

# Linha de "Nº" só tem dígitos -> identifica o início de um novo obreiro.
ROW_START_RE = re.compile(r"^\d+$")

# Tolerância (em pontos PDF) para considerar duas palavras como pertencentes
# à mesma linha visual da tabela, mesmo que seus baselines ('top') não
# coincidam exatamente — o que acontece com frequência entre colunas
# diferentes na mesma linha deste relatório.
LINE_TOLERANCE = 3.0


def cluster_lines(words, tolerance: float = LINE_TOLERANCE):
    """Agrupa palavras em linhas físicas tolerando pequenas variações de
    'top' (baseline) entre colunas da mesma linha visual.

    Usar round(top) simples falha aqui: dentro da MESMA linha de obreiro,
    diferentes colunas (Nome, Grau, Cargo, Título...) podem ter 'top'
    ligeiramente diferentes (ex: 335.3 vs 336.8 vs 337.0), o que faz
    round() jogá-las em "linhas" distintas e embaralhar a ordem de leitura.
    Um clustering por proximidade resolve isso de forma robusta.
    """
    sorted_words = sorted(words, key=lambda w: w["top"])
    clusters = []  # cada item: [top_medio, [palavras]]
    for w in sorted_words:
        placed = False
        for cluster in clusters:
            if abs(cluster[0] - w["top"]) <= tolerance:
                cluster[1].append(w)
                n = len(cluster[1])
                cluster[0] = sum(x["top"] for x in cluster[1]) / n
                placed = True
                break
        if not placed:
            clusters.append([w["top"], [w]])
    clusters.sort(key=lambda c: c[0])
    return [sorted(c[1], key=lambda w: w["x0"]) for c in clusters]

# --------------------------------------------------------------------------
# Tabelas de tradução / regras de negócio pedidas
# --------------------------------------------------------------------------
DEGREE_MAP = {
    "1 AM": "Aprendiz Maçom",
    "2 CM": "Companheiro Maçom",
    "3 MM": "Mestre Maçom",
    "3 MI": "Mestre Instalado",
}

# Cargos "oficiais" (vão para o JSON de cargos / lista 2) e sua tradução.
OFFICIAL_POSITION_MAP = {
    "VEN.": "Venerável Mestre",
    "1º VIG.": "1º Vigilante",
    "2º VIG.": "2º Vigilante",
    "CHANC.": "Chanceler",
    "DEP. FED.": "Deputado Federal",
    "TES.": "Tesoureiro",
    "ORAD.": "Orador",
    "SEC.": "Secretário",
    "DEP. EST.": "Deputado Estadual",
}


def normalize_position_text(raw: str) -> str:
    """Normaliza abreviações de cargo para bater com OFFICIAL_POSITION_MAP.

    O texto extraído do PDF pode vir como "1º VIG.", "VEN.", "DEP. FED." etc,
    possivelmente com variação de espaços/maiúsculas. Esta função normaliza
    espaços e caixa para permitir o match com as chaves do dicionário acima.
    """
    text = re.sub(r"\s+", " ", raw.strip())
    return text.upper()


# Monta um índice de busca normalizado -> texto traduzido
_OFFICIAL_LOOKUP = {normalize_position_text(k): v for k, v in OFFICIAL_POSITION_MAP.items()}


def title_case_pt(text: str) -> str:
    """Converte para 'Primeira Letra Maiuscula' preservando conectores comuns
    em minúsculo (de, da, do, das, dos, e) — exceto se forem a primeira
    palavra do texto. Iniciais/siglas como 'A.G.' são mantidas em maiúsculo.
    """
    LOWER_WORDS = {"de", "da", "do", "das", "dos", "e"}
    words = text.strip().split()
    result = []
    for i, w in enumerate(words):
        # Sigla/iniciais no padrão "A.G." ou "D." -> mantém maiúsculo
        if re.fullmatch(r"(?:[A-ZÀ-Ý]\.){1,}", w, flags=re.IGNORECASE):
            result.append(w.upper())
            continue
        wl = w.lower()
        if i > 0 and wl in LOWER_WORDS:
            result.append(wl)
        else:
            # capitaliza preservando acentos (str.capitalize cobre bem aqui)
            result.append(wl.capitalize())
    return " ".join(result)


def slugify_lodge(lodge_name: str) -> str:
    """'135 - CARIDADE' -> '135-caridade'"""
    text = lodge_name.strip().lower()
    text = re.sub(r"\s*-\s*", "-", text)
    text = re.sub(r"\s+", "-", text)
    text = re.sub(r"[^a-z0-9\-]", "", text)
    return text


# --------------------------------------------------------------------------
# Extração de palavras / montagem das linhas lógicas da tabela
# --------------------------------------------------------------------------
def classify_column(x0: float) -> str:
    for col, (lo, hi) in COLUMN_BOUNDS.items():
        if lo <= x0 < hi:
            return col
    return "other"


def extract_lodge_header(first_page_words):
    """Localiza o identificador da loja (ex: '135 - CARIDADE') no topo do PDF.

    O bloco aparece como palavras soltas próximas ao topo da primeira
    página, antes do cabeçalho da tabela ('Nº Código Nome Grau...').
    Procuramos um padrão '<dígitos> - <NOME...>' nas primeiras linhas.
    """
    # Junta palavras na região superior da página (antes da tabela, top < 305)
    top_words = [w for w in first_page_words if 0 < w["top"] < 305]
    physical_lines = cluster_lines(top_words, tolerance=2.0)

    for row_words in physical_lines:
        line_text = " ".join(w["text"] for w in row_words)
        m = re.match(r"^(\d+)\s*-\s*(.+)$", line_text.strip())
        if m:
            lodge_id = int(m.group(1))
            lodge_name = m.group(2).strip()
            return lodge_id, lodge_name
    raise ValueError("Não foi possível identificar a loja no cabeçalho do PDF.")


def extract_rows(pdf_path: str):
    """Lê todas as páginas do PDF e retorna uma lista de dicts, um por
    obreiro, com o texto bruto de cada coluna já remontado (juntando
    linhas de continuação, como nomes ou títulos que quebram em 2-3 linhas).
    """
    rows = []
    lodge_id = None
    lodge_name = None
    current = None  # linha (obreiro) em construção

    with pdfplumber.open(pdf_path) as pdf:
        for page_index, page in enumerate(pdf.pages):
            words = page.extract_words(use_text_flow=False, keep_blank_chars=False)
            words = [w for w in words if w["top"] > 0]  # remove lixo de coordenadas negativas

            if page_index == 0:
                lodge_id, lodge_name = extract_lodge_header(words)

            # Mantém apenas palavras abaixo do cabeçalho da tabela dessa página
            header_words = [w for w in words if w["text"] in ("Nº", "Rc.L/M.H")]
            if not header_words:
                continue
            table_top = max(w["top"] for w in header_words)

            table_words = [w for w in words if w["top"] > table_top + 2]

            # Ignora rodapé tipo "Página X de Y" e blocos de totais (página 3)
            table_words = [w for w in table_words if not w["text"].startswith("Página")]

            # A partir da linha "Total:" (ou do bloco de estatísticas que a
            # antecede, "Obreiros que recolhem...", "Obreiros Isentos:",
            # "Obreiros Artigo 27:") e da assinatura final, tudo é rodapé —
            # não faz parte da tabela de obreiros. Corta o restante da página.
            footer_starts = sorted(
                w["top"] for w in table_words
                if w["text"] in ("Total:", "Obreiros")
            )
            if footer_starts:
                table_words = [w for w in table_words if w["top"] < footer_starts[0]]

            # Agrupa por linha física (com tolerância — ver cluster_lines)
            physical_lines = cluster_lines(table_words)

            for row_words in physical_lines:
                # Classifica cada palavra na coluna correspondente
                cols = defaultdict(list)
                for w in row_words:
                    col = classify_column(w["x0"])
                    if col != "other":
                        cols[col].append(w["text"])

                num_tokens = cols.get("num", [])
                is_new_row = len(num_tokens) == 1 and ROW_START_RE.match(num_tokens[0])

                # Linhas de totais no rodapé da página 3 ("Total:", etc.) não
                # têm código numérico na coluna "codigo" -> ignoradas.
                codigo_tokens = cols.get("codigo", [])
                if is_new_row and not (len(codigo_tokens) == 1 and codigo_tokens[0].isdigit()):
                    is_new_row = False

                if is_new_row:
                    if current is not None:
                        rows.append(current)
                    current = {
                        "num": num_tokens[0],
                        "codigo": cols.get("codigo", [""])[0] if cols.get("codigo") else "",
                        "nome": list(cols.get("nome", [])),
                        "grau": list(cols.get("grau", [])),
                        "cargo": list(cols.get("cargo", [])),
                        "titulo": list(cols.get("titulo", [])),
                        "rcl": list(cols.get("rcl", [])),
                    }
                else:
                    # Linha de continuação (nome ou título quebrado em 2+ linhas)
                    if current is None:
                        continue  # lixo antes da primeira linha válida
                    current["nome"].extend(cols.get("nome", []))
                    current["grau"].extend(cols.get("grau", []))
                    current["cargo"].extend(cols.get("cargo", []))
                    current["titulo"].extend(cols.get("titulo", []))
                    current["rcl"].extend(cols.get("rcl", []))

        if current is not None:
            rows.append(current)

    return lodge_id, lodge_name, rows


def parse_rcl_is_primary(rcl_text: str) -> bool:
    """Rc.L/M.H: só números -> False (não é loja principal / recolhe em
    outra loja). Vazio, ou contendo letras -> True (ex: 'Isento',
    'Isento / 4140')."""
    text = rcl_text.strip()
    if text == "":
        return True
    digits_only = re.fullmatch(r"[\d/\s]+", text)
    return digits_only is None


def parse_position(cargo_text: str):
    """Retorna (cargo_oficial_traduzido_ou_None, is_official: bool)."""
    text = cargo_text.strip()
    if not text:
        return None, False
    normalized = normalize_position_text(text)
    if normalized in _OFFICIAL_LOOKUP:
        return _OFFICIAL_LOOKUP[normalized], True
    return None, False


def build_records(lodge_id: int, lodge_name: str, raw_rows):
    members = []
    positions = []
    other_positions = []

    for raw in raw_rows:
        codigo = raw["codigo"].strip()
        if not codigo:
            continue

        nome_raw = " ".join(raw["nome"]).strip()
        nome_raw = re.sub(r"\s+", " ", nome_raw)
        nome_formatado = title_case_pt(nome_raw)

        grau_raw = " ".join(raw["grau"]).strip()
        grau_raw = re.sub(r"\s+", " ", grau_raw)
        degree = DEGREE_MAP.get(grau_raw, grau_raw)

        cargo_raw = " ".join(raw["cargo"]).strip()
        cargo_raw = re.sub(r"\s+", " ", cargo_raw)

        titulo_raw = " ".join(raw["titulo"]).strip()
        titulo_raw = re.sub(r"\s+", " ", titulo_raw)

        rcl_raw = " ".join(raw["rcl"]).strip()
        rcl_raw = re.sub(r"\s+", " ", rcl_raw)

        # ---------- JSON 1: membros ----------
        members.append({
            "id": codigo,
            "name": nome_formatado,
            "status": "active",
            "degree": degree,
            "title": titulo_raw,
        })

        # ---------- JSON 2: cargos oficiais ----------
        is_primary = parse_rcl_is_primary(rcl_raw)
        official_position, is_official = parse_position(cargo_raw)
        positions.append({
            "member_id": codigo,
            "position": official_position,  # None quando não é cargo oficial
            "lodge_id": lodge_id,
            "is_primary": is_primary,
        })

        # ---------- JSON 3: outras funções ----------
        if cargo_raw and not is_official:
            other_positions.append({
                "member_id": codigo,
                "position": title_case_pt(cargo_raw),
            })

    return members, positions, other_positions


def main():
    if len(sys.argv) < 2:
        print("Uso: python3 extract_obreiros.py <arquivo.pdf> [pasta_saida]")
        sys.exit(1)

    pdf_path = sys.argv[1]
    out_dir = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(".")
    out_dir.mkdir(parents=True, exist_ok=True)

    lodge_id, lodge_name, raw_rows = extract_rows(pdf_path)
    members, positions, other_positions = build_records(lodge_id, lodge_name, raw_rows)

    # DataFrames com pandas (validação / normalização final + export)
    df_members = pd.DataFrame(members)
    df_positions = pd.DataFrame(positions)
    df_other_positions = pd.DataFrame(other_positions)

    slug = slugify_lodge(f"{lodge_id} - {lodge_name}")

    files = {
        f"{slug}-membros.json": df_members,
        f"{slug}-cargos.json": df_positions,
        f"{slug}-funcoes.json": df_other_positions,
    }

    for filename, df in files.items():
        out_path = out_dir / filename
        records = json.loads(df.to_json(orient="records", force_ascii=False))
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(records, f, ensure_ascii=False, indent=2)
        print(f"OK -> {out_path}  ({len(records)} registros)")

    print(f"\nLoja identificada: {lodge_id} - {lodge_name}")
    print(f"Total de obreiros extraídos: {len(members)}")


if __name__ == "__main__":
    main()
