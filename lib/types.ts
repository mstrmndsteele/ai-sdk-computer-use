import type { InferUITools, UIDataTypes, UIMessage } from "ai";
import type { bashTool, computerTool } from "@/lib/sandbox/tool";

type ComputerUseTools = {
  computer: ReturnType<typeof computerTool>;
  bash: ReturnType<typeof bashTool>;
};

export type ChatMessage = UIMessage<
  unknown,
  UIDataTypes,
  InferUITools<ComputerUseTools>
>;
