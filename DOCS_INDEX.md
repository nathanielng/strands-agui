# Documentation Index

## Start Here

| File | Purpose | Read Time |
|------|---------|-----------|
| [QUICKSTART.md](./QUICKSTART.md) | Get running in 5 minutes | 5 min |
| [PROVIDER_COMPARISON.md](./PROVIDER_COMPARISON.md) | Pick Anthropic or Bedrock | 5 min |

## Setup Guides

| File | Purpose |
|------|---------|
| [SETUP.md](./SETUP.md) | Anthropic provider setup & customization |
| [BEDROCK_SETUP.md](./BEDROCK_SETUP.md) | Bedrock provider setup (API keys, IAM) |

## Technical Details

| File | Purpose |
|------|---------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System design, data flow, tool formats |
| [BEDROCK_INTEGRATION.md](./BEDROCK_INTEGRATION.md) | Why we chose bedrock-runtime over Mantle, all learnings |
| [EXAMPLES.md](./EXAMPLES.md) | Code examples, adding tools, Strands SDK usage |

## Reference

| File | Purpose |
|------|---------|
| [README.md](./README.md) | Project overview |
| [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) | Project status & structure |
| [SOURCES.md](./SOURCES.md) | Attribution, references, learnings |

## Reading Paths

**I'm in a hurry:**
QUICKSTART.md → Try it → EXAMPLES.md

**I'm choosing a provider:**
PROVIDER_COMPARISON.md → BEDROCK_SETUP.md or SETUP.md

**I want to understand the architecture:**
README.md → ARCHITECTURE.md → BEDROCK_INTEGRATION.md

**I hit an error with Bedrock:**
BEDROCK_INTEGRATION.md (learnings section) → BEDROCK_SETUP.md (troubleshooting)

## Key Concepts

- **Option A (Chosen)**: Strands SDK `BedrockModel` + `bedrock-runtime` Converse API + Bedrock API Keys
- **Option B (Not chosen)**: Bedrock Mantle (OpenAI-compatible) + OpenAI SDK — incompatible with Strands
- **Auth**: `AWS_BEARER_TOKEN_BEDROCK` env var (Bedrock API key) or standard IAM credentials
- **Endpoint**: `bedrock-runtime.{region}.amazonaws.com` — NOT `bedrock-mantle`
