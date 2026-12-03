"use strict";

const eventDetails = window.SALSA_EVENT;
const query = (selector) => document.querySelector(selector);
const session = eventDetails.session;
const textValue = (value) => typeof value === "string" ? value.trim() : "";

function readLink(value, allowedProtocols) {
  try {
    const url = new URL(textValue(value));
    return allowedProtocols.includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

const eventName = textValue(eventDetails.name);
if (eventName) {
  document.title = `${eventName} · Social de salsa en Barcelona`;
  document.querySelectorAll("[data-event-name]").forEach((label) => {
    label.textContent = eventName;
  });
}

document.querySelectorAll("[data-session-field]").forEach((label) => {
  const value = textValue(session[label.dataset.sessionField]);
  if (value) label.textContent = value;
});

const hasConfirmedDate = session.confirmed === true && textValue(session.date).length > 0;
const ticketUrl = readLink(session.ticketsUrl, ["https:"]);
if (ticketUrl) query("[data-main-ticket]").href = ticketUrl.href;
if (hasConfirmedDate) {
  query("[data-session-status]").textContent = "Fecha confirmada";
  query("[data-session-summary]").textContent = "Consulta la ficha para preparar tu próxima visita.";
  if (ticketUrl) {
    const ticketsLink = query("[data-tickets-link]");
    ticketsLink.href = ticketUrl.href;
    ticketsLink.hidden = false;
  }
}

const message = query("#mensaje");
const copyButton = query("[data-copy-message]");
const copyStatus = query("[data-copy-status]");
const contactUrl = readLink(eventDetails.contactUrl, ["https:", "mailto:"]);

copyButton.hidden = false;
message.addEventListener("input", () => {
  copyStatus.textContent = "";
});

copyButton.addEventListener("click", async () => {
  const draft = message.value.trim();
  if (!draft) {
    copyStatus.textContent = "Escribe una consulta antes de copiarla.";
    message.focus();
    return;
  }

  try {
    await navigator.clipboard.writeText(draft);
    copyStatus.textContent = "Consulta copiada.";
  } catch {
    message.focus();
    message.select();
    copyStatus.textContent = "Texto seleccionado. Utiliza el comando de copiar de tu dispositivo.";
  }
});

if (contactUrl) {
  const contactLink = query("[data-contact-link]");
  const contactStatus = query("[data-contact-status]");
  contactLink.href = contactUrl.href;
  contactLink.hidden = false;

  if (contactUrl.protocol === "mailto:") {
    contactStatus.textContent = "Prepara tu consulta y ábrela en tu aplicación de correo para revisarla y enviarla.";
    contactLink.textContent = "Abrir correo";

    const updateEmailDraft = () => {
      const draftUrl = new URL(contactUrl);
      draftUrl.searchParams.set("body", message.value.trim());
      contactLink.href = draftUrl.href.replaceAll("+", "%20");
    };

    updateEmailDraft();
    message.addEventListener("input", updateEmailDraft);
  } else {
    contactStatus.textContent = "Prepara tu consulta y copia el texto para compartirlo en el canal de contacto.";
  }
}
