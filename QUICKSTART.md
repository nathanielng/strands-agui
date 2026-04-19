# Quick Start (5 minutes)

## 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env — set AI_PROVIDER and credentials (see below)
npm install
npm run dev
```

### Anthropic credentials:
```env
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...
```

### Bedrock credentials:
```env
AI_PROVIDER=bedrock
AWS_BEARER_TOKEN_BEDROCK=your_bedrock_api_key
AWS_BEDROCK_REGION=us-east-1
```

Expected output:
```
🤖 Strands agent backend running on http://localhost:3001
📡 AG-UI endpoint available at http://localhost:3001/api/copilotkit
```

## 2. Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

## 3. Chat

Open http://localhost:3000 and try:
- `"Greet Alice"` — uses the `greet_user` tool
- `"What time is it?"` — uses the `get_current_time` tool
- `"Say hello to Bob and tell me the time"` — multiple tool calls

## How It Works

```
Chat UI → Express Backend → Strands Agent → Bedrock/Anthropic API → Tool Execution → Response
```

1. Frontend sends your message to `/api/copilotkit`
2. Strands agent calls Claude to decide which tools to use
3. Tools execute, results feed back into the agent
4. Final response + tool results returned to the UI

## Next Steps

- [SETUP.md](./SETUP.md) — Detailed Anthropic setup & customization
- [BEDROCK_SETUP.md](./BEDROCK_SETUP.md) — Bedrock setup with API keys
- [PROVIDER_COMPARISON.md](./PROVIDER_COMPARISON.md) — Compare providers
- [EXAMPLES.md](./EXAMPLES.md) — Adding custom tools
- [BEDROCK_INTEGRATION.md](./BEDROCK_INTEGRATION.md) — Why we chose bedrock-runtime over Mantle
