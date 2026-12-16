import { Capacitor } from '@capacitor/core';

/** True inside the Android (Capacitor) app, false in any browser. */
export const isNative = (): boolean => Capacitor.isNativePlatform();
