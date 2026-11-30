import * as SecureStore from 'expo-secure-store';

const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

/** Phone: hardware-backed Keychain / Keystore. */
export const secureStorage = {
  getItem: (key: string): Promise<string | null> => SecureStore.getItemAsync(key, OPTIONS),
  setItem: (key: string, value: string): Promise<void> => SecureStore.setItemAsync(key, value, OPTIONS),
  deleteItem: (key: string): Promise<void> => SecureStore.deleteItemAsync(key, OPTIONS),
};
