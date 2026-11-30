/** Web: the browser has no secure keystore, so values go to localStorage (weaker than on a phone). */
export const secureStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return window.localStorage.getItem(`period-tracker:${key}`);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    window.localStorage.setItem(`period-tracker:${key}`, value);
  },
  deleteItem: async (key: string): Promise<void> => {
    try {
      window.localStorage.removeItem(`period-tracker:${key}`);
    } catch {
      /* ignore */
    }
  },
};
