import { requireOptionalNativeModule, type PermissionResponse } from 'expo';

type DirectSmsNative = {
  isAvailable(): boolean;
  getPermissionsAsync(): Promise<PermissionResponse>;
  requestPermissionsAsync(): Promise<PermissionResponse>;
  sendAsync(phones: string[], message: string): Promise<string[]>;
};

// Android-only, and absent in Expo Go: null means "use the compose screen instead".
const native = requireOptionalNativeModule<DirectSmsNative>('DirectSms');

export function isDirectSmsAvailable() {
  return native?.isAvailable() ?? false;
}

/** Asks for SEND_SMS if needed. Returns false if direct sending is not possible. */
export async function ensureDirectSmsPermission() {
  if (!native) return false;
  const current = await native.getPermissionsAsync();
  if (current.granted) return true;
  return (await native.requestPermissionsAsync()).granted;
}

/** Sends without opening any app. Resolves with the numbers that were handed to the SIM. */
export function sendDirectSms(phones: string[], message: string) {
  if (!native) throw new Error('Direct SMS is not available on this device');
  return native.sendAsync(phones, message);
}
