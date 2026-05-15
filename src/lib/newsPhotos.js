import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";

const client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

const IMAGE_EXTENSIONS = /\.(jpe?g|png|gif|webp|avif)$/i;
const PUBLIC_URL = process.env.R2_NEWS_IMAGES_PUBLIC_URL;

export async function listNewsPhotos(newsId, lodge_id) {
  const prefix = lodge_id ? `${lodge_id}/${newsId}/` : `gob-pi/${newsId}/`;

  const command = new ListObjectsV2Command({
    Bucket: process.env.R2_NEWS_BUCKET,
    Prefix: prefix,
  });

  const response = await client.send(command);

  return (response.Contents ?? [])
    .filter((obj) => obj.Key && IMAGE_EXTENSIONS.test(obj.Key) && obj.Size > 0)
    .sort((a, b) => a.Key.localeCompare(b.Key))
    .map((obj) => ({
      key: obj.Key,
      url: `${PUBLIC_URL}/${obj.Key}`,
      alt: obj.Key.replace(prefix, "")
        .replace(/\.[^.]+$/, "")
        .replace(/[-_]/g, " "),
    }));
}
