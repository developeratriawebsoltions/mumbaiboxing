"use client";
import { useState } from "react";

export default function ApiTestPage() {
  const [userId, setUserId] = useState("1");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setResult("");

    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("photo", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setResult(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: "60px auto", fontFamily: "sans-serif" }}>
      <h1 style={{ marginBottom: 24 }}>Upload API Test</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <label>
          User ID
          <input
            type="number"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            required
            style={{ display: "block", width: "100%", padding: "6px 8px", marginTop: 4 }}
          />
        </label>
        <label>
          Image File
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            required
            style={{ display: "block", marginTop: 4 }}
          />
        </label>
        {file && (
          <img
            src={URL.createObjectURL(file)}
            alt="preview"
            style={{ maxHeight: 200, objectFit: "contain", border: "1px solid #ccc" }}
          />
        )}
        <button
          type="submit"
          disabled={loading}
          style={{ padding: "8px 16px", cursor: loading ? "not-allowed" : "pointer" }}
        >
          {loading ? "Uploading…" : "Upload"}
        </button>
      </form>
      {result && (
        <pre
          style={{
            marginTop: 24,
            padding: 12,
            background: "#f4f4f4",
            borderRadius: 4,
            overflowX: "auto",
            fontSize: 13,
          }}
        >
          {result}
        </pre>
      )}
    </div>
  );
}
