/* script.js - the MUSCLES of the portfolio.
   Style of this file: the CODE comes first, and its
   EXPLANATION comes right AFTER it. */


// ===== 1. DARK MODE BUTTON =====

const root = document.documentElement;
const themeButton = document.getElementById("theme-toggle");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  themeButton.textContent = theme === "dark" ? "☀️" : "🌙";
  themeButton.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
  );
}

applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

themeButton.addEventListener("click", function () {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem("theme", next);
  } catch (error) {
    // storage blocked: the theme still works until the page is closed
  }
});

/*
  EXPLANATION
  document.documentElement  is the html tag. CSS reads data-theme on it.
  applyTheme(theme)         one function that does 3 jobs: set the attribute,
                            change the icon (sun or moon), and change the
                            aria-label for screen readers.
  The tiny script in the head already set data-theme before the page was
  drawn. Here we only read it and make the button match.
  theme === "dark" ? "☀️" : "🌙"  is a short if/else (condition ? yes : no).
  try { ... } catch { ... }  keeps the page working even if the browser
                            blocks localStorage.
*/


// ===== 2. MOBILE MENU =====

const menuButton = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

function setMenu(open) {
  navMenu.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuButton.textContent = open ? "✕" : "☰";
}

menuButton.addEventListener("click", function () {
  setMenu(!navMenu.classList.contains("open"));
});

navMenu.addEventListener("click", function (event) {
  if (event.target.tagName === "A") {
    setMenu(false);
  }
});

/*
  EXPLANATION
  classList.toggle("open", open)  adds the class open if open is true, and
                                  removes it if open is false. CSS shows or
                                  hides the menu from that class.
  aria-expanded                   tells screen readers if the menu is open.
  !navMenu.classList.contains("open")  the ! means NOT: if the menu is not
                                  open, open it. If it is open, close it.
  The last listener closes the menu after you tap a link. event.target is
  the exact thing that was clicked.
*/


// ===== 3. AUTOMATIC YEAR IN THE FOOTER =====

document.getElementById("year").textContent = new Date().getFullYear();

/*
  EXPLANATION
  new Date() is the date now. getFullYear() gives only the year, like 2026.
  textContent puts that number inside the span with id="year".
*/


// ===== 4. TYPING EFFECT IN THE HERO =====

const roles = ["Aspiring QA Engineer", "Selenium & Playwright Tester", "Bug Hunter"];
const typedElement = document.getElementById("typed");
let roleIndex = 0;
let charIndex = 0;
let deleting = false;

function typeLoop() {
  const word = roles[roleIndex];
  charIndex += deleting ? -1 : 1;
  typedElement.textContent = word.slice(0, charIndex);

  let delay = deleting ? 40 : 90;

  if (!deleting && charIndex === word.length) {
    deleting = true;
    delay = 1500;
  } else if (deleting && charIndex === 0) {
    deleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    delay = 400;
  }

  setTimeout(typeLoop, delay);
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  typedElement.textContent = roles[0];
} else {
  typeLoop();
}

/*
  EXPLANATION
  roles                 a list (array) of texts. roles[0] is the first one.
  let                   a box whose value can change (const cannot change).
  word.slice(0, charIndex)  the first charIndex letters of the word.
  Each run adds one letter (typing) or removes one letter (deleting).
  When the word is complete, wait 1.5 seconds, then delete it.
  When it is empty, go to the next role.
  (roleIndex + 1) % roles.length  the % sign gives the remainder, so after the
                        last role the number goes back to 0. A loop.
  setTimeout(typeLoop, delay)  runs the same function again after delay
                        milliseconds. A function that calls itself later.
  If the visitor chose "reduce motion" on their computer, we show the first
  role without moving.
*/


// ===== 5. HIGHLIGHT THE MENU LINK OF THE CURRENT SECTION =====

const sections = document.querySelectorAll("main section[id]");
const menuLinks = document.querySelectorAll(".nav-links a");

const observer = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        menuLinks.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);

sections.forEach(function (section) {
  observer.observe(section);
});

/*
  EXPLANATION
  IntersectionObserver  watches elements and tells us when they enter the
                        screen. It is better than listening to every scroll.
  rootMargin            makes a thin "reading line" in the middle of the
                        screen. The section on that line becomes active.
  forEach               runs a function once for every item in a list.
  link.getAttribute("href") === "#" + entry.target.id
                        asks: does this link point to the visible section?
  toggle("active", true or false) adds or removes the class active.
*/


// ===== 6. LATEST REPOSITORIES FROM GITHUB =====

const repoBox = document.getElementById("github-repos");

function showRepoMessage(text) {
  repoBox.textContent = "";
  const message = document.createElement("p");
  message.className = "repo-status";
  message.textContent = text;
  repoBox.appendChild(message);
}

function makeRepoCard(repo) {
  const card = document.createElement("article");
  card.className = "card";

  const title = document.createElement("h4");
  const link = document.createElement("a");
  link.href = repo.html_url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = repo.name;
  title.appendChild(link);

  const description = document.createElement("p");
  description.textContent = repo.description || "No description yet.";

  const meta = document.createElement("p");
  meta.className = "repo-meta";
  meta.textContent =
    (repo.language || "Mixed") + " · Updated " + new Date(repo.pushed_at).toLocaleDateString();

  card.append(title, description, meta);
  return card;
}

