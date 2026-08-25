import { listDocuments, putDocument, deleteDocument } from "./documentStore";
import { getRiteBySlug } from "./rites";

const BUCKET = process.env.R2_RITUALISTICA_BUCKET;
const PUBLIC_URL = process.env.R2_RITUALISTICA_PUBLIC_URL;

// Estrutura: {grau}/{rito}/{arquivo}.pdf — o rito vem da pasta, não do nome
// do arquivo, para que a listagem possa filtrar por rito com confiança.
export async function listRitualisticaDocuments(grauSlug) {
  const items = await listDocuments(BUCKET, PUBLIC_URL, `${grauSlug}/`);

  return items
    .map((item) => {
      const [riteSlug, ...rest] = item.nome.split("/");
      const rite = getRiteBySlug(riteSlug);
      if (!rite || rest.length === 0) return null;
      return { ...item, nome: rest.join("/"), rite: rite.name };
    })
    .filter(Boolean);
}

export function putRitualisticaDocument(grauSlug, riteSlug, fileName, buffer) {
  return putDocument(
    BUCKET,
    `${grauSlug}/${riteSlug}/${fileName}`,
    buffer,
    "application/pdf",
  );
}

export function deleteRitualisticaDocument(key) {
  return deleteDocument(BUCKET, key);
}
