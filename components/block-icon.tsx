import { BookOpen, ClipboardCheck, Headphones, Layers, MessagesSquare, PenLine, type LucideIcon } from "lucide-react";

/** Blok ikonları: alt menüyle aynı çizgi ikon ailesi (lucide). */
const ICONS: Record<string, LucideIcon> = {
  vocab: Layers,
  lesson: BookOpen,
  listening: Headphones,
  speaking: MessagesSquare,
  writing: PenLine,
  test: ClipboardCheck,
};

export function BlockIcon({ block, className }: { block: string; className?: string }) {
  const Icon = ICONS[block] ?? BookOpen;
  return <Icon aria-hidden className={className} strokeWidth={2} />;
}