async function loadRepos() {
  try {
    const response = await fetch(
      "https://api.github.com/users/surakshya620/repos?sort=updated&per_page=6"
    );
    if (!response.ok) {
      throw new Error("GitHub answered with status " + response.status);
    }

    const repos = await response.json();
    const shown = Array.from(document.querySelectorAll("#projects .card-link")).map(function (link) {
      return link.href.toLowerCase();
    });

    const own = repos.filter(function (repo) {
      return !repo.fork && !shown.includes(repo.html_url.toLowerCase());
    });

    if (own.length === 0) {
      showRepoMessage("Every repository is already shown above. New ones will appear here.");
      return;
    }

    repoBox.textContent = "";
    own.forEach(function (repo) {
      repoBox.appendChild(makeRepoCard(repo));
    });
  } catch (error) {
    showRepoMessage("Could not load repositories right now. Please open my GitHub profile.");
    console.error(error);
  }
}

loadRepos();

/*
  EXPLANATION
  fetch(url)        asks another website (the GitHub API) for data. It takes
                    time, so we use async and await: "wait here until the
                    answer comes, but do not freeze the page".
  response.ok       is true when GitHub answers with success (status 200).
  response.json()   turns the answer text into JavaScript objects.
  filter(...)       keeps only the items where the function gives true. Here
                    we keep only your own repos (not forks) that do not
                    already have a card in the Projects section.
  shown             the list of GitHub links already on the page.
                    Array.from turns the found links into a real list, map
                    takes the address of each one, and includes(...) asks
                    "is this address in the list?".
  makeRepoCard      builds one card with createElement and textContent. We do
                    NOT use innerHTML, because text from outside could contain
                    bad code. textContent is always safe.
  try / catch       if the internet or GitHub fails, we show a friendly
                    message and write the real error in the Console (F12).
  QA IDEA           test this feature three ways: normal data, an empty list,
                    and a failed request (Cypress can mock all three).
*/


// ===== 7. CONTACT FORM WITH VALIDATION =====

const contactForm = document.getElementById("contact-form");
const nameInput = document.getElementById("contact-name");
const emailInput = document.getElementById("contact-email");
const messageInput = document.getElementById("contact-message");
const formStatus = document.getElementById("form-status");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setError(input, message) {
  const field = input.closest(".field");
  field.classList.toggle("invalid", message !== "");
  field.querySelector(".error-text").textContent = message;
}

function validateName() {
  if (nameInput.value.trim().length < 2) {
    setError(nameInput, "Please enter your name (at least 2 letters).");
    return false;
  }
  setError(nameInput, "");
  return true;
}

function validateEmail() {
  if (!emailPattern.test(emailInput.value.trim())) {
    setError(emailInput, "Please enter a valid email, like you@example.com.");
    return false;
  }
  setError(emailInput, "");
  return true;
}

function validateMessage() {
  if (messageInput.value.trim().length < 10) {
    setError(messageInput, "Your message must be at least 10 characters.");
    return false;
  }
  setError(messageInput, "");
  return true;
}

function showStatus(text, type) {
  formStatus.textContent = text;
  formStatus.className = "form-status " + type;
}

nameInput.addEventListener("input", validateName);
emailInput.addEventListener("input", validateEmail);
messageInput.addEventListener("input", validateMessage);

contactForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const okName = validateName();
  const okEmail = validateEmail();
  const okMessage = validateMessage();

  if (!(okName && okEmail && okMessage)) {
    showStatus("Please fix the fields marked in red.", "error");
    const firstBad = contactForm.querySelector(".invalid input, .invalid textarea");
    if (firstBad) {
      firstBad.focus();
    }
    return;
  }

  const subject = encodeURIComponent("Portfolio message from " + nameInput.value.trim());
  const body = encodeURIComponent(
    messageInput.value.trim() + "\n\nFrom: " + nameInput.value.trim() + " (" + emailInput.value.trim() + ")"
  );
  window.location.href = "mailto:chaulagainsurakshya65@gmail.com?subject=" + subject + "&body=" + body;

  showStatus("Thank you! Your email app is opening with the message ready. Press send there.", "success");
  contactForm.reset();
});

/*
  EXPLANATION
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/   the email pattern:
        ^ start | [^\s@]+ one or more characters that are not a space or @
        @ the at sign | \. a real dot | $ end.
        So abc@mail.com is valid, and abc@mail or abc.com is not.
  input.closest(".field")   goes UP from the input to the nearest parent
                            with class field (the box around label + input).
  setError                  turns the red border on or off and writes the
                            message under the box.
  validateName/Email/Message  each returns true (good) or false (bad). The
                            "input" listeners check while the visitor types.
  submit                    we run all three checks (not stop at the first
                            wrong one), so every error shows together.
  &&                        means AND: all three must be true.
  encodeURIComponent        makes text safe inside a link (spaces, symbols).
  mailto:                   opens the visitor's email app with your address,
                            the subject and the message ready.
  A page on its own cannot send email. To receive messages straight to your
  inbox without the email app, connect the form to a free service such as
  Formspree later.

  TEST CASES for your QA notes:
    name empty, name "A", name "Su"
    email "abc", "abc@mail", "abc@mail.com"
    message of 9 characters and of 10 characters (boundary test)
    all fields valid, and all fields empty
*/


// ===== 8. PROFILE PHOTO FALLBACK =====

const avatarBox = document.getElementById("avatar");
const avatarPhoto = avatarBox.querySelector("img");

avatarPhoto.addEventListener("error", function () {
  avatarPhoto.remove();
  avatarBox.textContent = "SC";
});

/*
  EXPLANATION
  The "error" event happens when the picture cannot load (wrong name, wrong
  folder, no internet). Then we remove the broken img and write the letters
  SC, so the visitor never sees a broken-picture icon.
  QA IDEA: rename me.jpg to test this fallback, then rename it back.
*/