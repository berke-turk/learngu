// electron-builder beforeBuild kancası: false dönünce bağımlılık kurma/derleme adımı atlanır ve
// node_modules uygulama arşivine (app.asar) toplanmaz. Sunucunun çalışma zamanı paketleri
// scripts/stage-desktop.mjs ile dist-stage/server/node_modules altında hazırlanır.
exports.default = async function beforeBuild() {
  return false;
};
