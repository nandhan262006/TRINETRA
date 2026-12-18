// Run with: node --env-file=.env.local scripts/r2-check.ts
// Verifies R2 S3 credentials against the trinetra bucket.
import { AwsClient } from "aws4fetch";

const ACCOUNT = process.env.R2_ACCOUNT_ID!;
const KEY = process.env.R2_ACCESS_KEY_ID!;
const SECRET = process.env.R2_SECRET_ACCESS_KEY!;
const BUCKET = process.env.R2_BUCKET!;

const r2 = new AwsClient({
  accessKeyId: KEY,
  secretAccessKey: SECRET,
  region: "auto",
  service: "s3",
});

const endpoint = `https://${ACCOUNT}.r2.cloudflarestorage.com`;

// 1. HeadBucket via GET (list objects v2, max-keys=1)
const list = await r2.fetch(`${endpoint}/${BUCKET}?list-type=2&max-keys=1`);
console.log("list status:", list.status, list.ok ? "OK" : await list.text());

// 2. Upload test object
const body = new Uint8Array([1, 2, 3]);
const put = await r2.fetch(`${endpoint}/${BUCKET}/__trinetra_test.bin`, {
  method: "PUT",
  body,
  headers: { "Content-Type": "application/octet-stream" },
});
console.log("put status:", put.status, put.ok ? "OK" : await put.text());

// 3. Delete test object
const del = await r2.fetch(`${endpoint}/${BUCKET}/__trinetra_test.bin`, {
  method: "DELETE",
});
console.log("delete status:", del.status);
