export type OpenSoulsClientConfig = {
  baseUrl: string;
  organizationSlug: string;
  defaultBlueprint?: string;
};

export type RagIngestDocument = {
  rootKey: string;
  contentBase64: string;
  contentType?: string;
  maxTokens?: number;
  metadata?: Record<string, unknown>;
};

export type StorePutRequest = {
  bucket: string;
  key: string;
  content: string;
  metadata?: Record<string, unknown>;
  embeddingModel?: string;
  blueprint?: string;
};

export type StoreGetRequest = {
  bucket: string;
  key: string;
  blueprint?: string;
};

export type StoreListRequest = {
  bucket: string;
  blueprint?: string;
};

const normalizeBaseUrl = (value: string) => value.replace(/\/+$/, "");

const parseJsonSafely = (value: string) => {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

export class OpenSoulsClient {
  private baseUrl: string;
  private organizationSlug: string;
  private defaultBlueprint?: string;

  constructor(config: OpenSoulsClientConfig) {
    this.baseUrl = normalizeBaseUrl(config.baseUrl);
    this.organizationSlug = config.organizationSlug;
    this.defaultBlueprint = config.defaultBlueprint;
  }

  private resolveBlueprint(blueprint?: string) {
    return blueprint ?? this.defaultBlueprint;
  }

  private async requestJson(path: string, init: RequestInit) {
    const response = await fetch(`${this.baseUrl}${path}`, init);
    const body = await response.text();
    if (!response.ok) {
      throw new Error(`OpenSouls request failed (${response.status}): ${body}`);
    }
    return body ? parseJsonSafely(body) : undefined;
  }

  async ragIngest(bucket: string, documents: RagIngestDocument[]) {
    return this.requestJson(
      `/api/${encodeURIComponent(this.organizationSlug)}/rag-ingest/${encodeURIComponent(bucket)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          documents.map((doc) => ({
            rootKey: doc.rootKey,
            content: doc.contentBase64,
            contentType: doc.contentType,
            maxTokens: doc.maxTokens,
            metadata: doc.metadata,
          }))
        ),
      }
    );
  }

  async storePut(request: StorePutRequest) {
    const blueprint = this.resolveBlueprint(request.blueprint);
    const path = blueprint
      ? `/api/${encodeURIComponent(this.organizationSlug)}/stores/${encodeURIComponent(blueprint)}/${encodeURIComponent(request.bucket)}`
      : `/api/${encodeURIComponent(this.organizationSlug)}/stores/${encodeURIComponent(request.bucket)}`;

    return this.requestJson(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: request.key,
        content: request.content,
        metadata: request.metadata,
        embeddingModel: request.embeddingModel,
      }),
    });
  }

  async storeGet(request: StoreGetRequest) {
    const blueprint = this.resolveBlueprint(request.blueprint);
    const path = blueprint
      ? `/api/${encodeURIComponent(this.organizationSlug)}/stores/${encodeURIComponent(blueprint)}/${encodeURIComponent(request.bucket)}/${encodeURIComponent(request.key)}`
      : `/api/${encodeURIComponent(this.organizationSlug)}/stores/${encodeURIComponent(request.bucket)}/${encodeURIComponent(request.key)}`;

    return this.requestJson(path, { method: "GET" });
  }

  async storeList(request: StoreListRequest) {
    const blueprint = this.resolveBlueprint(request.blueprint);
    const path = blueprint
      ? `/api/${encodeURIComponent(this.organizationSlug)}/stores/${encodeURIComponent(blueprint)}/${encodeURIComponent(request.bucket)}`
      : `/api/${encodeURIComponent(this.organizationSlug)}/stores/${encodeURIComponent(request.bucket)}`;

    return this.requestJson(path, { method: "GET" });
  }
}
