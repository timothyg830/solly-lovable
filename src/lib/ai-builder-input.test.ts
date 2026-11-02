import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { buildInputSchema } from "./ai-builder-input";

describe("AI attachment validation", () => {
  it("accepts text references and image data, not remote URLs", () => {
    assert.equal(buildInputSchema.safeParse({ brief: "A gaming community", attachments: [{ name: "notes.md", type: "text/markdown", content: "Weekly tournaments" }] }).success, true);
    assert.equal(buildInputSchema.safeParse({ brief: "A gaming community", attachments: [{ name: "logo.png", type: "image/png", content: "https://example.com/private" }] }).success, false);
  });
  it("rejects unsupported file formats", () => {
    assert.equal(buildInputSchema.safeParse({ brief: "A gaming community", attachments: [{ name: "file.exe", type: "application/octet-stream", content: "bytes" }] }).success, false);
  });
});