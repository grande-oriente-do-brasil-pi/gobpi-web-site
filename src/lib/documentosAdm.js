import {
  listDocuments,
  putDocument,
  deleteDocument,
  resolveUploadKey,
} from "./documentStore";

const BUCKET = process.env.R2_DOCUMENTOS_ADM_BUCKET;
const PUBLIC_URL = process.env.R2_DOCUMENTOS_ADM_PUBLIC_URL;

export function listDocumentosAdm() {
  return listDocuments(BUCKET, PUBLIC_URL);
}

export function resolveDocumentoAdmKey(key, resolution) {
  return resolveUploadKey(BUCKET, key, resolution);
}

export function putDocumentoAdm(key, buffer, contentType) {
  return putDocument(BUCKET, key, buffer, contentType);
}

export function deleteDocumentoAdm(key) {
  return deleteDocument(BUCKET, key);
}
