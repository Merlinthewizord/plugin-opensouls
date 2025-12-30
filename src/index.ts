import type { Plugin } from "@elizaos/core";
import { ingestRagAction } from "./actions/ingestRag";
import { storeGetAction } from "./actions/storeGet";
import { storeListAction } from "./actions/storeList";
import { storePutAction } from "./actions/storePut";

export const openSoulsPlugin: Plugin = {
  name: "opensouls",
  description:
    "Integrates ElizaOS with OpenSouls Soul Engine stores and RAG ingestion.",
  actions: [ingestRagAction, storePutAction, storeGetAction, storeListAction],
};

export default openSoulsPlugin;
export { ingestRagAction, storePutAction, storeGetAction, storeListAction };
