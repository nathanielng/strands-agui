# Project Summary: Strands + AG-UI Hello World Demo

Full-stack TypeScript demo: Strands SDK agent + AG-UI protocol + React chat UI.

## Architecture

```
Frontend (Next.js) → Express Backend → AWS SDK ConverseCommand → bedrock-runtime
                                                                    ↑
                                                       Auth: AWS_BEARER_TOKEN_BEDROCK (or IAM)
```

Supports both Anthropic and Bedrock — switch via `AI_PROVIDER` in `.env`.

## Project Structure

```
backend/src/index.ts       # Express server + agent + tools
frontend/src/pages/index.tsx  # Chat UI
```

## Documentation

| File | Purpose |
|------|---------|
| [QUICKSTART.md](./QUICKSTART.md) | 5-minute setup |
| [SETUP.md](./SETUP.md) | Anthropic guide |
| [BEDROCK_SETUP.md](./BEDROCK_SETUP.md) | Bedrock guide |
| [PROVIDER_COMPARISON.md](./PROVIDER_COMPARISON.md) | Compare providers |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Technical deep dive |
| [BEDROCK_INTEGRATION.md](./BEDROCK_INTEGRATION.md) | Architecture decision & all learnings |
| [EXAMPLES.md](./EXAMPLES.md) | Code examples |
| [SOURCES.md](./SOURCES.md) | Attribution |
