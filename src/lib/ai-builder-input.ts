import { z } from "zod";

export const attachmentSchema = z.object({
  name: z.string().min(1).max(120),
  type: z.enum(["text/plain", "text/markdown", "image/png", "image/jpeg", "image/webp"]),
  content: z.string().min(1).max(1_400_000),
}).superRefine((file, ctx) => {
  if (file.type.startsWith("image/")) {
    if (!file.content.startsWith(`data:${file.type};base64,`) || !/^[A-Za-z0-9+/]+=*$/.test(file.content.split(",")[1] ?? "")) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Invalid image attachment." });
    }
  } else if (file.content.length > 20_000) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Text attachments must be under 20,000 characters." });
  }
});

export const buildInputSchema = z.object({
  brief: z.string().trim().min(10).max(2000),
  answers: z.record(z.string().max(80), z.string().max(300)).optional(),
  attachments: z.array(attachmentSchema).max(3).optional(),
});
export type BuildAttachment = z.infer<typeof attachmentSchema>;