// Uygulama içi güncelleme (ek paket gerektirmez).
// Açılıştan biraz sonra GitHub'daki son release'e bakar; daha yeni bir sürüm varsa sorar,
// kurulum dosyasını indirir, latest.yml'deki SHA-512 ile doğrular ve kurulumu sessizce başlatır.
// Veriler (%APPDATA%\Learngu: veritabanı, modeller, ayarlar) kurulum klasöründe olmadığı için
// güncellemede korunur; yeni veritabanı değişiklikleri açılışta electron/server.mjs tarafından uygulanır.

import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const RELEASES_API = "https://api.github.com/repos/berke-turk/learngu/releases/latest";
const UA = "Learngu-Updater";

/** "v0.1.10" > "0.1.9" → 1; eşitse 0; küçükse -1. Ön sürüm etiketleri (-beta) yok sayılır. */
export function compareVersions(a, b) {
  const parse = (v) => String(v).trim().replace(/^v/i, "").split("-")[0].split(".").map((n) => parseInt(n, 10) || 0);
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

/** electron-builder'ın latest.yml dosyasından kurulumun sha512 değerini (base64) okur. */
export function parseLatestYml(text) {
  const m = /^sha512:\s*(\S+)\s*$/m.exec(text);
  return m ? m[1] : null;
}

/**
 * GitHub release yanıtından güncelleme bilgisini çıkarır; güncelleme yoksa null.
 * @param {any} release  GitHub API "releases/latest" yanıtı
 * @param {string} current  çalışan sürüm
 */
export function pickUpdate(release, current) {
  if (!release || release.draft || release.prerelease) return null;
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const exe = assets.find((a) => /^Learngu-Setup-.*\.exe$/i.test(a.name));
  // Sürüm, kurulacak dosyanın adından okunur; etiket yanlış yazılmış olabilir (0.2.1, v0.2.0 etiketiyle yayımlandı)
  const version = /^Learngu-Setup-(\d+(?:\.\d+)+)/i.exec(exe?.name ?? "")?.[1] ?? String(release.tag_name ?? "").replace(/^v/i, "");
  if (!version || compareVersions(version, current) <= 0) return null;
  const yml = assets.find((a) => a.name === "latest.yml");
  if (!exe || !yml) return null; // doğrulanamayan bir dosyayı kurmayız
  return {
    version,
    notes: String(release.body ?? ""),
    pageUrl: String(release.html_url ?? ""),
    exeUrl: exe.browser_download_url,
    exeName: exe.name,
    size: Number(exe.size) || 0,
    ymlUrl: yml.browser_download_url,
  };
}

export async function fetchUpdate(current, url = RELEASES_API) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/vnd.github+json" } });
  if (!res.ok) return null;
  return pickUpdate(await res.json(), current);
}

/** Dosyayı indirir, SHA-512'yi doğrular. Uyuşmazsa dosyayı siler ve hata fırlatır. */
export async function downloadVerified(update, destDir, onProgress) {
  const ymlRes = await fetch(update.ymlUrl, { headers: { "User-Agent": UA } });
  if (!ymlRes.ok) throw new Error(`latest.yml indirilemedi (${ymlRes.status})`);
  const expected = parseLatestYml(await ymlRes.text());
  if (!expected) throw new Error("latest.yml içinde sha512 yok");

  const res = await fetch(update.exeUrl, { headers: { "User-Agent": UA } });
  if (!res.ok || !res.body) throw new Error(`Kurulum dosyası indirilemedi (${res.status})`);
  const total = Number(res.headers.get("content-length")) || update.size || 0;

  fs.mkdirSync(destDir, { recursive: true });
  const dest = path.join(destDir, path.basename(update.exeName));
  const tmp = `${dest}.part`;
  const out = fs.createWriteStream(tmp);
  const hash = crypto.createHash("sha512");
  let done = 0;
  try {
    for await (const chunk of res.body) {
      hash.update(chunk);
      done += chunk.length;
      if (!out.write(chunk)) await new Promise((r) => out.once("drain", r));
      if (total) onProgress?.(done / total);
    }
    await new Promise((resolve, reject) => out.end((err) => (err ? reject(err) : resolve())));
  } catch (err) {
    out.destroy();
    fs.rmSync(tmp, { force: true });
    throw err;
  }
  if (hash.digest("base64") !== expected) {
    fs.rmSync(tmp, { force: true });
    throw new Error("İndirilen dosya doğrulanamadı (sha512 uyuşmuyor)");
  }
  fs.renameSync(tmp, dest);
  return dest;
}

const TEXT = {
  tr: {
    available: (v) => `Learngu ${v} hazır`,
    detail: (v, cur, mb) =>
      `Şu an ${cur} sürümünü kullanıyorsun. İndirme boyutu yaklaşık ${mb} MB.\n\n` +
      `İlerlemen, kelime kartların ve indirdiğin yapay zekâ modeli korunur; model yeniden indirilmez.`,
    buttons: ["Güncelle", "Sonra", "Bu sürümü atla"],
    readyTitle: "Güncelleme indirildi",
    readyDetail: "Learngu kapanacak, yeni sürüm kurulacak ve kendiliğinden yeniden açılacak.",
    readyButtons: ["Şimdi kur", "Çıkarken kur"],
    failed: "Güncelleme indirilemedi",
    failedDetail: (msg) => `${msg}\n\nYeni sürümü release sayfasından elle de indirebilirsin.`,
    failedButtons: ["Sayfayı aç", "Kapat"],
    notes: "Yenilikler",
  },
  en: {
    available: (v) => `Learngu ${v} is available`,
    detail: (v, cur, mb) =>
      `You are using ${cur}. The download is about ${mb} MB.\n\n` +
      `Your progress, word cards and downloaded AI model are kept; the model is not downloaded again.`,
    buttons: ["Update", "Later", "Skip this version"],
    readyTitle: "Update downloaded",
    readyDetail: "Learngu will close, install the new version and open again.",
    readyButtons: ["Install now", "Install on exit"],
    failed: "The update could not be downloaded",
    failedDetail: (msg) => `${msg}\n\nYou can also download the new version from the release page.`,
    failedButtons: ["Open page", "Close"],
    notes: "What's new",
  },
};

