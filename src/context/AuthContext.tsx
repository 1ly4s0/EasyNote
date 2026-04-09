import React, {
  createContext,
  useContext,
  useState,
  useCallback,
} from 'react';
import * as Keychain from 'react-native-keychain';

const AUTH_SERVICE_KEY = 'com.tecnobros.easynote.pin';

interface AuthContextType {
  isPinSet: boolean;
  checkPinSet: () => Promise<void>;
  verifyPin: (pin: string) => Promise<boolean>;
  setPin: (pin: string) => Promise<void>;
  clearPin: () => Promise<void>;
  isAuthenticated: boolean;
  authenticateSession: () => void;
  clearSession: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [isPinSet, setIsPinSet] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const checkPinSet = useCallback(async () => {
    try {
      const creds = await Keychain.getGenericPassword({
        service: AUTH_SERVICE_KEY,
      });
      setIsPinSet(!!creds);
    } catch {
      setIsPinSet(false);
    }
  }, []);

  const verifyPin = useCallback(async (pin: string): Promise<boolean> => {
    try {
      const creds = await Keychain.getGenericPassword({
        service: AUTH_SERVICE_KEY,
      });
      if (!creds) return false;
      return creds.password === pin;
    } catch {
      return false;
    }
  }, []);

  const setPin = useCallback(async (pin: string) => {
    await Keychain.setGenericPassword('easynote_user', pin, {
      service: AUTH_SERVICE_KEY,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    setIsPinSet(true);
  }, []);

  const clearPin = useCallback(async () => {
    await Keychain.resetGenericPassword({service: AUTH_SERVICE_KEY});
    setIsPinSet(false);
  }, []);

  const authenticateSession = useCallback(() => {
    setIsAuthenticated(true);
  }, []);

  const clearSession = useCallback(() => {
    setIsAuthenticated(false);
  }, []);

  React.useEffect(() => {
    checkPinSet();
  }, [checkPinSet]);

  return (
    <AuthContext.Provider
      value={{
        isPinSet,
        checkPinSet,
        verifyPin,
        setPin,
        clearPin,
        isAuthenticated,
        authenticateSession,
        clearSession,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
