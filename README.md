# OpenSouls ElizaOS Plugin

This plugin adds OpenSouls Soul Engine integrations to ElizaOS. It targets the
OpenSouls REST endpoints for RAG ingestion and vector store access.

## Features

- RAG ingestion into OpenSouls buckets.
- Store put/get/list against OpenSouls vector stores.
- Optional blueprint-scoped store support.

## Setup

Environment variables (read via `runtime.getSetting`):

- `OPENSOULS_BASE_URL` - Base URL of the Soul Engine server (for example `http://localhost:3001`).
- `OPENSOULS_ORG_SLUG` - Organization slug (for local mode this is often `local`).
- `OPENSOULS_DEFAULT_BLUEPRINT` - Optional default blueprint for store requests.
- `OPENSOULS_RAG_BUCKET` - Default RAG bucket for ingestion.
- `OPENSOULS_STORE_BUCKET` - Default store bucket for put/get/list.

## Actions

- `OPENSOULS_RAG_INGEST`
- `OPENSOULS_STORE_PUT`
- `OPENSOULS_STORE_GET`
- `OPENSOULS_STORE_LIST`

## Example (character plugin registration)

```ts
export const character: Character = {
  name: "Eliza",
  plugins: [
    "@elizaos/plugin-sql",
    "@elizaos/plugin-openai",
    "@elizaos/plugin-bootstrap",
    "@opensouls/elizaos-plugin-opensouls"
  ],
};
```

## Notes

- The OpenSouls server in local mode bypasses auth for `/api/:organizationSlug/*`.
- RAG ingestion expects base64-encoded content; the action will encode plain text
  automatically if `content` is provided.
