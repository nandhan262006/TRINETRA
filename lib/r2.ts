import { AwsClient } from "aws4fetch";

let r2: AwsClient | null = null;

function getR2(): AwsClient {
  if (r2) return r2;
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "R2 is not configured — set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY.",
    );
  }
  r2 = new AwsClient({
    accessKeyId,
    secretAccessKey,
    region: "auto",
    service: "s3",
  });
  return r2;
}

export function getR2PublicUrl(): string | null {
  const url = process.env.R2_PUBLIC_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

function r2Endpoint(): string {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  if (!accountId) throw new Error("R2_ACCOUNT_ID is not configured.");
  return `https://${accountId}.r2.cloudflarestorage.com`;
}

export function r2Bucket(): string {
  return process.env.R2_BUCKET?.trim() || "trinetra";
}

function objectUrl(key: string): string {
  const encodedKey = key
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  return `${r2Endpoint()}/${encodeURIComponent(r2Bucket())}/${encodedKey}`;
}

async function assertOk(response: Response, action: string): Promise<void> {
  if (response.ok) return;
  const body = (await response.text()).slice(0, 200).replace(/\s+/g, " ").trim();
  throw new Error(`${action} failed (${response.status})${body ? `: ${body}` : ""}`);
}

export async function uploadToR2(
  key: string,
  body: Blob | Uint8Array | ArrayBuffer,
  contentType: string,
): Promise<string> {
  const response = await getR2().fetch(objectUrl(key), {
    method: "PUT",
    body: body as BodyInit,
    headers: { "Content-Type": contentType },
  });
  await assertOk(response, "R2 upload");
  return key;
}

export async function deleteFromR2(key: string): Promise<void> {
  const response = await getR2().fetch(objectUrl(key), { method: "DELETE" });
  if (response.status === 404) return;
  await assertOk(response, "R2 delete");
}

export function r2KeyFromSrc(src: string): string | null {
  const base = getR2PublicUrl();
  if (!base) return null;
  try {
    const srcUrl = new URL(src);
    const baseUrl = new URL(base);
    if (srcUrl.origin !== baseUrl.origin) return null;
    const basePath = baseUrl.pathname.replace(/\/+$/, "");
    if (basePath && !srcUrl.pathname.startsWith(`${basePath}/`)) return null;
    const key = decodeURIComponent(srcUrl.pathname.slice(basePath.length + 1));
    return key || null;
  } catch {
    return null;
  }
}
