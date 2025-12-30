import type { Memory } from "@elizaos/core";

export const mergeParams = (
  message: Memory,
  options?: Record<string, unknown>
) => {
  const content = typeof message.content === "object" ? message.content : {};
  return { ...(content as Record<string, unknown>), ...(options ?? {}) };
};

export const pickString = (value: unknown) => {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
};

export const encodeBase64 = (value: string) => {
  return Buffer.from(value, "utf-8").toString("base64");
};
