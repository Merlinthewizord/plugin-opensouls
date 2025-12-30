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

export const storeListAction: Action = {
  name: "OPENSOULS_STORE_LIST",
  similes: ["OPENSOULS_STORE_MANIFEST", "OPENSOULS_STORE_KEYS"],
  description: "Lists keys for an OpenSouls vector store bucket.",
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

    if (!bucket) {
      return {
        success: false,
        error: "Missing bucket.",
      };
    }

    const client = createOpenSoulsClient(runtime, {
      baseUrl: pickString(params.opensoulsBaseUrl ?? params.baseUrl),
      organizationSlug: pickString(
        params.opensoulsOrgSlug ?? params.organizationSlug
      ),
      defaultBlueprint: pickString(params.blueprint),
    });

    const result = await client.storeList({
      bucket,
      blueprint: pickString(params.blueprint),
    });

    const responseText = `Listed entries in ${bucket}.`;
    if (callback) {
      await callback({
        text: responseText,
        actions: [storeListAction.name],
        data: result,
      });
    }

    return {
      success: true,
      text: responseText,
      data: { bucket, result },
    };
  },
};
