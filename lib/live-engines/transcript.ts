import type { ChatMessage } from "@/lib/coach-types";

/**
 * API motorlarında döküm, sesten ayrı ve sırası garanti edilmeden gelir. Burada sıraya konur (saf; testler: tests/live.test.ts).
 */
type Entry = { id?: string; role: "user" | "assistant"; content: string };

export class Transcript {
  private entries: Entry[] = [];
  /** Kimliksiz akış (Gemini): sürmekte olan turun satırları */
  private user: Entry | null = null;
  private coach: Entry | null = null;

  constructor(seed: ChatMessage[]) {
    this.entries = seed.map((m) => ({ role: m.role, content: m.content }));
  }

  /** Kimlikli akış (OpenAI): satır sırası ilk görüldüğü andır, metin sonradan dolabilir. */
  byId(id: string, role: Entry["role"], patch?: { append?: string; text?: string }) {
    let e = this.entries.find((x) => x.id === id);
    if (!e) this.entries.push((e = { id, role, content: "" }));
    if (patch?.text !== undefined) e.content = patch.text;
    else if (patch?.append) e.content += patch.append;
  }

  addUser(text: string) {
    if (!this.user) {
      this.user = { role: "user", content: "" };
      // Döküm, koçun cevabı başladıktan sonra gelebilir: söz önce söylenmişti
      const at = this.coach ? this.entries.indexOf(this.coach) : -1;
      if (at >= 0) this.entries.splice(at, 0, this.user);
      else this.entries.push(this.user);
    }
    this.user.content += text;
  }

  addCoach(text: string) {
    if (!this.coach) this.entries.push((this.coach = { role: "assistant", content: "" }));
    this.coach.content += text;
  }

  endTurn() {
    this.user = this.coach = null;
  }

  /** Metni henüz gelmemiş öğrenci sözü var mı */
  get waiting() {
    return this.entries.some((e) => e.role === "user" && !e.content.trim());
  }

  get messages(): ChatMessage[] {
    return this.entries.map((e) => ({ role: e.role, content: e.content.replace(/\s+/g, " ").trim() }) as ChatMessage);
  }
}
