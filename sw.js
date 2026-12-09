/* 도장판 앱(서비스 워커)
   - 화면(index.html)은 항상 인터넷에서 최신을 먼저 받아요. 수정하면 앱에도 바로 반영돼요.
   - 인터넷이 끊겼을 때만 마지막으로 받은 화면을 보여 줘요.
   - Firebase(도장 기록·로그인)와 글꼴 같은 다른 사이트 요청은 건드리지 않아요. */
const CACHE = "dojang-v1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;   // 다른 사이트는 그대로
  if (req.mode === "navigate" || url.pathname.endsWith("/index.html") || url.pathname.endsWith("/dojang/")) {
    e.respondWith(
      fetch(req, { cache: "no-store" })
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); return res; })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
