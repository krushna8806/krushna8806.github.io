// "My Discovered Bugs" login.
// The username, password and Drive link are NOT in this file on purpose.
// They live in Google Apps Script (bugs-login.gs), where visitors cannot read them.
(() => {
  // STEP: paste the web app URL of your bugs-login script between the quotes
  const LOGIN_URL = "https://script.google.com/macros/s/AKfycbzzdC4HvFzF_v-5rNBzJO-oLGS60fZYErxzL52ZR3fBPbYkMnqmEd3fUI4bN-tHXWgSYQ/exec";

  const $ = id => document.getElementById(id);
  const dialog = $("bugsDialog"), form = $("bugsForm"), status = $("bugsStatus");
  const submit = $("bugsSubmit"), link = $("bugsLink");
  let timer, busy = false;

  // Storage can be blocked in some browsers, so never let it break the page
  const load = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

  const visitor = load("bugsVisitor") || Date.now().toString(36) + Math.random().toString(36).slice(2);
  save("bugsVisitor", visitor);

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
      submit.disabled = busy;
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

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || submit.disabled) return;
    if (!LOGIN_URL.startsWith("https://")) return show("Setup not finished: add the login URL in bugs.js.");

    busy = submit.disabled = true;
    show("Checking...", true);
    try {
      const response = await fetch(LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ username: $("bugsUser").value.trim(), password: $("bugsPass").value, visitor })
      });
      const result = await response.json();
      busy = submit.disabled = false;

      if (result.ok) {
        link.href = result.link;
        link.hidden = false;
        form.hidden = true;
        show("Login successful.", true);
      } else if (result.wait) {
        save("bugsLockedUntil", Date.now() + result.wait * 1000);
        countdown();
      } else {
        $("bugsPass").value = "";
        show(`Wrong username or password. Attempts left: ${result.left}`);
      }
    } catch {
      busy = submit.disabled = false;
      show("Could not reach the login server. Please try again.");
    }
  });
})();
