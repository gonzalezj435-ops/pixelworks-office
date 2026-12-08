type TravelListener = (roomId: string) => void;
type ChatListener = (text: string) => void;

const listeners = new Set<TravelListener>();
const chatListeners = new Set<ChatListener>();

export const worldBus = {
  travel(roomId: string) {
    listeners.forEach((fn) => fn(roomId));
  },
  onTravel(fn: TravelListener) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  /** El avatar dice algo en la sala (barra de chat). */
  chat(text: string) {
    chatListeners.forEach((fn) => fn(text));
  },
  onChat(fn: ChatListener) {
    chatListeners.add(fn);
    return () => {
      chatListeners.delete(fn);
    };
  }
};

export const dpad = { up: false, down: false, left: false, right: false };
