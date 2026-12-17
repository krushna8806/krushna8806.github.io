// "My Discovered Bugs" login.
// Everything is checked in the browser, so anyone who reads this file
// can see the login and the Drive link.
(() => {
  const USERNAME = "bug";
  const PASSWORD = "ethicAl";
  const DRIVE_LINK = "https://drive.google.com/drive/folders/1j-oeHzD0G4mTmecJEO9IHpE7eVfWsSIT?usp=drive_link";
  const MAX_TRIES = 5;
  const WINDOW_MS = 5 * 60 * 1000;
  const LOCK_MS = 30 * 60 * 1000;

  const $ = id => document.getElementById(id);
  const dialog = $("bugsDialog"), form = $("bugsForm"), status = $("bugsStatus");
  const submit = $("bugsSubmit"), link = $("bugsLink");
  let timer;

  // Storage can be blocked in some browsers, so keep a copy in memory too
  const memory = {};
  const load = key => { try { return localStorage.getItem(key) || memory[key]; } catch { return memory[key]; } };
  const save = (key, value) => { memory[key] = String(value); try { localStorage.setItem(key, value); } catch {} };

  function show(message, ok) {
    status.textContent = message;
    status.className = ok ? "ok" : "";
  }

  // Disable the button and count down until the timeout ends
  function countdown() {
    clearTimeout(timer);
    const left = Math.ceil((Number(load("bugsLockedUntil")) - Date.now()) / 1000);
    if (left > 0) {
      submit.disabled = true;
      show(`Too many wrong attempts. Try again in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`);
      timer = setTimeout(countdown, 1000);
    } else {
      submit.disabled = false;
      if (status.textContent.startsWith("Too many")) show("");
    }
  }

  $("bugsBtn").addEventListener("click", () => { dialog.showModal(); countdown(); });
  $("bugsClose").addEventListener("click", () => dialog.close());

  // Forget the login when the box is closed
  dialog.addEventListener("close", () => {
    form.reset();
    form.hidden = false;
    link.hidden = true;
    link.removeAttribute("href");
    show("");
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (submit.disabled) return;
    const now = Date.now();
    if (Number(load("bugsLockedUntil")) > now) return countdown();

    if ($("bugsUser").value.trim() === USERNAME && $("bugsPass").value === PASSWORD) {
      link.href = DRIVE_LINK;
      link.hidden = false;
      form.hidden = true;
      return show("Login successful.", true);
    }

    let fails = [];
    try { fails = JSON.parse(load("bugsFails")) || []; } catch {}
    fails = fails.filter(time => now - time < WINDOW_MS).concat(now);
    $("bugsPass").value = "";

    if (fails.length >= MAX_TRIES) {
      save("bugsFails", "[]");
      save("bugsLockedUntil", now + LOCK_MS);
      countdown();
    } else {
      save("bugsFails", JSON.stringify(fails));
      show(`Wrong username or password. Attempts left: ${MAX_TRIES - fails.length}`);
    }
  });
})();
