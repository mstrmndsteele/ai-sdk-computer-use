import { anthropic } from "@ai-sdk/anthropic";
import { convertToModelMessages, isStepCount, streamText } from "ai";
import { killDesktop } from "@/lib/sandbox/utils";
import { bashTool, computerTool } from "@/lib/sandbox/tool";
import { prunedMessages } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

// Allow streaming responses up to 5 minutes
export const maxDuration = 300;

export async function POST(req: Request) {
  const {
    messages,
    sandboxId,
  }: { messages: ChatMessage[]; sandboxId: string } = await req.json();
  try {
    const tools = {
      computer: computerTool(sandboxId),
      bash: bashTool(sandboxId),
    };

    const result = streamText({
      model: anthropic("claude-sonnet-4-5-20250929"), // Using Sonnet for computer use
      system:
        "You are a helpful assistant with access to a computer. " +
        "Use the computer tool to help the user with their requests. " +
        "Use the bash tool to execute commands on the computer. You can create files and folders using the bash tool. Always prefer the bash tool where it is viable for the task. " +
        "Be sure to advise the user when waiting is necessary. " +
        "If the browser opens with a setup wizard, YOU MUST IGNORE IT and move straight to the next step (e.g. input the url in the search bar).",
      // Pass the tools here too so screenshot results are sent as images
      messages: await convertToModelMessages(prunedMessages(messages), {
        tools,
      }),
      tools,
      stopWhen: isStepCount(30),
      providerOptions: {
        anthropic: { cacheControl: { type: "ephemeral" } },
      },
    });

    return result.toUIMessageStreamResponse({
      onError(error) {
        console.error(error);
        return error instanceof Error ? error.message : String(error);
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    await killDesktop(sandboxId); // Force cleanup on error
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
