import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
  // Sem isso o SDK embute na URL pré-assinada um CRC32 do corpo vazio
  // (x-amz-checksum-crc32), e o R2 rejeita o PUT da foto real.
  requestChecksumCalculation: "WHEN_REQUIRED",
  // URL no formato <conta>.r2.cloudflarestorage.com/<bucket>/..., que é o
  // host liberado no connect-src do CSP (next.config.js). Sem isso o SDK usa
  // <bucket>.<conta>... e o navegador bloqueia o PUT.
  forcePathStyle: true,
});

const BUCKET = process.env.R2_NEWS_BUCKET;
const PUBLIC_URL = process.env.R2_NEWS_IMAGES_PUBLIC_URL;

export const NEWS_PHOTO_TYPES = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};
export const NEWS_PHOTO_MAX_BYTES = 10 * 1024 * 1024;
const UPLOAD_URL_TTL_SECONDS = 600;

export function newsPhotoFolder(newsId, lodge_id) {
  return lodge_id ? `${lodge_id}/${newsId}` : `gob-pi/${newsId}`;
}

export function newsPhotoPublicUrl(key) {
  return `${PUBLIC_URL}/${key}`;
}

// Nome legível e seguro para chave S3 (a galeria usa o nome como alt).
function safeBaseName(name) {
  const base = String(name ?? "")
    .replace(/\.[^.]+$/, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9 _-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return base || "foto";
}

// Gera as chaves no servidor (o cliente nunca escolhe onde grava) e uma URL
// PUT pré-assinada para cada uma. O navegador envia direto ao R2, sem passar
// pelo Cloudflare WAF do site nem pelo limite de corpo do proxy do Next.
export async function presignNewsPhotoUploads(newsId, lodge_id, files, coverIndex) {
  const folder = newsPhotoFolder(newsId, lodge_id);
  const used = new Set();

  return Promise.all(
    files.map(async (file, i) => {
      const ext = NEWS_PHOTO_TYPES[file.type];
      let base = i === coverIndex ? "cover" : safeBaseName(file.name);
      let candidate = base;
      let n = 2;
      while (used.has(candidate) || (i !== coverIndex && candidate === "cover")) {
        candidate = `${base}-${n++}`;
      }
      used.add(candidate);

      const key = `${folder}/${candidate}.${ext}`;
      const url = await getSignedUrl(
        client,
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: key,
          ContentType: file.type,
        }),
        { expiresIn: UPLOAD_URL_TTL_SECONDS },
      );
      return { key, url, contentType: file.type };
    }),
  );
}

// Confere se a foto foi mesmo enviada e respeita tipo e tamanho.
export async function verifyNewsPhoto(key) {
  try {
    const head = await client.send(
      new HeadObjectCommand({ Bucket: BUCKET, Key: key }),
    );
    return (
      head.ContentLength > 0 &&
      head.ContentLength <= NEWS_PHOTO_MAX_BYTES &&
      Object.hasOwn(NEWS_PHOTO_TYPES, head.ContentType)
    );
  } catch (err) {
    if (err.name === "NotFound" || err.$metadata?.httpStatusCode === 404)
      return false;
    throw err;
  }
}

// Leitura e escrita no servidor (usadas para gerar as cópias JPEG do
// Instagram a partir das fotos da notícia).
export async function getNewsObject(key) {
  const res = await client.send(
    new GetObjectCommand({ Bucket: BUCKET, Key: key }),
  );
  return Buffer.from(await res.Body.transformToByteArray());
}

export async function putNewsObject(key, body, contentType) {
  await client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
}

// Miniaturas usadas só na geração com o Claude. Ficam fora das pastas das
// notícias (não aparecem em galeria nenhuma); configure no R2 uma regra de
// ciclo de vida para apagar o prefixo "ai-tmp/" depois de 1 dia.
export const GENERATION_THUMB_PREFIX = "ai-tmp";
export const GENERATION_THUMB_MAX_BYTES = 1024 * 1024;

export async function presignGenerationThumbnails(batchId, count) {
  return Promise.all(
    Array.from({ length: count }, async (_, i) => {
      const key = `${GENERATION_THUMB_PREFIX}/${batchId}/${i}.jpg`;
      const url = await getSignedUrl(
        client,
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: key,
          ContentType: "image/jpeg",
        }),
        { expiresIn: UPLOAD_URL_TTL_SECONDS },
      );
      return { key, url, contentType: "image/jpeg" };
    }),
  );
}
