// Mạng trước: có mạng là lấy bản mới nhất (không kẹt bản cũ); mạng yếu quá 4 giây hoặc mất mạng thì mở bản đã lưu.
// Chỉ đụng GET cùng nguồn (trang, icon). Lệnh gửi máy chủ (POST tới Apps Script) đi thẳng, không qua đây.
const KHO = 'app-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(new Promise((resolve) => {
    let xong = false;
    const tra = (res) => { if (!xong && res) { xong = true; resolve(res); } };
    const tuKho = () => caches.match(r, { ignoreSearch: true });
    const hen = setTimeout(() => tuKho().then(tra), 4000);
    fetch(r).then((res) => {
      clearTimeout(hen);
      if (res.ok) { const ban = res.clone(); caches.open(KHO).then((k) => k.put(r, ban)); }
      tra(res);
    }).catch(() => {
      clearTimeout(hen);
      tuKho().then((c) => tra(c || Response.error()));
    });
  }));
});
