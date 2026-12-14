import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.linguaquest.app',
  appName: 'Lingua Quest',
  webDir: 'dist',
  android: { allowMixedContent: false },
  plugins: {
    SystemBars: {
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
    },
  },
};
export default config;
