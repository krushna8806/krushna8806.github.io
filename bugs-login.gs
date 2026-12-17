// Paste this into a NEW project at script.google.com. Do NOT upload it to GitHub.
const USERNAME = "bug";
const PASSWORD = "ethicAl";
const DRIVE_LINK = "https://drive.google.com/drive/folders/1oldNEdFWLbj-ptj4bBaTRc50K8qHO-Zc?usp=drive_link";

const MAX_TRIES = 5;          // wrong attempts per visitor
const MAX_TRIES_TOTAL = 50;   // wrong attempts from everyone together (stops brute force)
const LOCK_SECONDS = 30 * 60; // 30 minutes

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // handle one attempt at a time
  try {
    const data = JSON.parse(e.postData.contents);
    const cache = CacheService.getScriptCache();
    const now = Date.now();
    const key = "v_" + String(data.visitor).slice(0, 60);
    const me = JSON.parse(cache.get(key) || '{"count":0,"until":0}');
    let all = JSON.parse(cache.get("all") || '{"count":0,"until":0}');

    const until = Math.max(me.until, all.until);
    if (until > now) return reply({ ok: false, wait: Math.ceil((until - now) / 1000) });

    if (data.username === USERNAME && data.password === PASSWORD) {
      cache.remove(key);
      return reply({ ok: true, link: DRIVE_LINK });
    }

    // Count the wrong attempt
    if (now > all.reset || !all.reset) all = { count: 0, until: 0, reset: now + LOCK_SECONDS * 1000 };
    all.count++;
    if (all.count >= MAX_TRIES_TOTAL) all.until = now + LOCK_SECONDS * 1000;
    cache.put("all", JSON.stringify(all), LOCK_SECONDS);

    me.count++;
    if (me.count >= MAX_TRIES) me.until = now + LOCK_SECONDS * 1000;
    cache.put(key, JSON.stringify(me), me.until ? LOCK_SECONDS : 21600);

    return me.until ? reply({ ok: false, wait: LOCK_SECONDS })
                    : reply({ ok: false, left: MAX_TRIES - me.count });
  } finally {
    lock.releaseLock();
  }
}

function reply(object) {
  return ContentService.createTextOutput(JSON.stringify(object))
    .setMimeType(ContentService.MimeType.JSON);
}
