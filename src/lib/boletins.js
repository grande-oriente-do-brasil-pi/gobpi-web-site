import { S3Client, ListObjectsV2Command, PutObjectCommand } from "@aws-sdk/client-s3";

const client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

const PUBLIC_URL = process.env.R2_BOLETINS_PUBLIC_URL;
const BUCKET = process.env.R2_BOLETINS_BUCKET;

export async function putBoletin(key, buffer) {
  await client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: "application/pdf",
    }),
  );
}

function extractCompetencia(key) {
  const match = key.match(/(\d{4})-(\d{2})/);
  if (!match) return null;
  return `${match[1]}-${match[2]}`;
}

export async function listBoletins() {
  const command = new ListObjectsV2Command({ Bucket: BUCKET });
  const response = await client.send(command);

  return (response.Contents ?? [])
    .filter((obj) => obj.Key && obj.Size > 0)
    .sort((a, b) => {
      const competenciaA = extractCompetencia(a.Key);
      const competenciaB = extractCompetencia(b.Key);
      if (competenciaA && competenciaB && competenciaA !== competenciaB) {
        return competenciaB.localeCompare(competenciaA);
      }
      return b.LastModified - a.LastModified;
    })
    .map((obj) => ({
      key: obj.Key,
      nome: obj.Key.replace(/\.[^.]+$/, "").replace(/_/g, " "),
      url: `${PUBLIC_URL}/${obj.Key}`,
      tamanho: obj.Size,
      data: obj.LastModified,
    }));
}
