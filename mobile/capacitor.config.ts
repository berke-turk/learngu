import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.learngu.mobile",
  appName: "Learngu",
  webDir: "dist",
  backgroundColor: "#f5f6f8",
  plugins: {
    // İstekler telefonun kendi ağ katmanından gider: tarayıcı CORS kuralları API'leri engellemez
    CapacitorHttp: { enabled: true },
  },
};

export default config;
