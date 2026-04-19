# AI Provider Comparison: Anthropic vs AWS Bedrock

This demo supports both Anthropic and AWS Bedrock. Choose the one that fits your needs.

## Quick Decision Matrix

| Factor | Anthropic | Bedrock |
|--------|-----------|---------|
| **Setup Time** | ~5 minutes | ~15 minutes |
| **Auth** | API key | Bedrock API key or IAM |
| **Best For** | Quick start, Claude-only | AWS integration, multi-model |
| **Models** | Claude only | Claude, Llama, Mistral, etc. |
| **Endpoint** | Anthropic API | `bedrock-runtime` Converse API |
| **SDK** | `@anthropic-ai/sdk` | `@aws-sdk/client-bedrock-runtime` (via Strands) |

## Anthropic

**Pros:**
- Simplest setup — just an API key
- Global endpoint, no region selection
- Latest Claude models immediately
- No AWS account needed

**Cons:**
- Separate billing account
- Claude models only
- No AWS integration (IAM, CloudTrail, etc.)

**Best For:** Individual developers, prototyping, Claude-only projects.

## AWS Bedrock

**Pros:**
- Unified AWS billing
- Multiple model providers (Claude, Llama, Mistral)
- IAM security, CloudTrail audit logging
- Bedrock API keys simplify auth for development
- Can use AWS credits

**Cons:**
- AWS account required
- Region-specific (choose region with models enabled)
- Slightly more setup

**Best For:** AWS-based teams, multi-model needs, enterprise deployments.

## Bedrock Endpoint Options (Important)

Bedrock has **two inference endpoints** with different APIs:

| Endpoint | APIs | Use With |
|----------|------|----------|
| `bedrock-runtime` | Converse API, InvokeModel | **Strands SDK** (this demo), AWS SDK |
| `bedrock-mantle` | Chat Completions, Responses (OpenAI-compatible) | OpenAI SDK, migration from OpenAI |

**This demo uses `bedrock-runtime`** because Strands SDK `BedrockModel` calls the Converse API. Mantle's OpenAI-compatible APIs are incompatible with Strands.

See [BEDROCK_INTEGRATION.md](./BEDROCK_INTEGRATION.md) for the full analysis.

## Setup Comparison

### Anthropic (3 steps)
```bash
# 1. Get API key from https://console.anthropic.com
# 2. Add to .env
echo "AI_PROVIDER=anthropic" >> backend/.env
echo "ANTHROPIC_API_KEY=sk-ant-..." >> backend/.env
# 3. Start
cd backend && npm run dev
```

### Bedrock (4 steps)
```bash
# 1. Generate Bedrock API key in AWS Console → Bedrock → API keys
# 2. Add to .env
echo "AI_PROVIDER=bedrock" >> backend/.env
echo "AWS_BEARER_TOKEN_BEDROCK=your_key" >> backend/.env
echo "AWS_BEDROCK_REGION=us-east-1" >> backend/.env
# 3. Install AWS SDK dependency
npm install @aws-sdk/client-bedrock-runtime
# 4. Start
cd backend && npm run dev
```

## Cost Comparison

Both providers offer Claude at similar pricing:
- **Input**: ~$3/M tokens
- **Output**: ~$15/M tokens
- Estimated cost for this demo: ~$0.001 per message

Bedrock may benefit from AWS credits or enterprise agreements. Check provider pricing pages for current rates.

## Switching Between Providers

Just change `.env` and restart — no code changes:

```env
# Anthropic
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...

# Bedrock
AI_PROVIDER=bedrock
AWS_BEARER_TOKEN_BEDROCK=your_key
AWS_BEDROCK_REGION=us-east-1
```

## Recommendation

- **Choose Anthropic** if you want the fastest setup and only need Claude
- **Choose Bedrock** if you're already on AWS or want multi-model access

Both work identically from the frontend's perspective.

## References

- [Anthropic API](https://docs.anthropic.com)
- [Bedrock API Keys](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)
- [Bedrock Endpoints](https://docs.aws.amazon.com/bedrock/latest/userguide/endpoints.html)
- [BEDROCK_INTEGRATION.md](./BEDROCK_INTEGRATION.md) — Why we chose bedrock-runtime over Mantle
