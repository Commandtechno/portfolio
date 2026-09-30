const prefetched = new Set<string>();

// speculation rules prefetch can be reused by a cross-site top-level navigation, unlike <link rel="prefetch">, whose
// cache is partitioned by the page that requested it. only the document is fetched, not its subresources
export function prefetch(url: string) {
  if (prefetched.has(url)) return;
  prefetched.add(url);

  if (HTMLScriptElement.supports?.("speculationrules")) {
    const script = document.createElement("script");
    script.type = "speculationrules";
    script.textContent = JSON.stringify({ prefetch: [{ urls: [url], eagerness: "immediate" }] });
    document.head.appendChild(script);
  } else {
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = url;
    document.head.appendChild(link);
  }
}
