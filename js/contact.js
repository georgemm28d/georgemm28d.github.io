/* ==========================================================================
   CONTACT — validación y envío a Supabase
   --------------------------------------------------------------------------
   Si SUPABASE.url y SUPABASE.anonKey están configurados en js/data.js, el
   formulario inserta la fila vía REST. Si no, abre el cliente de correo como
   respaldo para que el sitio nunca deje un mensaje sin salida.

   La anon key es pública por diseño. La protección real vive en RLS:
   /supabase/schema.sql permite INSERT y bloquea SELECT, UPDATE y DELETE.
   ========================================================================== */

import { SITE, SUPABASE } from "./data.js?v=36";

const $ = (selector, scope = document) => scope.querySelector(selector);

const form = $("[data-contact-form]");
if (form) init(form);

function init(formElement) {
  const status = $("[data-form-status]", formElement);
  const submit = $("[data-submit]", formElement);
  const submitLabel = $("[data-submit-label]", formElement);
  const honeypot = $('[name="company"]', formElement);

  const inputs = {
    name: $('[name="name"]', formElement),
    email: $('[name="email"]', formElement),
    message: $('[name="message"]', formElement),
  };

  const validators = {
    name(value) {
      if (!value) return "Escribe tu nombre.";
      if (value.length < 2) return "El nombre es demasiado corto.";
      if (value.length > 80) return "Máximo 80 caracteres.";
      return "";
    },
    email(value) {
      if (!value) return "Escribe tu correo.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        return "Revisa el formato del correo.";
      }
      return "";
    },
    message(value) {
      if (!value) return "Cuéntame brevemente qué necesitas.";
      if (value.length < 10) return "Un poco más de contexto, por favor.";
      if (value.length > 2000) return "Máximo 2000 caracteres.";
      return "";
    },
  };

  const labels = {
    name: "nombre",
    email: "correo",
    message: "mensaje",
  };

  const isConfigured = Boolean(SUPABASE.url && SUPABASE.anonKey);

  function setStatus(message, type = "") {
    if (!status) return;
    status.textContent = "";
    status.classList.remove("is-success", "is-error");

    if (!message) return;

    if (type) status.classList.add(`is-${type}`);

    if (typeof message === "string") {
      status.textContent = message;
    } else {
      status.append(message);
    }
  }

  function clearError(key) {
    const field = $(`[data-field="${key}"]`, formElement);
    const error = $(`[data-error-for="${key}"]`, formElement);
    field?.classList.remove("has-error");
    inputs[key]?.removeAttribute("aria-invalid");
    if (error) {
      error.textContent = "";
      error.hidden = true;
    }
  }

  function showError(key, message) {
    const field = $(`[data-field="${key}"]`, formElement);
    const error = $(`[data-error-for="${key}"]`, formElement);
    field?.classList.add("has-error");
    inputs[key]?.setAttribute("aria-invalid", "true");
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
  }

  function validate() {
    let firstInvalid = null;

    Object.entries(validators).forEach(([key, validateField]) => {
      const value = inputs[key].value.trim();
      const error = validateField(value);
      if (error) {
        showError(key, error);
        if (!firstInvalid) firstInvalid = inputs[key];
      } else {
        clearError(key);
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  Object.keys(inputs).forEach((key) => {
    inputs[key].addEventListener("input", () => {
      clearError(key);
      if (status?.classList.contains("is-error")) setStatus("");
    });
  });

  async function sendToSupabase(payload) {
    const endpoint = `${SUPABASE.url.replace(/\/$/, "")}/rest/v1/${SUPABASE.table}`;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE.anonKey,
          Authorization: `Bearer ${SUPABASE.anonKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Supabase respondió ${response.status}`);
      }
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function mailtoFallback(payload, { open = false } = {}) {
    const subject = `Contacto desde el portafolio — ${payload.name}`;
    const body = `${payload.message}\n\n—\n${payload.name}\n${payload.email}`;
    const href = `mailto:${SITE.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    if (open) window.location.href = href;
    return href;
  }

  function setLoading(loading) {
    if (!submit) return;
    submit.disabled = loading;
    submit.setAttribute("aria-busy", String(loading));
    if (submitLabel) {
      submitLabel.textContent = loading ? "Enviando…" : "Enviar mensaje";
    }
  }

  function succeed() {
    formElement.reset();
    Object.keys(inputs).forEach(clearError);
    setLoading(false);
    setStatus(
      "Mensaje enviado. Te responderé en uno o dos días hábiles.",
      "success"
    );
  }

  function fail(error) {
    setLoading(false);
    const href = mailtoFallback(
      {
        name: inputs.name.value.trim() || "Portafolio",
        email: inputs.email.value.trim(),
        message: inputs.message.value.trim(),
      },
      { open: false }
    );

    const fragment = document.createElement("span");
    fragment.textContent =
      "No se pudo enviar desde el navegador. Escríbeme directo a ";
    const link = document.createElement("a");
    link.href = href;
    link.textContent = SITE.email;
    fragment.append(link, ".");

    setStatus(fragment, "error");
    if (error) console.error("[contact]", error);
  }

  formElement.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("");

    if (honeypot && honeypot.value) {
      succeed();
      return;
    }

    if (!validate()) {
      setStatus("Revisa los campos marcados.", "error");
      return;
    }

    const payload = {
      name: inputs.name.value.trim(),
      email: inputs.email.value.trim(),
      message: inputs.message.value.trim(),
      source: "portfolio",
    };

    if (!isConfigured) {
      mailtoFallback(payload, { open: true });
      setStatus(
        "Abriendo tu cliente de correo. Si no ocurre nada, usa el enlace de abajo.",
        ""
      );
      const link = document.createElement("a");
      link.href = mailtoFallback(payload);
      link.textContent = "Abrir correo manualmente";
      status?.append(" ", link);
      return;
    }

    setLoading(true);

    try {
      await sendToSupabase(payload);
      succeed();
    } catch (error) {
      fail(error);
    }
  });
}
