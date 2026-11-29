/** Query keys for Asisten's conversation history. */
export const assistantKeys = {
  all: ["assistant"] as const,
  conversations: () => [...assistantKeys.all, "conversations"] as const,
  conversation: (id: string) => [...assistantKeys.conversations(), id] as const,
};
