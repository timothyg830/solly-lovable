import { describe, expect, it } from "bun:test";
import { buildInputSchema } from "./ai-builder-input";

describe("AI attachment validation", () => {
  it("accepts text references and image data, not remote URLs", () => {
    expect(buildInputSchema.safeParse({ brief: "A gaming community", attachments: [{ name: "notes.md", type: "text/markdown", content: "Weekly tournaments" }] }).success).toBe(true);
    expect(buildInputSchema.safeParse({ brief: "A gaming community", attachments: [{ name: "logo.png", type: "image/png", content: "https://example.com/private" }] }).success).toBe(false);
  });
  it("rejects unsupported file formats", () => {
    expect(buildInputSchema.safeParse({ brief: "A gaming community", attachments: [{ name: "file.exe", type: "application/octet-stream", content: "bytes" }] }).success).toBe(false);
  });
});