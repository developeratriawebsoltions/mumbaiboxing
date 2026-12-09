const ATRIA_BASE_URL = process.env.ATRIA_BASE_URL!;
const ATRIA_API_KEY = process.env.ATRIA_API_KEY!;

export async function atriaUpload(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
  isPublic = true
): Promise<string> {
  const form = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
  form.append("file", blob, fileName);
  form.append("isPublic", String(isPublic));

  const res = await fetch(`${ATRIA_BASE_URL}/api/v1/files`, {
    method: "POST",
    headers: { Authorization: `Bearer ${ATRIA_API_KEY}` },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Atria upload failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.url as string;
}
