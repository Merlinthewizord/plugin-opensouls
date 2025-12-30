import type {
  Action,
  ActionResult,
  HandlerCallback,
  IAgentRuntime,
  Memory,
  State,
} from "@elizaos/core";
import { createOpenSoulsClient, resolveOpenSoulsSettings } from "../config";
import { mergeParams, pickString } from "./helpers";

export const storePutAction: Action = {
  name: "OPENSOULS_STORE_PUT",
  similes: ["OPENSOULS_STORE_SET", "OPENSOULS_STORE_UPSERT"],
  description:
    "Stores a key/value entry in an OpenSouls vector store bucket.",
  validate: async (runtime: IAgentRuntime, message: Memory) => {
    const params = mergeParams(message);
    const settings = resolveOpenSoulsSettings(runtime, {
      baseUrl: pickString(params.opensoulsBaseUrl ?? params.baseUrl),
      organizationSlug: pickString(
        params.opensoulsOrgSlug ?? params.organizationSlug
      ),
    });
    return Boolean(settings.baseUrl && settings.organizationSlug);
  },
  handler: async (
    runtime: IAgentRuntime,
    message: Memory,
    _state: State | undefined,
    options: Record<string, unknown> | undefined,
    callback?: HandlerCallback
  ): Promise<ActionResult> => {
    const params = mergeParams(message, options);
    const bucket =
      pickString(params.bucket) ?? runtime.getSetting("OPENSOULS_STORE_BUCKET");
    const key = pickString(params.key);

    if (!bucket || !key) {
      return {
        success: false,
        error: "Missing bucket or key.",
      };
    }

    const rawContent = params.content ?? params.value;
    if (rawContent === undefined) {
      return {
        success: false,
        error: "Missing content/value.",
      };
    }

    const content =
      typeof rawContent === "string" ? rawContent : JSON.stringify(rawContent);

    const client = createOpenSoulsClient(runtime, {
      baseUrl: pickString(params.opensoulsBaseUrl ?? params.baseUrl),
      organizationSlug: pickString(
        params.opensoulsOrgSlug ?? params.organizationSlug
      ),
      defaultBlueprint: pickString(params.blueprint),
    });

    await client.storePut({
      bucket,
      key,
      content,
      metadata:
        typeof params.metadata === "object"
          ? (params.metadata as Record<string, unknown>)
          : undefined,
      embeddingModel: pickString(params.embeddingModel),
      blueprint: pickString(params.blueprint),
    });

    const responseText = `Stored ${key} in ${bucket}.`;
    if (callback) {
      await callback({ text: responseText, actions: [storePutAction.name] });
    }

    return {
      success: true,
      text: responseText,
      data: { bucket, key },
    };
  },
};
