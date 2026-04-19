# Setup Guide: Strands + AG-UI Demo

## Prerequisites

- **Node.js** 18+ and npm
- **Anthropic API Key** (from https://console.anthropic.com) — or see [BEDROCK_SETUP.md](./BEDROCK_SETUP.md) for AWS Bedrock

## Backend Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `backend/.env`:
```env
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_key_here
PORT=3001
```

### 3. Start Backend

```bash
npm run dev
```

Expected output:
```
🤖 Using Anthropic API with model: claude-sonnet-4-20250514
🤖 Strands agent backend running on http://localhost:3001
📡 AG-UI endpoint available at http://localhost:3001/api/copilotkit
```

## Frontend Setup

### 1. Install & Start

```bash
cd frontend
npm install
npm run dev
```

### 2. Open Browser

Go to http://localhost:3000 and start chatting.

Try: `"Greet Alice"`, `"What time is it?"`, `"Say hello to Bob and tell me the time"`

## Switching to Bedrock

Change `backend/.env`:
```env
AI_PROVIDER=bedrock
AWS_BEARER_TOKEN_BEDROCK=your_bedrock_api_key
AWS_BEDROCK_REGION=us-east-1
```

Restart the backend. See [BEDROCK_SETUP.md](./BEDROCK_SETUP.md) for full details.

## Adding New Tools

Edit `backend/src/index.ts`:

1. Add tool definition to the `tools` array:
```typescript
{
  name: "your_tool",
  description: "What this tool does",
  inputSchema: {
    type: "object",
    properties: {
      param: { type: "string", description: "A parameter" }
    },
    required: ["param"]
  }
}
```

2. Add handler in `executeTool()`:
```typescript
case "your_tool":
  return `Result for ${toolInput.param}`;
```

## Project Structure

```
strands-agui/
├── backend/
│   ├── src/index.ts          # Express server + Strands agent
│   ├── .env                  # Credentials (gitignored)
│   └── package.json
├── frontend/
│   ├── src/pages/index.tsx   # Chat UI
│   └── package.json
├── README.md
├── BEDROCK_SETUP.md
├── BEDROCK_INTEGRATION.md
└── ...
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Connection refused" | Ensure both backend (:3001) and frontend (:3000) are running |
| "API key invalid" | Check `ANTHROPIC_API_KEY` in `backend/.env` |
| CORS errors | Backend has `cors()` enabled — verify ports match |
| Blank page | Check browser console; try `rm -rf .next && npm run dev` |

## References

- [Strands SDK](https://strandsagents.com)
- [AG-UI Protocol](https://ag-ui.dev)
- [Anthropic API](https://docs.anthropic.com)
