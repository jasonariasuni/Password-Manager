const apiBase = "/api";

function setToken(token) {
  localStorage.setItem("vaultToken", token);
}

function getToken() {
  return localStorage.getItem("vaultToken");
}

function clearToken() {
  localStorage.removeItem("vaultToken");
}

function showMessage(element, text, type = "error") {
  if (!element) return;
  element.textContent = text;
  element.classList.remove("error", "success");
  if (type) {
    element.classList.add(type);
  }
}

function redirectTo(path) {
  window.location.href = path;
}

async function authRequest(path, body) {
  const response = await fetch(`${apiBase}/auth/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  return response.json().then((data) => {
    if (!response.ok) throw new Error(data.message || "Authentication failed");
    return data;
  });
}

async function secureRequest(path, options = {}) {
  const token = getToken();
  const headers = options.headers || {};
  headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${apiBase}${path}`, { ...options, headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function initLoginPage() {
  const form = document.getElementById("login-form");
  const message = document.getElementById("message");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage(message, "", "");

    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      const data = await authRequest("login", { email, password });
      setToken(data.token);
      redirectTo("dashboard.html");
    } catch (error) {
      showMessage(message, error.message, "error");
    }
  });
}

function initRegisterPage() {
  const form = document.getElementById("register-form");
  const message = document.getElementById("message");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage(message, "", "");

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      if (password.length < 8) {
        throw new Error("Password must be at least 8 characters");
      }
      const data = await authRequest("register", { name, email, password });
      setToken(data.token);
      redirectTo("dashboard.html");
    } catch (error) {
      showMessage(message, error.message, "error");
    }
  });
}

async function getPasswords() {
  const data = await secureRequest("/passwords", { method: "GET" });
  return data.passwords || [];
}

function createPasswordRow(entry) {
  const row = document.createElement("tr");

  const siteCell = document.createElement("td");
  siteCell.innerHTML = `<strong>${entry.siteName}</strong><br /><a href="${entry.siteUrl || "#"}" target="_blank" rel="noopener noreferrer">${entry.siteUrl || "—"}</a>`;

  const loginCell = document.createElement("td");
  loginCell.textContent = entry.login || "—";

  const passwordCell = document.createElement("td");
  passwordCell.textContent = entry.password;

  const notesCell = document.createElement("td");
  notesCell.textContent = entry.notes || "—";

  const actionsCell = document.createElement("td");
  actionsCell.className = "action-cell";

  const copyButton = document.createElement("button");
  copyButton.type = "button";
  copyButton.textContent = "Copy";
  copyButton.className = "button button-secondary";
  copyButton.dataset.password = entry.password;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(entry.password);
      alert("Password copied to clipboard");
    } catch (err) {
      console.error(err);
      alert("Copy failed");
    }
  });

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";
  deleteButton.className = "button button-secondary";
  deleteButton.addEventListener("click", async () => {
    if (!confirm(`Delete password for ${entry.siteName}?`)) return;
    try {
      await secureRequest(`/passwords/${entry.id}`, { method: "DELETE" });
      loadPasswords();
    } catch (error) {
      alert(error.message);
    }
  });

  actionsCell.append(copyButton, deleteButton);
  row.append(siteCell, loginCell, passwordCell, notesCell, actionsCell);
  return row;
}

async function loadPasswords() {
  const body = document.getElementById("passwords-body");
  const message = document.getElementById("message");

  if (!body) return;
  body.innerHTML = "";
  showMessage(message, "Loading passwords...", "success");
  try {
    const entries = await getPasswords();
    if (entries.length === 0) {
      const emptyRow = document.createElement("tr");
      emptyRow.innerHTML = `<td colspan="5" class="empty-row">No passwords saved yet.</td>`;
      body.appendChild(emptyRow);
      showMessage(message, "Ready", "success");
      return;
    }
    entries.forEach((entry) => body.appendChild(createPasswordRow(entry)));
    showMessage(message, "Ready", "success");
  } catch (error) {
    showMessage(message, error.message, "error");
  }
}

async function initDashboardPage() {
  const token = getToken();
  if (!token) {
    redirectTo("login.html");
    return;
  }

  const form = document.getElementById("password-form");
  const message = document.getElementById("message");
  const logoutButton = document.getElementById("logout-button");
  const generateButton = document.getElementById("generate-password");
  const passwordInput = document.getElementById("password");

  logoutButton.addEventListener("click", () => {
    clearToken();
    redirectTo("login.html");
  });

  generateButton.addEventListener("click", async () => {
    try {
      const data = await secureRequest("/passwords/generate?length=16", { method: "GET" });
      passwordInput.value = data.password;
    } catch (error) {
      showMessage(message, error.message, "error");
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage(message, "", "");

    const siteName = form.siteName.value.trim();
    const siteUrl = form.siteUrl.value.trim();
    const login = form.login.value.trim();
    const password = form.password.value;
    const notes = form.notes.value.trim();

    try {
      await secureRequest("/passwords", {
        method: "POST",
        body: JSON.stringify({ siteName, siteUrl, login, password, notes }),
      });
      form.reset();
      loadPasswords();
      showMessage(message, "Password saved successfully", "success");
    } catch (error) {
      showMessage(message, error.message, "error");
    }
  });

  loadPasswords();
}

function initialize() {
  if (document.getElementById("login-form")) {
    initLoginPage();
  } else if (document.getElementById("register-form")) {
    initRegisterPage();
  } else if (document.getElementById("password-form")) {
    initDashboardPage();
  }
}

document.addEventListener("DOMContentLoaded", initialize);
