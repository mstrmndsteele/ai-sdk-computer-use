import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ChatMessage } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const ABORTED = "User aborted";

// Swap the image in earlier screenshot results for a short note so they are
// not resent to the model on every turn.
export const prunedMessages = (messages: ChatMessage[]): ChatMessage[] => {
  if (messages.at(-1)?.role === "assistant") {
    return messages;
  }

  return messages.map((message) => ({
    ...message,
    parts: message.parts.map((part) =>
      part.type === "tool-computer" &&
      part.state === "output-available" &&
      part.input.action === "screenshot"
        ? {
            ...part,
            output: {
              type: "text" as const,
              text: "Image redacted to save input tokens",
            },
          }
        : part,
    ),
  }));
};
