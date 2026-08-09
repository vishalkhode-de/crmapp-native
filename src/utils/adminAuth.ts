import * as SecureStore from 'expo-secure-store';

const PIN_KEY = 'admin_console_pin';

/**
 * Local-only PIN gate for the Admin Console demo. This is NOT real multi-user
 * security — it's the same device, same person, just a deliberate speed bump
 * so the console isn't one accidental tap away. Real admin access control
 * requires Supabase (a genuinely separate admin identity/device).
 */
export async function hasAdminPin(): Promise<boolean> {
  const value = await SecureStore.getItemAsync(PIN_KEY);
  return value !== null;
}

export async function setAdminPin(pin: string): Promise<void> {
  await SecureStore.setItemAsync(PIN_KEY, pin);
}

export async function verifyAdminPin(pin: string): Promise<boolean> {
  const stored = await SecureStore.getItemAsync(PIN_KEY);
  return stored !== null && stored === pin;
}
