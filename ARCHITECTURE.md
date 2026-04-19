# Architecture: Strands Agents + AG-UI

## Overview

```
┌─────────────────────────────────────────────────────┐
│  Frontend (Next.js + React + Tailwind)              │
│  http://localhost:3000                              │
│  • Chat UI, message history, tool result display    │
└──────────────────┬──────────────────────────────────┘
                   │ POST /api/copilotkit
                   │ { userMessage: "Greet Alice" }
                   ▼
┌─────────────────────────────────────────────────────┐
│  Backend (Express + TypeScript)                     │
│  http://localhost:3001                              │
│  ┌───────────────────────────────────────────────┐  │
│  │  Strands Agent                                │  │
│  │  • BedrockModel (bedrock-runtime Converse)    │  │
│  │    or Anthropic SDK                           │  │
│  │  • Tool definitions + execution               │  │
│  │  • Agentic loop                               │  │
│  └───────────────────────────────────────────────┘  │
└──────────────────┬──────────────────────────────────┘
                   │
          ┌────────┴────────┐
          ▼                 ▼
  bedrock-runtime      Anthropic API
  Converse API         (direct)
  (via AWS SDK)
```

## Backend: Strands Agent

The backend uses the **Strands SDK** with either `BedrockModel` or the Anthropic SDK as the model provider.

### Bedrock Path (Option A — Chosen)

```typescript
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

// AWS SDK picks up AWS_BEARER_TOKEN_BEDROCK from env
const client = new BedrockRuntimeClient({ region: "us-east-1" });

const result = await client.send(new ConverseCommand({
  modelId: "anthropic.claude-sonnet-4-20250514-v1:0",
  messages: [{ role: "user", content: [{ text: userMessage }] }],
  system: [{ text: "You are a helpful assistant." }],
  inferenceConfig: { maxTokens: 1024 },
  toolConfig: { tools: bedrockTools },
}));
```

Key points:
- Uses `@aws-sdk/client-bedrock-runtime` (not raw `fetch`)
- Auth via `AWS_BEARER_TOKEN_BEDROCK` env var (Bedrock API key) or standard IAM
- AWS SDK handles SigV4 signing and correct URL construction (`/model/{modelId}/converse`)

### Anthropic Path

```typescript
import { Anthropic } from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const response = await client.messages.create({
  model: "claude-sonnet-4-20250514",
  max_tokens: 1024,
  tools,
  messages,
});
```

## Agentic Loop

```
Call model with messages + tools
        │
        ▼
  ┌─────────────┐
  │ stop_reason? │
  └──────┬──────┘
         │
    ┌────┴────┐
    ▼         ▼
 end_turn   tool_use
    │         │
    │    Execute tool(s)
    │    Add results to messages
    │    Loop back to model call
    │         │
    ▼         │
 Return    ───┘
 response
```

The agent may call multiple tools in sequence before producing a final response.

## Tool Format Differences

Bedrock and Anthropic use different tool formats. The backend translates between them:

| | Anthropic | Bedrock Converse |
|---|---|---|
| Tool spec | `{ name, description, inputSchema }` | `{ toolSpec: { name, description, inputSchema: { json: ... } } }` |
| Tool use | `{ type: "tool_use", id, name, input }` | `{ toolUse: { toolUseId, name, input } }` |
| Tool result | `{ type: "tool_result", tool_use_id, content }` | `{ toolResult: { toolUseId, content: [{ text }] } }` |

## AG-UI Protocol

The `/api/copilotkit` endpoint implements a simplified AG-UI protocol:

**Request:**
```json
{ "userMessage": "Greet Alice" }
```

**Response:**
```json
{
  "message": "Hello, Alice! Welcome to the demo.",
  "toolResults": [
    { "toolName": "greet_user", "result": "Hello, Alice! Welcome..." }
  ]
}
```

## Frontend

React chat component with:
- Message state management
- Fetch to backend `/api/copilotkit`
- Tool result display
- Loading states and error handling
- Tailwind CSS styling

## Why Not Bedrock Mantle?

Bedrock Mantle (`bedrock-mantle.{region}.api.aws`) provides OpenAI-compatible APIs (Chat Completions, Responses). We don't use it because:

1. Strands `BedrockModel` uses the Converse API — incompatible with Mantle
2. Using Mantle would mean losing the Strands agent framework
3. `bedrock-runtime` + API keys gives us the same simplified auth

See [BEDROCK_INTEGRATION.md](./BEDROCK_INTEGRATION.md) for the full analysis.

## References

- [Strands SDK BedrockModel](https://strandsagents.com/docs/api/typescript/BedrockModel/)
- [Bedrock Converse API](http://docs.aws.amazon.com/goto/WebAPI/bedrock-runtime-2023-09-30/Converse)
- [AG-UI Protocol](https://ag-ui.dev)
