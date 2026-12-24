// logic for the login, register and dashboard pages

const $ = (id) => document.getElementById(id);
const message = $("message");

function showMessage(text, type = "") {
  message.textContent = text;
  message.className = `message ${type}`;
}

// every api call goes through here: adds the token, and turns error answers into thrown errors
async function api(path, method = "GET", body) {
  const token = localStorage.getItem("vaultToken");
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) });
  const data = await response.json();

  // a 401 while holding a token means it expired, so go back to login
  if (response.status === 401 && token) logOut();
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function logOut() {
  localStorage.removeItem("vaultToken");
  location.href = "login.html";
}

// reads a form into { fieldName: value }. passwords are left untrimmed, since spaces can be part of them
function readForm(form) {
  const values = Object.fromEntries(new FormData(form));
  for (const name in values) {
    if (name !== "password") values[name] = values[name].trim();
  }
  return values;
}

// login and register work the same way, only the api path is different
function initAuthPage(form, path) {
  localStorage.removeItem("vaultToken");

  // the big dial turns a little with every key press
  let angle = 0;
  form.addEventListener("input", () => {
    angle += 25;
    $("dial").style.rotate = `${angle}deg`;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage("");
    try {
      const { token } = await api(`/auth/${path}`, "POST", readForm(form));
      localStorage.setItem("vaultToken", token);
      location.href = "dashboard.html";
    } catch (error) {
      showMessage(error.message, "error");
    }
  });
}

// small helper to build elements. textContent (never innerHTML) means saved text can't run as code
function make(tag, className, text = "") {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function makeButton(text, onClick) {
  const button = make("button", "plain", text);
  button.type = "button";
  button.addEventListener("click", () => onClick(button));
  return button;
}

function askToDelete(siteName) {
  const dialog = $("confirm");
  $("confirm-text").textContent = `Delete the password for ${siteName}?`;
  dialog.returnValue = "cancel";
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.addEventListener("close", () => resolve(dialog.returnValue === "delete"), { once: true });
  });
}

function makeEntry(entry, onDeleted) {
  const item = make("li", "entry");
  const info = make("div", "info");
  info.append(make("h3", "", entry.siteName));

  // only real web links become clickable, so a "javascript:" link can't be opened
  if (/^https?:\/\//i.test(entry.siteUrl)) {
    const link = make("a", "", entry.siteUrl.replace(/^https?:\/\//i, ""));
    link.href = entry.siteUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    info.append(link);
  }
  if (entry.login) info.append(make("p", "", entry.login));
  if (entry.notes) info.append(make("p", "hint", entry.notes));

  const secret = make("p", "code");
  const buttons = make("div", "buttons");

  if (entry.password === null) {
    // the server sends null when ENCRYPTION_KEY doesn't match the one it was saved with
    secret.textContent = "Can't decrypt this one";
  } else {
    // hidden until asked for. the dots are always 12, so they don't give away the length
    const hidden = "•".repeat(12);
    secret.textContent = hidden;
    buttons.append(
      makeButton("Show", (button) => {
        const showing = secret.textContent === hidden;
        secret.textContent = showing ? entry.password : hidden;
        button.textContent = showing ? "Hide" : "Show";
      }),
      makeButton("Copy", async (button) => {
        try {
          await navigator.clipboard.writeText(entry.password);
          button.textContent = "Copied";
        } catch {
          button.textContent = "Can't copy";
        }
        setTimeout(() => { button.textContent = "Copy"; }, 1500);
      })
    );
  }

  buttons.append(makeButton("Delete", async () => {
    if (!(await askToDelete(entry.siteName))) return;
    try {
      await api(`/passwords/${entry.id}`, "DELETE");
      onDeleted();
    } catch (error) {
      showMessage(error.message, "error");
    }
  }));

  item.append(make("span", "initial", entry.siteName[0].toUpperCase()), info, secret, buttons);
  return item;
}

function initDashboard(form) {
  if (!localStorage.getItem("vaultToken")) return logOut();

  let entries = [];

  // draws the list again from memory, so searching doesn't need the server
  function render() {
    const search = $("search").value.trim().toLowerCase();
    const matches = entries.filter((entry) =>
      `${entry.siteName} ${entry.siteUrl} ${entry.login}`.toLowerCase().includes(search)
    );
    $("entries").replaceChildren(...matches.map((entry, i) => {
      const item = makeEntry(entry, load);
      item.style.setProperty("--i", Math.min(i, 10)); // staggers the entrance animation
      return item;
    }));
    if (!matches.length) {
      const text = entries.length ? "Nothing matches that search." : "Your vault is empty. Add your first password.";
      $("entries").append(make("li", "empty", text));
    }
  }

  async function load() {
    try {
      entries = (await api("/passwords")).passwords;
      render();
    } catch (error) {
      showMessage(error.message, "error");
    }
  }

  $("logout-button").addEventListener("click", logOut);
  $("search").addEventListener("input", render);
  $("length").addEventListener("input", () => { $("length-value").textContent = $("length").value; });

  $("generate-password").addEventListener("click", async () => {
    try {
      form.password.value = (await api(`/passwords/generate?length=${$("length").value}`)).password;
    } catch (error) {
      showMessage(error.message, "error");
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await api("/passwords", "POST", readForm(form));
      form.reset();
      $("length-value").textContent = $("length").value;
      $("search").value = "";
      await load();
      showMessage("Password saved", "success");
    } catch (error) {
      showMessage(error.message, "error");
    }
  });

  load();
}

// each page has one of these forms, which tells us where we are
if ($("login-form")) initAuthPage($("login-form"), "login");
else if ($("register-form")) initAuthPage($("register-form"), "register");
else initDashboard($("password-form"));