function shortNotes(md, max = 700) {
  const plain = md
    .replace(/\r/g, "")
    .replace(/^#+\s*/gm, "")
    .replace(/\*\*|__|`/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return plain.length > max ? `${plain.slice(0, max).trimEnd()}…` : plain;
}

/**
 * Otomatik güncellemeyi kurar. Yalnızca paketlenmiş uygulamada (veya LEARNGU_UPDATE_URL ile testte) çalışır.
 * @param {{ app: import("electron").App, dialog: import("electron").Dialog, shell: import("electron").Shell,
 *           getWindow: () => import("electron").BrowserWindow | null, dataDir: string, log?: (s: string) => void }} ctx
 */
export function setupAutoUpdate({ app, dialog, shell, getWindow, dataDir, log = () => {} }) {
  const testUrl = process.env.LEARNGU_UPDATE_URL;
  if (!app.isPackaged && !testUrl) return;
  if (process.env.LEARNGU_NO_UPDATE === "1") return;

  const t = app.getLocale().toLowerCase().startsWith("tr") ? TEXT.tr : TEXT.en;
  const stateFile = path.join(dataDir, "update.json");
  const readState = () => {
    try {
      return JSON.parse(fs.readFileSync(stateFile, "utf8"));
    } catch {
      return {};
    }
  };
  const writeState = (s) => fs.writeFileSync(stateFile, JSON.stringify(s, null, 2));
  let installer = null; // indirilmiş ve doğrulanmış kurulum dosyası
  let busy = false;

  const run = (file) => {
    // /S: sessiz kurulum (önceki kurulum klasörünü kullanır), --updated --force-run: bitince uygulamayı aç
    const child = spawn(file, ["/S", "--updated", "--force-run"], { detached: true, stdio: "ignore" });
    child.on("error", (err) => log(`[update] installer failed to start: ${err.message}`));
    child.unref();
  };

  app.on("will-quit", () => {
    if (installer && !app.updateStarted) {
      app.updateStarted = true;
      run(installer);
    }
  });

  async function check() {
    if (busy || installer) return;
    busy = true;
    try {
      const current = process.env.LEARNGU_UPDATE_CURRENT || app.getVersion();
      const update = await fetchUpdate(current, testUrl || RELEASES_API);
      log(`[update] current ${current}, latest ${update?.version ?? "none"}`);
      if (!update || readState().skip === update.version) return;

      const win = getWindow();
      const mb = Math.round((update.size || 0) / 1024 / 1024) || "?";
      const notes = shortNotes(update.notes);
      const { response } = await dialog.showMessageBox(win ?? undefined, {
        type: "info",
        title: "Learngu",
        message: t.available(update.version, current),
        detail: t.detail(update.version, current, mb) + (notes ? `\n\n${t.notes}:\n${notes}` : ""),
        buttons: t.buttons,
        defaultId: 0,
        cancelId: 1,
        noLink: true,
      });
      if (response === 2) writeState({ ...readState(), skip: update.version });
      if (response !== 0) return;

      try {
        const file = await downloadVerified(update, path.join(os.tmpdir(), "learngu-update"), (p) =>
          getWindow()?.setProgressBar(p),
        );
        getWindow()?.setProgressBar(-1);
        installer = file;
        log(`[update] downloaded ${file}`);
        const ready = await dialog.showMessageBox(getWindow() ?? undefined, {
          type: "info",
          title: "Learngu",
          message: t.readyTitle,
          detail: t.readyDetail,
          buttons: t.readyButtons,
          defaultId: 0,
          cancelId: 1,
          noLink: true,
        });
        if (ready.response === 0) app.quit(); // will-quit kurulumu başlatır
      } catch (err) {
        getWindow()?.setProgressBar(-1);
        log(`[update] failed: ${err instanceof Error ? err.message : String(err)}`);
        const r = await dialog.showMessageBox(getWindow() ?? undefined, {
          type: "warning",
          title: "Learngu",
          message: t.failed,
          detail: t.failedDetail(err instanceof Error ? err.message : String(err)),
          buttons: t.failedButtons,
          defaultId: 0,
          cancelId: 1,
          noLink: true,
        });
        if (r.response === 0 && update.pageUrl) shell.openExternal(update.pageUrl);
      }
    } catch (err) {
      // İnternet yoksa veya GitHub yanıt vermezse sessizce geç
      log(`[update] check skipped: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      busy = false;
    }
  }

  setTimeout(check, Number(process.env.LEARNGU_UPDATE_DELAY_MS ?? 15000));
  setInterval(check, 6 * 60 * 60 * 1000).unref?.();
}
