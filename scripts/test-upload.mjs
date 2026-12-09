/**
 * Test script for Atria Media upload
 * Run: node scripts/test-upload.mjs
 */

import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env manually
const envPath = path.join(__dirname, "..", ".env");
const envLines = readFileSync(envPath, "utf-8").split("\n");
for (const line of envLines) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")) continue;
  const eqIdx = trimmed.indexOf("=");
  if (eqIdx === -1) continue;
  const key = trimmed.slice(0, eqIdx).trim();
  const val = trimmed.slice(eqIdx + 1).trim().replace(/^"|"$/g, "");
  if (!process.env[key]) process.env[key] = val;
}

const ATRIA_BASE_URL = process.env.ATRIA_BASE_URL;
const ATRIA_API_KEY = process.env.ATRIA_API_KEY;

let passed = 0;
let failed = 0;
let uploadedFileId = null;

function pass(test) {
  passed++;
  console.log(`  ✅ PASS: ${test}`);
}

function fail(test, reason) {
  failed++;
  console.log(`  ❌ FAIL: ${test}`);
  console.log(`         Reason: ${reason}`);
}

// ─── TEST 1: Env vars present ──────────────────────────────────────────────
console.log("\n🔑 TEST 1: Environment variables");
if (ATRIA_BASE_URL) pass("ATRIA_BASE_URL is set");
else fail("ATRIA_BASE_URL is set", "Missing in .env");

if (ATRIA_API_KEY) pass("ATRIA_API_KEY is set");
else fail("ATRIA_API_KEY is set", "Missing in .env");

if (!ATRIA_BASE_URL || !ATRIA_API_KEY) {
  console.log("\n⛔ Cannot continue without env vars.\n");
  process.exit(1);
}

// ─── TEST 2: Upload a file ─────────────────────────────────────────────────
console.log("\n📤 TEST 2: Upload a test image to Atria Media");
try {
  // 1x1 red PNG
  const pngBuffer = Buffer.from(
    "89504e470d0a1a0a0000000d49484452000000010000000108020000009001" +
    "2e00000000c4944415478016360f8cfc00000000200016e21bc330000000049454e44ae426082",
    "hex"
  );

  const form = new FormData();
  const blob = new Blob([pngBuffer], { type: "image/png" });
  form.append("file", blob, "test-upload.png");
  form.append("isPublic", "true");

  const res = await fetch(`${ATRIA_BASE_URL}/api/v1/files`, {
    method: "POST",
    headers: { Authorization: `Bearer ${ATRIA_API_KEY}` },
    body: form,
  });

  const data = await res.json();

  if (res.ok) {
    pass(`Upload succeeded (HTTP ${res.status})`);
  } else {
    fail("Upload succeeded", `HTTP ${res.status}: ${JSON.stringify(data)}`);
  }

  if (data.id) {
    pass(`File ID returned: ${data.id}`);
    uploadedFileId = data.id;
  } else {
    fail("File ID returned", "No id in response");
  }

  if (data.url && data.url.startsWith("http")) {
    pass(`File URL returned: ${data.url}`);
  } else {
    fail("File URL returned", `Got: ${JSON.stringify(data.url)}`);
  }

  if (data.mimeType === "image/png") {
    pass("MIME type correct: image/png");
  } else {
    fail("MIME type correct", `Got: ${data.mimeType}`);
  }
} catch (err) {
  fail("Upload test", err.message);
}

// ─── TEST 3: Get file metadata ─────────────────────────────────────────────
console.log("\n📋 TEST 3: Get file metadata");
if (uploadedFileId) {
  try {
    const res = await fetch(`${ATRIA_BASE_URL}/api/v1/files/${uploadedFileId}`, {
      headers: { Authorization: `Bearer ${ATRIA_API_KEY}` },
    });
    const data = await res.json();

    if (res.ok && data.id === uploadedFileId) {
      pass("Metadata fetch succeeded");
    } else {
      fail("Metadata fetch succeeded", `HTTP ${res.status}: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    fail("Metadata fetch", err.message);
  }
} else {
  fail("Metadata fetch", "Skipped — no file ID from upload test");
}

// ─── TEST 4: Generate signed URL ──────────────────────────────────────────
console.log("\n🔐 TEST 4: Generate signed URL");
if (uploadedFileId) {
  try {
    const res = await fetch(`${ATRIA_BASE_URL}/api/v1/files/${uploadedFileId}/signed-url`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ATRIA_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ttlSeconds: 300 }),
    });
    const data = await res.json();

    if (res.ok && data.url) {
      pass(`Signed URL generated: ${data.url.slice(0, 60)}...`);
    } else {
      fail("Signed URL generated", `HTTP ${res.status}: ${JSON.stringify(data)}`);
    }

    if (data.expiresIn === 300) {
      pass("TTL is correct (300s)");
    } else {
      fail("TTL is correct", `Got expiresIn: ${data.expiresIn}`);
    }
  } catch (err) {
    fail("Signed URL test", err.message);
  }
} else {
  fail("Signed URL test", "Skipped — no file ID from upload test");
}

// ─── TEST 5: List files ────────────────────────────────────────────────────
console.log("\n📃 TEST 5: List files");
try {
  const res = await fetch(`${ATRIA_BASE_URL}/api/v1/files?limit=5`, {
    headers: { Authorization: `Bearer ${ATRIA_API_KEY}` },
  });
  const data = await res.json();

  if (res.ok && Array.isArray(data.files)) {
    pass(`List files succeeded — total: ${data.total}`);
  } else {
    fail("List files succeeded", `HTTP ${res.status}: ${JSON.stringify(data)}`);
  }
} catch (err) {
  fail("List files", err.message);
}

// ─── TEST 6: Delete uploaded test file ────────────────────────────────────
console.log("\n🗑️  TEST 6: Delete test file");
if (uploadedFileId) {
  try {
    const res = await fetch(`${ATRIA_BASE_URL}/api/v1/files/${uploadedFileId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${ATRIA_API_KEY}` },
    });
    const data = await res.json();

    if (res.ok && data.ok) {
      pass("Test file deleted successfully");
    } else {
      fail("Test file deleted", `HTTP ${res.status}: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    fail("Delete test file", err.message);
  }
} else {
  fail("Delete test file", "Skipped — no file ID");
}

// ─── SUMMARY ───────────────────────────────────────────────────────────────
console.log("\n" + "─".repeat(45));
console.log(`📊 RESULTS: ${passed} passed, ${failed} failed`);
if (failed === 0) {
  console.log("🎉 All tests passed! Atria Media integration is working.");
} else {
  console.log("⚠️  Some tests failed. Check the issues above.");
}
console.log("─".repeat(45) + "\n");
