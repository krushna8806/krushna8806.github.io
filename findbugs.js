// "Find my bugs" popup. Everything is checked in the browser, so anyone who
// reads this file can see the login and the link.
(() => {
  const USER = "bug";
  const PASSWORD = "ethicAl";
  const LINK = "https://drive.google.com/drive/folders/1j-oeHzD0G4mTmecJEO9IHpE7eVfWsSIT?usp=drive_link";
  const MAX_FAILS = 5;
  const WINDOW_MS = 5 * 60 * 1000;
  const COOLDOWN_MS = 30 * 60 * 1000;

  const dialog = document.getElementById("findDialog");
  const form = document.getElementById("findForm");
  const message = document.getElementById("findStatus");

  // Kept in localStorage so that reloading the page does not reset the limit.
  // The copy in memory covers browsers that block storage.
  let memory = { fails: [], until: 0 };
  function load() {
    try { return JSON.parse(localStorage.getItem("findLimit")) || memory; } catch { return memory; }
  }
  function save(limit) {
    memory = limit;
    try { localStorage.setItem("findLimit", JSON.stringify(limit)); } catch {}
  }

  const blocked = ms => `Too many attempts. Try again in ${Math.ceil(ms / 60000)} minutes.`;

  document.getElementById("findBtn").addEventListener("click", () => dialog.showModal());
  document.getElementById("findCancel").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    form.reset();
    message.textContent = "";
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const now = Date.now();
    const limit = load();
    if (now < limit.until) {
      message.textContent = blocked(limit.until - now);
      return;
    }

    if (document.getElementById("findUser").value === USER &&
        document.getElementById("findPass").value === PASSWORD) {
      window.location.assign(LINK);
      return;
    }

    const fails = limit.fails.filter(time => now - time < WINDOW_MS).concat(now);
    if (fails.length >= MAX_FAILS) {
      save({ fails: [], until: now + COOLDOWN_MS });
      message.textContent = blocked(COOLDOWN_MS);
    } else {
      save({ fails: fails, until: 0 });
      message.textContent = "Wrong user name or password.";
    }
  });
})();
