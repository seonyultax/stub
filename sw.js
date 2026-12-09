// 앱 화면 파일만 캐시해 두고, 기록 · 사진 · 로그인 요청은 항상 네트워크로 보냅니다.
const CACHE = "stub-shell-v18";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "./index.html", "./manifest.webmanifest", "./icon.svg"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // 화면 파일: 네트워크 먼저, 끊기면 캐시
  e.respondWith(
    // 화면 파일(HTML)은 브라우저 저장본을 건너뛰고 늘 새로 받음 → 올린 즉시 새 버전
    fetch(e.request, e.request.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith(".html") ? { cache: "no-store" } : undefined).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match(new URL("index.html", self.registration.scope).href)))
  );
});
