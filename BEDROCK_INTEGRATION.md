# Bedrock Integration: Architecture Decision & Learnings

This document explains why we chose Option A, what we learned about Bedrock's endpoint architecture, and the incompatibilities we discovered.

## The Two Options

### Option A: Strands SDK + Bedrock API Keys (Chosen ✅)

```
Strands Agent (BedrockModel) → AWS SDK → bedrock-runtime Converse API
                                           ↑
                                Auth: AWS_BEARER_TOKEN_BEDROCK (or IAM)
```

- Uses `@aws-sdk/client-bedrock-runtime` with `ConverseCommand`
- Strands `BedrockModel` handles the agentic loop, tool use, streaming
- Auth via Bedrock API key (`AWS_BEARER_TOKEN_BEDROCK` env var) or standard IAM

### Option B: Bedrock Mantle + OpenAI SDK (Not chosen)

```
OpenAI SDK → bedrock-mantle.{region}.api.aws → Chat Completions / Responses API
                                                  ↑
                                       Auth: API key as Bearer token
```

- Uses OpenAI-compatible APIs on the `bedrock-mantle` endpoint
- Would require building your own agentic loop or using a different framework
- Strands SDK `BedrockModel` is **not compatible** with this endpoint

## Why We Chose Option A

1. **Strands SDK compatibility** — `BedrockModel` uses the Converse API on `bedrock-runtime`. It doesn't support Mantle's OpenAI-compatible APIs.
2. **Full agent framework** — Strands provides the agentic loop, tool management, streaming, conversation management out of the box.
3. **Bedrock API keys still work** — The AWS SDK recognizes `AWS_BEARER_TOKEN_BEDROCK` for auth, so we get simplified credentials without needing full IAM setup.

## Key Learnings

### 1. Bedrock Has Two Distinct Inference Endpoints

| Endpoint | URL | APIs | Use Case |
|----------|-----|------|----------|
| **bedrock-runtime** | `bedrock-runtime.{region}.amazonaws.com` | Converse, InvokeModel, Chat Completions | Native Bedrock APIs, AWS SDK |
| **bedrock-mantle** | `bedrock-mantle.{region}.api.aws` | Chat Completions, Responses (OpenAI-compatible) | Migration from OpenAI, OpenAI SDK |

These are **different services** with different API contracts. You can't call Converse on Mantle or Responses on bedrock-runtime.

### 2. The Converse API URL Path Includes the Model ID

The correct Converse API endpoint is:
```
POST https://bedrock-runtime.{region}.amazonaws.com/model/{modelId}/converse
```

Not `/converse` alone. Hitting `/converse` without the model ID in the path returns `UnknownOperationException` because Bedrock can't route the request.

### 3. Bedrock Requires SigV4 Auth (Not Simple Bearer Tokens)

The `bedrock-runtime` endpoint uses **AWS Signature Version 4** authentication. You can't just send `Authorization: Bearer <key>` in a raw HTTP request — the request must be SigV4-signed.

**However**, Bedrock API keys work through the AWS SDK: set `AWS_BEARER_TOKEN_BEDROCK` as an environment variable, and the SDK handles the auth automatically. The SDK translates the API key into proper SigV4-signed requests.

### 4. Raw `fetch()` to Bedrock Doesn't Work

A common mistake is trying to call Bedrock with raw `fetch()`:

```typescript
// ❌ WRONG — will get UnknownOperationException or auth errors
const response = await fetch("https://bedrock-runtime.us-east-1.amazonaws.com/converse", {
  headers: { "Authorization": `Bearer ${apiKey}` },
  body: JSON.stringify({ modelId: model, messages: [...] }),
});
```

Problems:
- Wrong URL path (missing `/model/{modelId}/` prefix)
- Wrong auth method (Bearer token instead of SigV4)
- `modelId` should be in URL path, not request body

The correct approach is to use the AWS SDK:

```typescript
// ✅ CORRECT — AWS SDK handles URL construction and SigV4 signing
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

const client = new BedrockRuntimeClient({ region: "us-east-1" });
const result = await client.send(new ConverseCommand({
  modelId: "anthropic.claude-sonnet-4-20250514-v1:0",
  messages: [{ role: "user", content: [{ text: "Hello" }] }],
}));
```

### 5. Strands BedrockModel Uses ConverseStream (Not Converse)

The Strands SDK `BedrockModel` specifically uses the **Converse Stream API** (`ConverseStreamCommand`), not the non-streaming `ConverseCommand`. This gives you token-by-token streaming. Both are on the `bedrock-runtime` endpoint.

### 6. Tool Format Differs Between Bedrock and Anthropic

Bedrock Converse API uses a different tool format than the Anthropic API:

```typescript
// Anthropic format
{ type: "tool_use", id: "123", name: "greet", input: { name: "Alice" } }

// Bedrock Converse format
{ toolUse: { toolUseId: "123", name: "greet", input: { name: "Alice" } } }
```

Tool results also differ:
```typescript
// Anthropic format
{ type: "tool_result", tool_use_id: "123", content: "Hello Alice" }

// Bedrock Converse format
{ toolResult: { toolUseId: "123", content: [{ text: "Hello Alice" }] } }
```

The Strands SDK handles this translation internally.

### 7. Bedrock API Keys Are Real (Launched July 2025)

Bedrock API keys are a legitimate AWS feature, not to be confused with standard IAM access keys. They:
- Are generated in the Bedrock console or via API
- Come in short-term (12h max) and long-term (custom expiry) variants
- Work with `bedrock-runtime` and `bedrock` control plane endpoints
- Are set via `AWS_BEARER_TOKEN_BEDROCK` environment variable
- **Cannot** be used with bidirectional streaming or Agents for Bedrock

## Compatibility Matrix

| | Strands `BedrockModel` | Bedrock Mantle (OpenAI APIs) | Bedrock API Keys |
|---|---|---|---|
| **Endpoint** | `bedrock-runtime` | `bedrock-mantle` | `bedrock-runtime` or `bedrock` |
| **API** | Converse (Stream) | Chat Completions / Responses | Works on supported endpoints |
| **Auth** | SigV4 via AWS SDK | SigV4 or API Key | Bearer token (via SDK) |
| **Strands + API Keys** | ✅ Compatible | — | — |
| **Strands + Mantle** | ❌ Incompatible | — | — |
| **Mantle + API Keys** | — | ✅ Compatible | — |

## Implementation: Option A

```typescript
import { Agent } from "@strands-agents/sdk";
import { BedrockModel } from "@strands-agents/sdk";

// AWS SDK picks up AWS_BEARER_TOKEN_BEDROCK from env automatically
const model = new BedrockModel({
  modelId: "anthropic.claude-sonnet-4-20250514-v1:0",
  region: "us-east-1",
});

const agent = new Agent({ model, tools: [greetTool, timeTool] });
const result = await agent.invoke("Greet Alice");
```

## References

- [Bedrock Endpoints](https://docs.aws.amazon.com/bedrock/latest/userguide/endpoints.html) — runtime vs mantle
- [Bedrock APIs](https://docs.aws.amazon.com/bedrock/latest/userguide/apis.html) — Converse vs OpenAI-compatible
- [Converse API Reference](http://docs.aws.amazon.com/goto/WebAPI/bedrock-runtime-2023-09-30/Converse) — correct URL path format
- [Bedrock API Keys](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html) — how they work
- [Using Bedrock API Keys](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-use.html) — Bearer token + SDK usage
- [Strands BedrockModel](https://strandsagents.com/docs/api/typescript/BedrockModel/) — SDK docs
