/* Push-Nachrichten für FAS Crew (wird vom Service Worker per importScripts geladen). */
self.addEventListener("push", (event) => {
  let msg = { title: "FAS Crew", body: "", url: "#/einkauf", tag: "fas-einkauf" };
  try {
    if (event.data) msg = { ...msg, ...event.data.json() };
  } catch {
    if (event.data) msg.body = event.data.text();
  }
  const scope = self.registration.scope;
  event.waitUntil(
    self.registration.showNotification(msg.title, {
      body: msg.body,
      tag: msg.tag,
      renotify: true,
      icon: new URL("icons/icon-192.png", scope).href,
      badge: new URL("icons/icon-192.png", scope).href,
      data: { url: new URL(msg.url || "", scope).href },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || self.registration.scope;
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const c of all) {
        if (c.url.startsWith(self.registration.scope) && "focus" in c) {
          await c.focus();
          if ("navigate" in c) await c.navigate(url).catch(() => {});
          return;
        }
      }
      await self.clients.openWindow(url);
    })(),
  );
});
