import { create } from "zustand";

const ModalStateStore = create((set) => ({
  state: null,
  setState: (state) => set({ state }),
}));

export default ModalStateStore;