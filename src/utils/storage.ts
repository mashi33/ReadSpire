import * as Keychain from 'react-native-keychain';

const KEYCHAIN_TIMEOUT_MS = 5000;

// Timeout guard so a hanging Keychain native call never blocks the promise
const withTimeout = <T>(promise: Promise<T>): Promise<T | null> =>
  Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), KEYCHAIN_TIMEOUT_MS)),
  ]);

// 1. Save the token securely
export const saveToken = async (token: string): Promise<boolean> => {
  try {
    const result = await withTimeout(
      Keychain.setGenericPassword('user_token', token, {
        service: 'ReadSpireAuth',
      })
    );
    if (result === null) {
      console.warn('Token save timed out');
      return false;
    }
    console.log('Token saved successfully');
    return true;
  } catch (error) {
    console.error('Token save failed:', error);
    return false;
  }
};

// 2. Retrieve the saved token
export const getToken = async (): Promise<string | null> => {
  try {
    const credentials = await withTimeout(
      Keychain.getGenericPassword({
        service: 'ReadSpireAuth',
      })
    );
    if (credentials) {
      return credentials.password;
    }
    return null;
  } catch (error) {
    console.error('Token retrieval failed:', error);
    return null;
  }
};

// 3. Remove the token on logout
export const removeToken = async (): Promise<void> => {
  try {
    await withTimeout(
      Keychain.resetGenericPassword({
        service: 'ReadSpireAuth',
      })
    );
    console.log('Token removed');
  } catch (error) {
    console.error('Token removal failed:', error);
  }
};
