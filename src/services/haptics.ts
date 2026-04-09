import {Platform, Vibration} from 'react-native';

// Subtle haptic patterns
export function hapticLight(): void {
  Vibration.vibrate(30);
}

export function hapticMedium(): void {
  Vibration.vibrate(50);
}

export function hapticError(): void {
  Vibration.vibrate([0, 50, 30, 50]);
}

export function hapticSuccess(): void {
  Vibration.vibrate([0, 30, 20, 30]);
}
