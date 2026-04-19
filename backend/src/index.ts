import express from "express";
import cors from "cors";
import { Anthropic } from "@anthropic-ai/sdk";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const AI_PROVIDER = process.env.AI_PROVIDER || "anthropic";

let anthropicClient: Anthropic | null = null;
let bedrockClient: any = null;

if (AI_PROVIDER === "anthropic") {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("❌ ANTHROPIC_API_KEY not set in .env");
    process.exit(1);
  }
  anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  console.log(`🤖 Using Anthropic API with model: ${process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514"}`);
} else if (AI_PROVIDER === "bedrock") {
  const region = process.env.AWS_BEDROCK_REGION || "us-east-1";
  const model = process.env.BEDROCK_MODEL_ID || "anthropic.claude-sonnet-4-20250514-v1:0";
  console.log(`🤖 Using AWS Bedrock (${region}) with model: ${model}`);
  if (model.startsWith("global.")) {
    console.log("   📍 Global cross-region inference enabled");
  }
} else {
  console.error(`❌ Invalid AI_PROVIDER: ${AI_PROVIDER}. Must be 'anthropic' or 'bedrock'`);
  process.exit(1);
}

// Tools
const tools = [
  {
    name: "greet_user",
    description: "Greets a user with a friendly message",
    inputSchema: {
      type: "object" as const,
      properties: { name: { type: "string", description: "The name of the user to greet" } },
      required: ["name"],
    },
  },
  {
    name: "get_current_time",
    description: "Returns the current time",
    inputSchema: {
      type: "object" as const,
      properties: {},
      required: [],
    },
  },
];

function executeTool(toolName: string, toolInput: Record<string, unknown>): string {
  switch (toolName) {
    case "greet_user":
      return `Hello, ${toolInput.name as string}! Welcome to the Strands + AG-UI demo. 👋`;
    case "get_current_time":
      return new Date().toLocaleTimeString();
    default:
      return `Unknown tool: ${toolName}`;
  }
}

// Lazy-init Bedrock client
async function getBedrockClient() {
  if (!bedrockClient) {
    const { BedrockRuntimeClient } = await import("@aws-sdk/client-bedrock-runtime");
    bedrockClient = new BedrockRuntimeClient({
      region: process.env.AWS_BEDROCK_REGION || "us-east-1",
    });
  }
  return bedrockClient;
}

// Call Bedrock Converse API via AWS SDK, return Anthropic-compatible format
async function callBedrockAPI(
  model: string,
  messages: Array<{ role: string; content: any }>,
  toolDefs: Array<any>
): Promise<{ content: any[]; stop_reason: string }> {
  const { ConverseCommand } = await import("@aws-sdk/client-bedrock-runtime");
  const client = await getBedrockClient();

  const bedrockMessages = messages.map((msg) => ({
    role: msg.role,
    content: Array.isArray(msg.content) ? msg.content : [{ text: msg.content as string }],
  }));

  const result = await client.send(new ConverseCommand({
    modelId: model,
    messages: bedrockMessages,
    system: [{ text: "You are a helpful assistant. Use the available tools to help the user. Keep responses concise." }],
    inferenceConfig: { maxTokens: 1024 },
    toolConfig: {
      tools: toolDefs.map((t: any) => ({
        toolSpec: {
          name: t.name,
          description: t.description,
          inputSchema: { json: t.inputSchema },
        },
      })),
    },
  }));

  // Map Bedrock response → Anthropic-compatible format
  const content = (result.output?.message?.content || []).map((block: any) => {
    if (block.text !== undefined) return { type: "text", text: block.text };
    if (block.toolUse) return { type: "tool_use", id: block.toolUse.toolUseId, name: block.toolUse.name, input: block.toolUse.input };
    return block;
  });

  return {
    content,
    stop_reason: result.stopReason === "tool_use" ? "tool_use" : "end_turn",
  };
}

// Agentic loop
async function handleAgentMessage(userMessage: string): Promise<{
  message: string;
  toolResults?: Array<{ toolName: string; result: string }>;
}> {
  const messages: any[] = [{ role: "user", content: userMessage }];
  const toolResults: Array<{ toolName: string; result: string }> = [];
  const model = AI_PROVIDER === "bedrock"
    ? process.env.BEDROCK_MODEL_ID || "anthropic.claude-sonnet-4-20250514-v1:0"
    : process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514";

  let continueLoop = true;
  while (continueLoop) {
    let response;

    if (AI_PROVIDER === "anthropic") {
      response = await anthropicClient!.messages.create({
        model,
        max_tokens: 1024,
        tools: tools as any,
        messages,
        system: "You are a helpful assistant. Use the available tools to help the user. Keep responses concise.",
      });
    } else {
      response = await callBedrockAPI(model, messages, tools);
    }

    if (!response?.content) {
      throw new Error("Agent returned invalid response - no content");
    }

    if (response.stop_reason === "tool_use") {
      const toolResponseContent: any[] = [];
      let hasToolCalls = false;

      for (const block of response.content) {
        if (block.type === "tool_use") {
          hasToolCalls = true;
          const result = executeTool(block.name, block.input as Record<string, unknown>);
          toolResults.push({ toolName: block.name, result });

          if (AI_PROVIDER === "bedrock") {
            toolResponseContent.push({ toolResult: { toolUseId: block.id, content: [{ text: result }] } });
          } else {
            toolResponseContent.push({ type: "tool_result", tool_use_id: block.id, content: result });
          }
        }
      }

      if (hasToolCalls) {
        // Add assistant message in the right format
        if (AI_PROVIDER === "bedrock") {
          messages.push({
            role: "assistant",
            content: response.content.map((b: any) => {
              if (b.type === "text") return { text: b.text };
              if (b.type === "tool_use") return { toolUse: { toolUseId: b.id, name: b.name, input: b.input } };
              return b;
            }),
          });
        } else {
          messages.push({ role: "assistant", content: response.content });
        }
        messages.push({ role: "user", content: toolResponseContent });
      } else {
        continueLoop = false;
      }
    } else {
      let finalResponse = "";
      for (const block of response.content) {
        if (block.type === "text") finalResponse += block.text;
      }
      return { message: finalResponse, toolResults: toolResults.length > 0 ? toolResults : undefined };
    }
  }

  return { message: "Agent completed without final response" };
}

// AG-UI endpoint
app.post("/api/copilotkit", async (req, res) => {
  try {
    const { userMessage } = req.body;
    if (!userMessage) return res.status(400).json({ error: "userMessage is required" });
    const result = await handleAgentMessage(userMessage);
    res.json(result);
  } catch (error) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMessage });
  }
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🤖 Strands agent backend running on http://localhost:${PORT}`);
  console.log(`📡 AG-UI endpoint available at http://localhost:${PORT}/api/copilotkit`);
});
