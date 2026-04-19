# Strands Agents + AG-UI Hello World Demo

A minimal hello world demo showing how to integrate AWS Strands agents with a React frontend using AG-UI protocol.

## Project Structure

- **backend/** - Express server with Strands agent (uses `@aws-sdk/client-bedrock-runtime` or Anthropic SDK)
- **frontend/** - Next.js React app with chat interface

## Quick Start

### Prerequisites
- Node.js 18+
- **Either** an Anthropic API key OR AWS credentials (Bedrock API key or IAM)

### Choose Your Provider

**Not sure which?** See [PROVIDER_COMPARISON.md](./PROVIDER_COMPARISON.md) for a detailed comparison.

| Provider | Auth | Endpoint | Setup Time |
|----------|------|----------|------------|
| **Anthropic** | API key | Anthropic API | ~5 min |
| **AWS Bedrock** | API key (`AWS_BEARER_TOKEN_BEDROCK`) or IAM credentials | `bedrock-runtime` Converse API | ~15 min |

- **Anthropic**: Simple setup, Claude only — [Guide](./SETUP.md)
- **AWS Bedrock**: AWS integration, multi-model — [Guide](./BEDROCK_SETUP.md)

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env   # Edit with your credentials
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 and start chatting!

## Architecture (Option A — Chosen)

We use **Strands SDK `BedrockModel`** + **Bedrock API Keys** via the `bedrock-runtime` Converse API:

```
Frontend (React) → Express Backend → Strands Agent (BedrockModel) → bedrock-runtime Converse API
                                                                      ↑
                                                          Auth: AWS_BEARER_TOKEN_BEDROCK
                                                          (or standard IAM credentials)
```

See [BEDROCK_INTEGRATION.md](./BEDROCK_INTEGRATION.md) for why we chose this over Bedrock Mantle (OpenAI-compatible APIs).

## Key Features Demonstrated

1. **Strands SDK Agent** — TypeScript agent with `BedrockModel` provider
2. **AG-UI Protocol** — Standard agent-UI communication via `/api/copilotkit`
3. **Tool Execution** — Agent tools (greet, time) called from UI
4. **Bedrock API Keys** — Simplified auth without full IAM setup

## Documentation

| File | Purpose |
|------|---------|
| [QUICKSTART.md](./QUICKSTART.md) | 5-minute setup |
| [SETUP.md](./SETUP.md) | Anthropic provider guide |
| [BEDROCK_SETUP.md](./BEDROCK_SETUP.md) | Bedrock provider guide |
| [PROVIDER_COMPARISON.md](./PROVIDER_COMPARISON.md) | Compare providers |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Technical deep dive |
| [BEDROCK_INTEGRATION.md](./BEDROCK_INTEGRATION.md) | Bedrock integration details & learnings |
| [EXAMPLES.md](./EXAMPLES.md) | Code examples |
| [SOURCES.md](./SOURCES.md) | Attribution & learnings |

## Sources

- [Strands Agents SDK (TypeScript)](https://strandsagents.com/docs/api/typescript/BedrockModel/)
- [AG-UI Protocol](https://ag-ui.dev)
- [AWS Bedrock API Keys](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)
- [AWS Bedrock Endpoints](https://docs.aws.amazon.com/bedrock/latest/userguide/endpoints.html)

See [SOURCES.md](./SOURCES.md) for full attribution.
