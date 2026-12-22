"use client";

/**
 * Sayfa çizilmeden önce çalışması gereken küçük betik (Next.js belgesi: "Preventing flash before hydration").
 * İstemcide yeniden çizilince çalışmasın diye tür değiştirilir.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
