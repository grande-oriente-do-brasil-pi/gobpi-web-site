import {
  listDocuments,
  putDocument,
  deleteDocument,
  resolveUploadKey,
  getDownloadUrl,
} from "./documentStore";

const BUCKET = process.env.R2_DOCUMENTOS_ADM_BUCKET;

export function listDocumentosAdm() {
  return listDocuments(BUCKET);
}

export function getDocumentoAdmDownloadUrl(key) {
  return getDownloadUrl(BUCKET, key);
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
