import api from "@/lib/api/client";

/**
 * Fetch existing support conversation (creates one if none exists).
 * GET /ai-support/conversation
 */
export const getConversation = async () => {
  const res = await api.get("/ai-support/conversation");
  return res.data;
};

/**
 * Send a user message to the AI support system.
 * POST /ai-support/message
 * @param {string} message
 */
export const sendSupportMessage = async (message) => {
  const res = await api.post("/ai-support/message", { message });
  return res.data;
};
