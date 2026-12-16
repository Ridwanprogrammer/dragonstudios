document.documentElement.classList.add("js-ready");

const yearNode = document.querySelector("[data-year]");

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

const contactForm = document.querySelector("#contact form");
const formAlert = document.querySelector(".form-alert");

if (contactForm && formAlert) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = contactForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    formAlert.className = "form-alert";
    formAlert.textContent = "";

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Message could not be sent.");
      }

      formAlert.classList.add("is-success");
      formAlert.textContent =
        "Thanks for reaching out. We will get back to you soon.";
      contactForm.reset();
    } catch (error) {
      formAlert.classList.add("is-error");
      formAlert.textContent =
        "Something went wrong. Please try again or email us directly.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send Message";
    }
  });
}
