document.documentElement.classList.add("js-ready");

const siteLoader = document.querySelector(".site-loader");
const navbar = document.querySelector("body > nav");

if (navbar) {
  const updateNavbar = () => {
    navbar.classList.toggle("is-scrolled", window.scrollY > 0);
  };

  window.addEventListener("scroll", updateNavbar, { passive: true });
  window.addEventListener("resize", updateNavbar, { passive: true });
  updateNavbar();
}

let pageContentStarted = false;

const revealPageContent = () => {
  if (pageContentStarted) {
    return;
  }

  pageContentStarted = true;
  const revealSections = document.querySelectorAll("main > section, footer");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -40px 0px",
        threshold: 0,
      },
    );

    revealSections.forEach((section) => {
      section.classList.add("scroll-reveal");
      revealObserver.observe(section);
    });
  } else {
    revealSections.forEach((section) => {
      section.classList.add("is-visible");
    });
  }
};

const canvas = document.createElement("canvas");
const context = canvas.getContext("2d");
const connectionDistance = 210;
const particleSpeed = 12.8;

if (context) {
  canvas.className = "background-network";
  canvas.setAttribute("aria-hidden", "true");
  if (siteLoader) {
    siteLoader.prepend(canvas);
  } else {
    document.body.prepend(canvas);
  }

  let width = 0;
  let height = 0;
  let particles = [];
  let previousFrame = 0;
  let frameId;

  const draw = (timestamp) => {
    frameId = undefined;
    const elapsed = Math.min((timestamp - previousFrame) / 1000, 0.05);
    previousFrame = timestamp;
    context.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i += 1) {
      const particle = particles[i];
      particle.x += particle.vx * elapsed;
      particle.y += particle.vy * elapsed;

      if (particle.x < -12) particle.x = width + 12;
      if (particle.x > width + 12) particle.x = -12;
      if (particle.y < -12) particle.y = height + 12;
      if (particle.y > height + 12) particle.y = -12;

      for (let j = i + 1; j < particles.length; j += 1) {
        const other = particles[j];
        const distance = Math.hypot(
          particle.x - other.x,
          particle.y - other.y,
        );

        if (distance < connectionDistance) {
          const opacity = (1 - distance / connectionDistance) * 0.15;
          context.strokeStyle = `rgba(37, 99, 235, ${opacity})`;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(other.x, other.y);
          context.stroke();
        }
      }

      context.fillStyle = "rgba(45, 130, 255, 0.48)";
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }

    frameId = requestAnimationFrame(draw);
  };

  const scheduleDraw = () => {
    if (frameId !== undefined) {
      cancelAnimationFrame(frameId);
    }
    frameId = requestAnimationFrame(draw);
  };

  const resize = () => {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const count = Math.min(
      160,
      Math.max(40, Math.round((width * height) / 11000)),
    );
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * particleSpeed,
      vy: (Math.random() - 0.5) * particleSpeed,
      radius: 0.7 + Math.random() * 1.1,
    }));
    scheduleDraw();
  };

  resize();
  window.addEventListener("resize", resize, { passive: true });
}

if (siteLoader) {
  let loaderFinished = false;
  const finishLoader = () => {
    if (loaderFinished) {
      return;
    }

    loaderFinished = true;
    if (context && siteLoader.contains(canvas)) {
      document.body.prepend(canvas);
    }
    siteLoader.remove();
    revealPageContent();
  };

  siteLoader.addEventListener("animationend", (event) => {
    if (event.target === siteLoader && event.animationName === "loader-exit") {
      finishLoader();
    }
  });
  window.setTimeout(finishLoader, 4000);
} else {
  revealPageContent();
}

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
