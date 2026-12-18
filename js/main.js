/* Giamzan: comportamiento de la landing. */

// Número en formato internacional, sin "+" ni espacios.
const WHATSAPP_NUMBER = "5492613876608";
const DEFAULT_MESSAGE = "Hola, quisiera pedir una cotización.";

function whatsappUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function initWhatsappLinks() {
  document.querySelectorAll("[data-whatsapp]").forEach((link) => {
    link.href = whatsappUrl(DEFAULT_MESSAGE);
  });
}

/* La pantalla de la portada baja de 38° a 24° una sola vez al cargar. */
function initSetpoint() {
  const targets = document.querySelectorAll("[data-setpoint]");
  if (!targets.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const from = 38;
  const to = 24;
  const duration = 1800;
  let start;

  function frame(now) {
    start ??= now;
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const value = Math.round(from - (from - to) * eased);
    targets.forEach((el) => { el.textContent = value; });
    if (t < 1) requestAnimationFrame(frame);
  }

  targets.forEach((el) => { el.textContent = from; });
  setTimeout(() => requestAnimationFrame(frame), 500);
}

function setFieldError(field, message) {
  const error = field.closest(".field").querySelector(".field-error");
  error.textContent = message;
  error.hidden = !message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
}

function validateField(field) {
  const value = field.value.trim();
  if (field.required && !value) return "Completá este campo.";
  if (field.name === "telefono" && value && value.replace(/\D/g, "").length < 8) {
    return "Ingresá un número con código de área.";
  }
  return "";
}

function buildQuoteMessage(form) {
  const data = new FormData(form);
  const value = (name) => (data.get(name) || "").trim();
  const lines = [
    "Hola, quiero pedir una cotización.",
    `Nombre: ${value("nombre")}`,
    `Teléfono: ${value("telefono")}`,
  ];
  if (value("empresa")) lines.push(`Empresa o comercio: ${value("empresa")}`);
  lines.push(`Localidad: ${value("localidad")}`, `Lugar: ${value("lugar")}`, `Necesito: ${value("trabajo")}`);
  if (value("detalle")) lines.push(`Detalle: ${value("detalle")}`);
  return lines.join("\n");
}

function initQuoteForm() {
  const form = document.querySelector(".quote-form");
  if (!form) return;

  const fields = form.querySelectorAll(".field input, .field select, .field textarea");
  const status = form.querySelector(".form-status");

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") setFieldError(field, validateField(field));
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    let firstInvalid = null;
    fields.forEach((field) => {
      const message = validateField(field);
      setFieldError(field, message);
      if (message && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const url = whatsappUrl(buildQuoteMessage(form));
    // Con "noopener" window.open siempre devuelve null, por eso se corta el opener a mano.
    // Si el navegador bloquea la pestaña nueva, abre WhatsApp en la misma.
    const tab = window.open(url, "_blank");
    if (tab) tab.opener = null;
    else window.location.href = url;
    status.textContent = "Se abrió WhatsApp con tu consulta. Solo falta tocar enviar.";
    status.hidden = false;
  });
}

initWhatsappLinks();
initSetpoint();
initQuoteForm();
