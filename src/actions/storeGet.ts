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

export const storeGetAction: Action = {
  name: "OPENSOULS_STORE_GET",
  similes: ["OPENSOULS_STORE_FETCH", "OPENSOULS_STORE_READ"],
  description: "Fetches a key from an OpenSouls vector store bucket.",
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

    const client = createOpenSoulsClient(runtime, {
      baseUrl: pickString(params.opensoulsBaseUrl ?? params.baseUrl),
      organizationSlug: pickString(
        params.opensoulsOrgSlug ?? params.organizationSlug
      ),
      defaultBlueprint: pickString(params.blueprint),
    });

    const result = await client.storeGet({
      bucket,
      key,
      blueprint: pickString(params.blueprint),
    });

    const responseText = `Fetched ${key} from ${bucket}.`;
    if (callback) {
      await callback({
        text: responseText,
        actions: [storeGetAction.name],
        data: result,
      });
    }

    return {
      success: true,
      text: responseText,
      data: { bucket, key, result },
    };
  },
};
