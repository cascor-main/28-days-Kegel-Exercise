import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.cascormain.kegel28',
  appName: 'Kegel 28',
  webDir: 'dist',
  backgroundColor: '#F8FAF9',
  plugins: {
    // Edge-to-edge on Android: insets are exposed to the page as --safe-area-inset-* variables.
    SystemBars: {
      insetsHandling: 'css',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_k28',
      iconColor: '#087F78',
    },
  },
};

export default config;
