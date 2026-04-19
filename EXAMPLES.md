# Examples and Use Cases

## Built-in Tools

### `greet_user`
```
You: "Greet Alice"
Agent: Hello, Alice! Welcome to the Strands + AG-UI demo. 👋
```

### `get_current_time`
```
You: "What time is it?"
Agent: The current time is 3:45:22 PM
```

### Multiple Tools
```
You: "Greet Charlie and tell me the time"
Agent: Hello, Charlie! Welcome to the demo. 👋 The current time is 3:45 PM.
Tool Results:
  - greet_user → Hello, Charlie! Welcome...
  - get_current_time → 3:45:22 PM
```

## Adding Custom Tools

Edit `backend/src/index.ts`:

### 1. Define the tool

```typescript
{
  name: "get_weather",
  description: "Get weather for a city",
  inputSchema: {
    type: "object",
    properties: {
      city: { type: "string", description: "City name" }
    },
    required: ["city"]
  }
}
```

### 2. Add the handler

```typescript
case "get_weather":
  return `Weather in ${toolInput.city}: Sunny, 72°F`;
```

Now users can ask: `"What's the weather in New York?"`

## Using Strands SDK Directly

If you want to use the Strands SDK `Agent` class instead of the manual agentic loop:

```typescript
import { Agent } from "@strands-agents/sdk";
import { BedrockModel } from "@strands-agents/sdk";
import { tool } from "@strands-agents/sdk";
import { z } from "zod";

const greetTool = tool({
  name: "greet_user",
  description: "Greets a user",
  schema: z.object({ name: z.string() }),
  execute: async ({ name }) => `Hello, ${name}!`,
});

const model = new BedrockModel({
  modelId: "anthropic.claude-sonnet-4-20250514-v1:0",
  region: "us-east-1",
});

const agent = new Agent({ model, tools: [greetTool] });
const result = await agent.invoke("Greet Alice");
console.log(result.message);
```

## Testing with curl

```bash
# Greeting
curl -X POST http://localhost:3001/api/copilotkit \
  -H "Content-Type: application/json" \
  -d '{"userMessage":"Greet Alice"}'

# Time
curl -X POST http://localhost:3001/api/copilotkit \
  -H "Content-Type: application/json" \
  -d '{"userMessage":"What time is it?"}'

# Health check
curl http://localhost:3001/health
```

## Bedrock-Specific: Tool Config Format

When using Bedrock Converse API directly, tools must be wrapped in `toolSpec`:

```typescript
const toolConfig = {
  tools: [{
    toolSpec: {
      name: "greet_user",
      description: "Greets a user",
      inputSchema: {
        json: {
          type: "object",
          properties: { name: { type: "string" } },
          required: ["name"]
        }
      }
    }
  }]
};
```

The Strands SDK handles this wrapping automatically when using `BedrockModel`.

## Next Steps

- Connect tools to real APIs (weather, databases, etc.)
- Add authentication to the Express endpoint
- Deploy to AWS (Lambda, ECS, etc.)
- See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full system design
