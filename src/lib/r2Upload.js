import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

const BUCKET = process.env.R2_NEWS_BUCKET;
const PUBLIC_URL = process.env.R2_NEWS_IMAGES_PUBLIC_URL;

export async function uploadNewsImages(newsId, files, coverName, lodge_id) {
  const folder = lodge_id ? `${lodge_id}/${newsId}` : `gob-pi/${newsId}`;
  const results = await Promise.all(
    files.map(async (file) => {
      const isCover = file.name === coverName;
      const ext = file.name.split(".").pop().toLowerCase();
      const key = isCover ? `${folder}/cover.${ext}` : `${folder}/${file.name}`;
      const body = Buffer.from(await file.arrayBuffer());

      await client.send(
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: key,
          Body: body,
          ContentType: file.type || "image/jpeg",
        }),
      );

      return { key, url: `${PUBLIC_URL}/${key}`, isCover };
    }),
  );

  return {
    coverUrl: results.find((r) => r.isCover)?.url ?? null,
    photos: results,
  };
}
