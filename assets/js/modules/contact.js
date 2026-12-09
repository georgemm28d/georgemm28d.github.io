import { qs, qsa } from "./utils.js";
import { SITE } from "../data/site.js";
import { showToast } from "./ui.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const copyWithFallback = async (text) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();

  if (!copied) throw new Error("No se pudo copiar");
};

export function initContact() {
  const copyButton = qs("[data-copy-email]");
  const copyStatus = qs("[data-copy-status]");
  const form = qs("[data-contact-form]");

  if (copyButton) {
    const label = qs("[data-copy-label]", copyButton);
    if (label) label.textContent = SITE.email;
    copyButton.dataset.email = SITE.email;

    const email = SITE.email;
    const action = qs(".copy__action", copyButton);
    let resetTimer = 0;

    copyButton.addEventListener("click", async () => {
      try {
        await copyWithFallback(email);
        copyButton.classList.add("is-copied");
        if (action) action.textContent = "Copiado ✓";
        if (copyStatus) copyStatus.textContent = `Correo copiado: ${email}`;
        showToast("Correo copiado al portapapeles");

        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          copyButton.classList.remove("is-copied");
          if (action) action.textContent = "Copiar";
        }, 2400);
      } catch {
        if (copyStatus) copyStatus.textContent = `No se pudo copiar. El correo es ${email}`;
        showToast(`Copia manual: ${email}`, 4200);
      }
    });
  }

  if (!form) return;

  const fields = {
    name: qs('[name="name"]', form),
    email: qs('[name="email"]', form),
    message: qs('[name="message"]', form),
  };

  const messages = {
    name: "Escribe tu nombre (mínimo 2 caracteres).",
    email: "Escribe un correo válido.",
    message: "Cuéntame un poco más (mínimo 10 caracteres).",
  };

  const setError = (key, message) => {
    const field = fields[key];
    const error = qs(`[data-error-for="${key}"]`, form);
    const wrapper = field?.closest(".field");

    if (field) {
      field.setAttribute("aria-invalid", message ? "true" : "false");
      if (message) {
        if (!field.getAttribute("aria-describedby")) {
          const errorId = `error-${key}`;
          error?.setAttribute("id", errorId);
          field.setAttribute("aria-describedby", errorId);
        }
      }
    }

    wrapper?.classList.toggle("is-invalid", Boolean(message));
    if (error) error.textContent = message || "";
  };

  const validateField = (key) => {
    const value = fields[key]?.value.trim() ?? "";

    if (key === "name" && value.length < 2) {
      setError(key, messages.name);
      return false;
    }

    if (key === "email" && !EMAIL_PATTERN.test(value)) {
      setError(key, messages.email);
      return false;
    }

    if (key === "message" && value.length < 10) {
      setError(key, messages.message);
      return false;
    }

    setError(key, "");
    return true;
  };

  const validate = () => {
    const results = Object.keys(fields).map((key) => validateField(key));
    return results.every(Boolean);
  };

  Object.entries(fields).forEach(([key, field]) => {
    if (!field) return;
    field.addEventListener("input", () => {
      if (field.closest(".field")?.classList.contains("is-invalid")) {
        validateField(key);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validate()) {
      const firstInvalid = qsa(".field.is-invalid input, .field.is-invalid textarea", form)[0];
      firstInvalid?.focus();
      const status = qs("[data-form-status]", form);
      if (status) status.textContent = "Revisa los campos marcados.";
      return;
    }

    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const message = fields.message.value.trim();

    const subject = `Nuevo proyecto — ${name}`;
    const body = [
      `Nombre: ${name}`,
      `Correo: ${email}`,
      "",
      message,
    ].join("\n");

    const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const status = qs("[data-form-status]", form);
    const submitLabel = qs("[data-submit-label]", form);

    if (status) status.textContent = "Abriendo tu cliente de correo…";
    if (submitLabel) submitLabel.textContent = "Correo preparado ✓";
    showToast("Mensaje preparado en tu cliente de correo");

    window.location.href = mailto;

    window.setTimeout(() => {
      if (submitLabel) submitLabel.textContent = "Enviar mensaje";
      if (status) status.textContent = "Si no se abrió, copia el correo y escríbeme directo.";
    }, 4200);
  });
}
