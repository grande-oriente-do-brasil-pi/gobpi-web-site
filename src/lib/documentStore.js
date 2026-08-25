import {
  S3Client,
  ListObjectsV2Command,
  PutObjectCommand,
  DeleteObjectCommand,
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

// Remove caracteres inválidos em chaves S3, preservando o nome legível.
export function sanitizeFileName(name, extension) {
  const cleaned = name
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned ? `${cleaned}.${extension}` : null;
}
