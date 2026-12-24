
import { create } from "zustand";

const useChatStore = create((set) => ({
  unreadChatCount: 0,

  setUnreadCount: (count) =>
    set({ unreadChatCount: Number(count) || 0 }),

  resetUnreadCount: () =>
    set({ unreadChatCount: 0 }),
}));

export default useChatStore;
