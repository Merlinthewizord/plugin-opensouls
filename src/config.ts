import type { IAgentRuntime } from "@elizaos/core";
import { OpenSoulsClient } from "./client";

export type OpenSoulsOverrides = {
  baseUrl?: string;
  organizationSlug?: string;
  defaultBlueprint?: string;
};

export const resolveOpenSoulsSettings = (
  runtime: IAgentRuntime,
  overrides?: OpenSoulsOverrides
) => {
  return {
    baseUrl:
      overrides?.baseUrl ??
      runtime.getSetting("OPENSOULS_BASE_URL") ??
      runtime.getSetting("OPENSOULS_URL"),
    organizationSlug:
      overrides?.organizationSlug ?? runtime.getSetting("OPENSOULS_ORG_SLUG"),
    defaultBlueprint:
      overrides?.defaultBlueprint ??
      runtime.getSetting("OPENSOULS_DEFAULT_BLUEPRINT"),
  };
};

export const createOpenSoulsClient = (
  runtime: IAgentRuntime,
  overrides?: OpenSoulsOverrides
) => {
  const settings = resolveOpenSoulsSettings(runtime, overrides);
  if (!settings.baseUrl || !settings.organizationSlug) {
    throw new Error(
      "OpenSouls settings missing. Set OPENSOULS_BASE_URL and OPENSOULS_ORG_SLUG."
    );
  }
  return new OpenSoulsClient({
    baseUrl: settings.baseUrl,
    organizationSlug: settings.organizationSlug,
    defaultBlueprint: settings.defaultBlueprint,
  });
};
