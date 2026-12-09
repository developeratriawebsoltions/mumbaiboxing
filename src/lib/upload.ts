export class AtriaUploadConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AtriaUploadConfigurationError";
  }
}

export async function atriaUpload(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
  isPublic = true
): Promise<string> {
  const baseUrl = process.env.ATRIA_BASE_URL?.trim();
  const apiKey = process.env.ATRIA_API_KEY?.trim();
  if (!baseUrl || !apiKey) {
    const missingSettings: string[] = [];
    if (!baseUrl) missingSettings.push("ATRIA_BASE_URL");
    if (!apiKey) missingSettings.push("ATRIA_API_KEY");
    throw new AtriaUploadConfigurationError(
      `Missing required upload configuration: ${missingSettings.join(", ")}.`
    );
  }

  let endpoint: URL;
  try {
    endpoint = new URL(`${baseUrl.replace(/\/+$/, "")}/api/v1/files`);
  } catch {
    throw new AtriaUploadConfigurationError(
      "ATRIA_BASE_URL must be a valid absolute URL."
    );
  }

  if (endpoint.protocol !== "http:" && endpoint.protocol !== "https:") {
    throw new AtriaUploadConfigurationError(
      "ATRIA_BASE_URL must use HTTP or HTTPS."
    );
  }

  const form = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
  form.append("file", blob, fileName);
  form.append("isPublic", String(isPublic));

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Atria upload failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.url as string;
}
