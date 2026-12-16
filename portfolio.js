// Contact form: opens Gmail with the message filled in
document.getElementById("contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const subject = encodeURIComponent(document.getElementById("subject").value);
  const body = encodeURIComponent(document.getElementById("message").value);
  window.open("https://mail.google.com/mail/?view=cm&fs=1&to=krushnachavan8806@gmail.com"
    + "&su=" + subject + "&body=" + body, "_blank", "noopener");
});

// If resume.pdf is not uploaded yet, say so instead of giving an error page
const resumeButton = document.getElementById("resumeBtn");
fetch("resume.pdf", { method: "HEAD" })
  .then(response => {
    if (response.status === 404) {
      resumeButton.textContent = "Resume coming soon";
      resumeButton.removeAttribute("href");
    }
  })
  .catch(() => {});
