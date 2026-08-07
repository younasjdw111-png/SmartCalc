import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.smartcalc.app',
  appName: 'SmartCalc',
  webDir: 'dist',
  plugins: {
    AdMob: {
      appId: 'ca-app-pub-7049366685198342~9846538149',
    },
  },
};

export default config;
