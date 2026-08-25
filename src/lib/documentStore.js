import {
  S3Client,
  ListObjectsV2Command,
  PutObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";

const client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

export async function listDocuments(bucket, publicUrl, prefix = "") {
  const command = new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix });
  const response = await client.send(command);

  return (response.Contents ?? [])
    .filter((obj) => obj.Key && obj.Size > 0 && !obj.Key.endsWith("/"))
    .sort((a, b) => b.LastModified - a.LastModified)
    .map((obj) => ({
      key: obj.Key,
      nome: obj.Key.slice(prefix.length).replace(/\.[^.]+$/, ""),
      url: `${publicUrl}/${obj.Key}`,
      tamanho: obj.Size,
      data: obj.LastModified,
    }));
}

export async function putDocument(bucket, key, buffer, contentType) {
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    }),
  );
}

export async function deleteDocument(bucket, key) {
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

export async function documentExists(bucket, key) {
  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch (err) {
    if (err.name === "NotFound" || err.$metadata?.httpStatusCode === 404)
      return false;
    throw err;
  }
}

// Decide a chave final de um upload dado um pedido de resolução de conflito:
// - sem conflito: usa a chave desejada.
// - conflito sem `resolution`: devolve { conflict: true } para o chamador
//   perguntar ao usuário antes de gravar qualquer coisa.
// - resolution "overwrite": usa a chave desejada mesmo (substitui).
// - resolution "keep-both": acrescenta "-2", "-3"... antes da extensão.
export async function resolveUploadKey(bucket, key, resolution) {
  const exists = await documentExists(bucket, key);
  if (!exists) return { key };
  if (!resolution) return { conflict: true, existingKey: key };
  if (resolution === "overwrite") return { key };

  const dotIndex = key.lastIndexOf(".");
  const base = key.slice(0, dotIndex);
  const extension = key.slice(dotIndex + 1);

  let i = 2;
  let candidate = `${base}-${i}.${extension}`;
  while (await documentExists(bucket, candidate)) {
    i += 1;
    candidate = `${base}-${i}.${extension}`;
  }
  return { key: candidate };
}

// Remove caracteres inválidos em chaves S3, preservando o nome legível.
export function sanitizeFileName(name, extension) {
  const cleaned = name
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned ? `${cleaned}.${extension}` : null;
}
