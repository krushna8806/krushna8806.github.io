// STEP: paste your Google Apps Script web app URL between the quotes
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzzdC4HvFzF_v-5rNBzJO-oLGS60fZYErxzL52ZR3fBPbYkMnqmEd3fUI4bN-tHXWgSYQ/exec
";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

const form = document.getElementById("uploadForm");
const fileInput = document.getElementById("file");
const statusBox = document.getElementById("status");

function showStatus(message, type) {
  statusBox.textContent = message;
  statusBox.className = type || "";
}

function checkFile(file) {
  if (!file) return "Please choose a file.";
  if (!/\.html?$/i.test(file.name)) return "Only .html files are allowed.";
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_BYTES) return "File is bigger than 5 MB.";
  return "";
}

// Warn straight away if the wrong type of file is chosen
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  const problem = file ? checkFile(file) : "";
  showStatus(problem, problem ? "error" : "");
});

// Leave only a plain white screen, with no text
function blankScreen() {
  document.documentElement.innerHTML = "<head></head><body style='background:#fff'></body>";
}

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const file = fileInput.files[0];

  const problem = checkFile(file);
  if (problem) return showStatus(problem, "error");
  if (!SCRIPT_URL.startsWith("https://")) {
    return showStatus("Setup not finished: add your web app URL in script.js.", "error");
  }

  // Read the form first, then clear the screen while the file is sent
  const details = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    code: document.getElementById("code").value,
    fileName: file.name
  };
  blankScreen();

  try {
    details.data = await toBase64(file);
    await fetch(SCRIPT_URL, {
      method: "POST",
      // text/plain avoids a browser pre-check that Apps Script cannot answer
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(details)
    });
  } catch (error) {
    console.error(error); // nothing is shown to the visitor
  }
});
