import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../.env") });

const required = [
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_ENDPOINT_URL_S3",
  "AWS_REGION",
];

for (const key of required) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in backend/.env — run neon deploy / neon env pull`);
    process.exit(1);
  }
}

const files = new Files({ adapter: neon({ bucket: "uploads" }) });
const key = "tests/hello-codeledger.txt";
const contents = "Hello from CodeLedger Neon Object Storage test.\n";

const localPath = resolve(__dirname, "hello-codeledger.txt");
writeFileSync(localPath, contents, "utf8");

try {
  await files.upload(key, readFileSync(localPath), {
    contentType: "text/plain; charset=utf-8",
  });
  console.log(`Uploaded: ${key}`);

  const listed = await files.list({ prefix: "tests/" });
  const items = listed?.items || listed?.files || (Array.isArray(listed) ? listed : []);
  const names = items.map((f) => f.key || f.name || f).filter(Boolean);
  console.log("Listed under tests/:", names);

  const downloaded = await files.download(key);
  const text = await downloaded.text();
  console.log("Downloaded contents:");
  console.log(text);

  if (text.trim() !== contents.trim()) {
    console.error("Content mismatch");
    process.exitCode = 1;
  } else {
    console.log("Object storage upload/list/download OK");
  }
} finally {
  try {
    unlinkSync(localPath);
  } catch {
    // ignore
  }
}
