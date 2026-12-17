// "Find my bugs" popup. Google Apps Script checks the login and holds the link.
// SCRIPT_URL comes from script.js
(() => {
  const dialog = document.getElementById("findDialog");
  const form = document.getElementById("findForm");
  const message = document.getElementById("findStatus");
  const submit = document.getElementById("findSubmit");

  document.getElementById("findBtn").addEventListener("click", () => dialog.showModal());
  document.getElementById("findCancel").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    form.reset();
    message.textContent = "";
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    submit.disabled = true;
    message.textContent = "Checking...";
    try {
      if (!SCRIPT_URL.startsWith("https://")) throw new Error("Setup not finished.");
      const response = await fetch(SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "login",
          user: document.getElementById("findUser").value,
          password: document.getElementById("findPass").value
        })
      });
      const result = await response.json();
      if (!result.ok) throw new Error(result.message);
      if (!result.link) throw new Error("The link is not set up yet.");
      if (dialog.open) window.location.assign(result.link);
    } catch (error) {
      message.textContent = error.message;
    }
    submit.disabled = false;
  });
})();
