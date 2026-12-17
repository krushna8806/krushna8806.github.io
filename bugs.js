// Private bug section. All checks happen in Google Apps Script, not here.
// SCRIPT_URL comes from script.js
(() => {
  const loginForm = document.getElementById("loginForm");
  const view = document.getElementById("bugView");
  const message = document.getElementById("bugStatus");
  let token = "";
  let types = [];
  let page = 0; // changes on every screen, so late downloads are ignored
  let urls = [];

  async function ask(body) {
    if (!SCRIPT_URL.startsWith("https://")) throw new Error("Setup not finished.");
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body)
    });
    const result = await response.json();
    if (result.expired) logout();
    if (!result.ok) throw new Error(result.message);
    return result;
  }

  // textContent is used everywhere, so names and text are never run as HTML
  function add(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text || "";
    if (className) element.className = className;
    view.appendChild(element);
    return element;
  }

  function button(text, className, action) {
    const element = add("button", text, className);
    element.type = "button";
    element.addEventListener("click", action);
  }

  function clear() {
    page++;
    urls.forEach(url => URL.revokeObjectURL(url));
    urls = [];
    view.textContent = "";
    message.textContent = "";
  }

  function logout() {
    clear();
    token = "";
    types = [];
    loginForm.hidden = false;
  }

  function showTypes() {
    clear();
    button("Log out", "back", logout);
    add("h3", "Choose a bug type");
    types.forEach(type => button(`${type.name} (${type.sites.length})`, "item", () => showSites(type)));
  }

  function showSites(type) {
    clear();
    button("Back", "back", showTypes);
    add("h3", type.name);
    if (!type.sites.length) add("p", "Coming soon");
    type.sites.forEach(site => button(site.name, "item", () => showPoc(type, site)));
  }

  async function showPoc(type, site) {
    clear();
    const current = page;
    button("Back", "back", () => showSites(type));
    add("h3", site.name);
    const loading = add("p", "Loading...");
    try {
      const info = await ask({ action: "site", token: token, site: site.id });
      if (current !== page) return;
      loading.remove();
      add("h3", "Description");
      add("p", info.description, "text");
      add("h3", "Remediation");
      add("p", info.remediation, "text");
      add("h3", "Proof of Concept");
      if (!info.media.length) add("p", "Coming soon");

      for (const item of info.media) {
        add("p", item.name);
        const slot = add("p", "Loading...");
        try {
          const file = await ask({ action: "file", token: token, site: site.id, file: item.id });
          const blob = await (await fetch(`data:${file.mime};base64,${file.data}`)).blob();
          if (current !== page) return;
          const url = URL.createObjectURL(blob);
          urls.push(url);
          const media = document.createElement(file.mime.startsWith("video/") ? "video" : "img");
          media.src = url;
          media.controls = true;
          media.alt = item.name;
          slot.replaceWith(media);
        } catch (error) {
          if (current !== page) return;
          slot.textContent = error.message;
        }
      }
    } catch (error) {
      if (current !== page) return;
      message.textContent = error.message;
    }
  }

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const submit = document.getElementById("loginBtn");
    submit.disabled = true;
    message.textContent = "Checking...";
    try {
      const result = await ask({
        action: "login",
        user: document.getElementById("bugUser").value,
        password: document.getElementById("bugPass").value
      });
      token = result.token;
      types = (await ask({ action: "list", token: token })).types;
      loginForm.reset();
      loginForm.hidden = true;
      showTypes();
    } catch (error) {
      message.textContent = error.message;
    }
    submit.disabled = false;
  });
})();
