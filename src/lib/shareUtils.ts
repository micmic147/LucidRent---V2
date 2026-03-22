const APP_URL = typeof window !== "undefined" ? window.location.origin : "https://historai.site";

export async function shareApp(): Promise<"shared" | "copied" | "failed"> {
  const shareData = {
    title: "LucidRent — ניהול חיפוש דירה חכם",
    text: "הצטרף/י אליי ב-LucidRent — כלי חכם לחיפוש דירה, השוואה, מעקב אחרי ביקורים ודגלים אדומים.",
    url: APP_URL,
  };

  // Try Web Share API first (mostly mobile)
  if (navigator.share && navigator.canShare?.(shareData)) {
    try {
      await navigator.share(shareData);
      return "shared";
    } catch (e: any) {
      if (e?.name === "AbortError") return "failed";
      // Fall through to clipboard
    }
  }

  // Fallback: copy link to clipboard
  try {
    await navigator.clipboard.writeText(APP_URL);
    return "copied";
  } catch {
    // Last resort: textarea hack
    try {
      const ta = document.createElement("textarea");
      ta.value = APP_URL;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      return "copied";
    } catch {
      return "failed";
    }
  }
}
