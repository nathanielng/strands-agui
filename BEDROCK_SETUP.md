# Using AWS Bedrock with Strands + AG-UI Demo

This guide explains how to use AWS Bedrock instead of Anthropic for your AI agent.

## Why Use Bedrock?

- **No separate billing** — Uses your existing AWS account
- **Access to multiple models** — Claude, Llama, Mistral, etc.
- **Enterprise integration** — IAM, CloudTrail, VPC endpoints
- **Bedrock API Keys** — Simplified auth without full IAM setup

## How It Works

This demo uses the **Strands SDK `BedrockModel`**, which calls the **`bedrock-runtime` Converse API** via the AWS SDK (`@aws-sdk/client-bedrock-runtime`).

Authentication uses **Bedrock API Keys** (set as `AWS_BEARER_TOKEN_BEDROCK`), which the AWS SDK picks up automatically. Standard IAM credentials also work.

> **Why not Bedrock Mantle?** Mantle uses OpenAI-compatible APIs (Chat Completions / Responses), but Strands `BedrockModel` uses the Converse API on `bedrock-runtime`. They're incompatible. See [BEDROCK_INTEGRATION.md](./BEDROCK_INTEGRATION.md) for details.

## Prerequisites

1. **AWS Account** with Amazon Bedrock access
2. **Bedrock models enabled** in your region (Claude recommended)
3. **Node.js 18+**

## Step 1: Generate a Bedrock API Key

### Via AWS Console (Easiest)

1. Go to [Amazon Bedrock Console](https://console.aws.amazon.com/bedrock)
2. Navigate to **API keys** in the left sidebar
3. Choose key type:
   - **Long-term** (development): Set expiration (e.g., 30 days). Quick to set up.
   - **Short-term** (production): Expires with your session (max 12 hours). More secure.
4. Copy the API key value

### Via AWS CLI

```bash
# Generate a short-term key (inherits your current IAM permissions)
aws bedrock generate-api-key --region us-east-1
```

## Step 2: Configure Your Backend

Edit `backend/.env`:

```env
AI_PROVIDER=bedrock

# Set your Bedrock API key
AWS_BEARER_TOKEN_BEDROCK=your_bedrock_api_key_here

# Region where you have Bedrock models enabled
AWS_BEDROCK_REGION=us-east-1

# Model ID (default: Claude Sonnet 4)
BEDROCK_MODEL_ID=anthropic.claude-sonnet-4-20250514-v1:0

PORT=3001
```

### Alternative: Use Standard AWS Credentials

If you prefer IAM credentials instead of Bedrock API keys:

```env
AI_PROVIDER=bedrock
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_BEDROCK_REGION=us-east-1
BEDROCK_MODEL_ID=anthropic.claude-sonnet-4-20250514-v1:0
```

Or rely on `~/.aws/credentials`, IAM roles, or instance profiles — the AWS SDK resolves credentials automatically.

## Step 3: Install & Run

```bash
cd backend
npm install
npm run dev
```

You should see:
```
🤖 Using AWS Bedrock with model: anthropic.claude-sonnet-4-20250514-v1:0 in us-east-1
```

## Available Models

| Model | Bedrock Model ID |
|-------|------------------|
| Claude Sonnet 4 | `anthropic.claude-sonnet-4-20250514-v1:0` |
| Claude Sonnet 4 (global) | `global.anthropic.claude-sonnet-4-20250514-v1:0` |
| Claude 3.5 Haiku | `anthropic.claude-3-5-haiku-20241022-v1:0` |
| Llama 3 70B | `meta.llama3-70b-instruct-v1:0` |
| Mistral Large | `mistral.mistral-large-2402-v1:0` |

Global model IDs (prefixed `global.`) enable cross-region inference for higher availability.

## Switching Between Providers

Just change `AI_PROVIDER` in `.env` and restart:

```env
# Anthropic
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...

# Bedrock
AI_PROVIDER=bedrock
AWS_BEARER_TOKEN_BEDROCK=your_key
AWS_BEDROCK_REGION=us-east-1
```

No code changes needed.

## Troubleshooting

### "UnknownOperationException"
You're hitting the wrong endpoint or URL path. This demo uses the AWS SDK which handles endpoint construction automatically. If you see this, ensure you're not making raw HTTP calls to Bedrock — use the SDK.

### "AccessDeniedException" / 403
- Verify your API key hasn't expired
- Check that the model is enabled in your region
- Ensure your IAM permissions include `bedrock:InvokeModel`

### "Could not resolve credentials"
The AWS SDK can't find credentials. Either:
- Set `AWS_BEARER_TOKEN_BEDROCK` in `.env`
- Or set `AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY`
- Or configure `~/.aws/credentials`

### "ResourceNotFoundException" / 404
The model ID doesn't exist in your region. Check available models:
```bash
aws bedrock list-foundation-models --region us-east-1 \
  --query 'modelSummaries[?providerName==`Anthropic`].modelId'
```

## Security Best Practices

- **Development**: Long-term Bedrock API keys are fine, stored in `.env` (gitignored)
- **Production**: Use short-term keys (12h max) or IAM roles
- **Never commit** `.env` files or API keys to git
- Enable **CloudTrail** for audit logging of all Bedrock API calls

## Bedrock API Key Limitations

Bedrock API keys **cannot** be used with:
- `InvokeModelWithBidirectionalStream`
- Agents for Amazon Bedrock (different product)
- Data Automation for Amazon Bedrock

These limitations don't affect this demo.

## References

- [Bedrock API Keys](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)
- [How Bedrock API Keys Work](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-how.html)
- [Using Bedrock API Keys](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-use.html)
- [Bedrock Endpoints](https://docs.aws.amazon.com/bedrock/latest/userguide/endpoints.html)
- [Strands SDK BedrockModel](https://strandsagents.com/docs/api/typescript/BedrockModel/)
