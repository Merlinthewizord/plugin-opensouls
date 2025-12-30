import type {
  Action,
  ActionResult,
  HandlerCallback,
  IAgentRuntime,
  Memory,
  State,
} from "@elizaos/core";
import { createOpenSoulsClient, resolveOpenSoulsSettings } from "../config";
import { encodeBase64, mergeParams, pickString } from "./helpers";

type RagDocumentInput = {
  rootKey?: string;
  content?: string;
  contentBase64?: string;
  contentType?: string;
  maxTokens?: number;
  metadata?: Record<string, unknown>;
};

const toDocuments = (params: Record<string, unknown>) => {
  if (Array.isArray(params.documents)) {
    return params.documents as RagDocumentInput[];
  }

  return [
    {
      rootKey: pickString(params.rootKey),
      content: typeof params.content === "string" ? params.content : undefined,
      contentBase64: pickString(params.contentBase64),
      contentType: pickString(params.contentType),
      maxTokens:
        typeof params.maxTokens === "number" ? params.maxTokens : undefined,
      metadata:
        typeof params.metadata === "object"
          ? (params.metadata as Record<string, unknown>)
          : undefined,
    },
  ];
};

export const ingestRagAction: Action = {
  name: "OPENSOULS_RAG_INGEST",
  similes: [
    "OPENSOULS_ADD_RAG",
    "OPENSOULS_INGEST_DOCUMENTS",
    "OPENSOULS_RAG_UPLOAD",
  ],
  description:
    "Ingests documents into an OpenSouls RAG bucket for a given organization.",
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
      pickString(params.bucket) ?? runtime.getSetting("OPENSOULS_RAG_BUCKET");

    if (!bucket) {
      return {
        success: false,
        error: "Missing bucket. Provide bucket or OPENSOULS_RAG_BUCKET.",
      };
    }

    const documents = toDocuments(params).map((doc) => {
      const rootKey = pickString(doc.rootKey);
      const contentBase64 =
        pickString(doc.contentBase64) ??
        (doc.content ? encodeBase64(doc.content) : undefined);

      return {
        rootKey,
        contentBase64,
        contentType: pickString(doc.contentType),
        maxTokens: doc.maxTokens,
        metadata: doc.metadata,
      };
    });

    const invalidDoc = documents.find(
      (doc) => !doc.rootKey || !doc.contentBase64
    );
    if (invalidDoc) {
      return {
        success: false,
        error:
          "Missing rootKey or content/contentBase64 in one or more documents.",
      };
    }

    const client = createOpenSoulsClient(runtime, {
      baseUrl: pickString(params.opensoulsBaseUrl ?? params.baseUrl),
      organizationSlug: pickString(
        params.opensoulsOrgSlug ?? params.organizationSlug
      ),
    });

    await client.ragIngest(
      bucket,
      documents.map((doc) => ({
        rootKey: doc.rootKey as string,
        contentBase64: doc.contentBase64 as string,
        contentType: doc.contentType,
        maxTokens: doc.maxTokens,
        metadata: doc.metadata,
      }))
    );

    const responseText = `Ingested ${documents.length} document(s) into ${bucket}.`;
    if (callback) {
      await callback({ text: responseText, actions: [ingestRagAction.name] });
    }

    return {
      success: true,
      text: responseText,
      data: { bucket, count: documents.length },
    };
  },
};
