import { aiProviderSetting, needsSetup, openAISettings } from "./settings";

import { apiState, switchToApi } from "@/lib/setup-api";
export { forgetKey, setAnthropicKey, setLive, setOpenAI } from "@/lib/setup-api";

/** lib/setup.ts'in telefondaki karşılığı: model indirme yok, yalnızca API ayarları. */
export type ModelChoiceId = never;

export async function getSetupState() {
  return {
    needsSetup: needsSetup(),
    active: aiProviderSetting() === "openai" ? openAISettings().preset : aiProviderSetting(),
    ...apiState(),
    modelFile: null,
    ownModel: null,
    // Telefonun kendi konuşma tanıması kullanılır
    stt: null,
    localModels: false,
    hardware: { gpu: null, vramGB: 0, ramGB: 0, recommended: "" },
    choices: [],
    download: { status: "idle", downloadedBytes: 0, totalBytes: 0 },
  };
}

const unavailable = () => {
  throw new Error("Not available on mobile");
};
export const startModelDownload = unavailable;
export const cancelModelDownload = unavailable;
export const setLocalModelFile = unavailable;
export const downloadSTT = unavailable;
export const switchModel = (id: string) => switchToApi(id);
