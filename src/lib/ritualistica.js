import {
  listDocuments,
  putDocument,
  deleteDocument,
  resolveUploadKey,
  getDownloadUrl,
} from "./documentStore";
import { getRiteBySlug } from "./rites";

const BUCKET = process.env.R2_RITUALISTICA_BUCKET;

// Estrutura: {grau}/{rito}/{arquivo}.pdf — o rito vem da pasta, não do nome
// do arquivo, para que a listagem possa filtrar por rito com confiança.
export async function listRitualisticaDocuments(grauSlug) {
  const items = await listDocuments(BUCKET, `${grauSlug}/`);

  return items
    .map((item) => {
      const [riteSlug, ...rest] = item.nome.split("/");
      const rite = getRiteBySlug(riteSlug);
      if (!rite || rest.length === 0) return null;
      return { ...item, nome: rest.join("/"), tag: rite.name };
    })
    .filter(Boolean);
}

export function putRitualisticaDocument(key, buffer) {
  return putDocument(BUCKET, key, buffer, "application/pdf");
}

export function deleteRitualisticaDocument(key) {
  return deleteDocument(BUCKET, key);
}

export function resolveRitualisticaKey(key, resolution) {
  return resolveUploadKey(BUCKET, key, resolution);
}

export function getRitualisticaDownloadUrl(key) {
  return getDownloadUrl(BUCKET, key);
}
