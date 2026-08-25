import {
  listDocuments,
  putDocument,
  deleteDocument,
  resolveUploadKey,
  getDownloadUrl,
} from "./documentStore";

const BUCKET = process.env.R2_BOLETINS_BUCKET;

function extractCompetencia(key) {
  const match = key.match(/(\d{4})-(\d{2})/);
  if (!match) return null;
  return `${match[1]}-${match[2]}`;
}

// Estrutura: {categoria}/BOL {ano}-{nº}.pdf — sufixo "-extra" quando o
// boletim é uma edição extra, fora da numeração normal.
export async function listBoletins(categoriaSlug) {
  const items = await listDocuments(BUCKET, `${categoriaSlug}/`);

  return items
    .map((item) => ({
      ...item,
      nome: item.nome.replace(/_/g, " "),
      // "-extra" pode vir seguido de "-2", "-3"... quando "Manter os dois" é
      // escolhido num conflito de upload (ver resolveUploadKey).
      tag: /-extra(-\d+)?\.pdf$/.test(item.key) ? "Extra" : null,
    }))
    .sort((a, b) => {
      const competenciaA = extractCompetencia(a.key);
      const competenciaB = extractCompetencia(b.key);
      if (competenciaA && competenciaB && competenciaA !== competenciaB) {
        return competenciaB.localeCompare(competenciaA);
      }
      return b.data - a.data;
    });
}

export function putBoletim(key, buffer) {
  return putDocument(BUCKET, key, buffer, "application/pdf");
}

export function deleteBoletim(key) {
  return deleteDocument(BUCKET, key);
}

export function resolveBoletimKey(key, resolution) {
  return resolveUploadKey(BUCKET, key, resolution);
}

export function getBoletimDownloadUrl(key) {
  return getDownloadUrl(BUCKET, key);
}
