import ReactNativeBiometrics, {BiometryTypes} from 'react-native-biometrics';

const rnBiometrics = new ReactNativeBiometrics({allowDeviceCredentials: false});

export interface BiometricResult {
  available: boolean;
  biometryType?: string;
  success?: boolean;
  error?: string;
}

export async function checkBiometrics(): Promise<BiometricResult> {
  try {
    const {available, biometryType} = await rnBiometrics.isSensorAvailable();
    return {available, biometryType};
  } catch {
    return {available: false};
  }
}

export async function promptBiometric(
  promptMessage = 'Autentícate para continuar',
): Promise<BiometricResult> {
  try {
    const {success, error} =
      await rnBiometrics.simplePrompt({promptMessage});
    return {available: true, success, error};
  } catch (e: any) {
    return {available: true, success: false, error: e?.message};
  }
}

export {BiometryTypes};
