"use strict";

{
  const flow = document.querySelector("[data-flow]");
  const stage = flow.querySelector("[data-flow-stage]");
  const controls = flow.querySelector("[data-flow-controls]");
  const status = flow.querySelector("[data-flow-status]");
  const shortcuts = [...controls.querySelectorAll("[data-open-album]")];
  const albums = [...stage.querySelectorAll("[data-album]")].map((card) => ({
    card,
    front: card.querySelector("[data-cover]"),
    back: card.querySelector("[data-cover-back]"),
    close: card.querySelector("[data-close-cover]"),
    id: card.dataset.album
  }));
  const positions = ["far-left", "left", "center", "right", "far-right"];
  let active = albums.findIndex((album) => album.id === flow.dataset.current);
  let turned = false;
  let returnTo = null;
  let drag = null;
  let ignoreSwipeClick = false;

  function render() {
    flow.dataset.current = albums[active].id;
    albums.forEach(({ card, front, back }, index) => {
      const isCenter = index === active;
      const isOpen = isCenter && turned;
      card.dataset.position = positions[index - active + 2];
      card.toggleAttribute("data-turned", isOpen);
      front.inert = isOpen;
      front.setAttribute("aria-expanded", String(isOpen));
      back.inert = !isOpen;
      back.setAttribute("aria-hidden", String(!isOpen));
    });
    shortcuts.forEach((button) => {
      button.setAttribute("aria-expanded", String(turned && button.dataset.openAlbum === albums[active].id));
    });
  }

  function centerAlbum(index, moveFocus = false) {
    active = Math.max(0, Math.min(albums.length - 1, index));
    turned = false;
    returnTo = null;
    render();
    if (moveFocus) albums[active].front.focus({ preventScroll: true });
    status.textContent = `${albums[active].front.textContent}. Portada central. Pulsa para abrir.`;
  }

  function openAlbum(index, opener) {
    active = index;
    turned = true;
    returnTo = opener;
    render();
    albums[active].back.querySelector("a").focus({ preventScroll: true });
    status.textContent = `Portada abierta. ${albums[active].front.textContent}.`;
  }

  function closeAlbum() {
    if (!turned) return;
    const opener = returnTo ?? albums[active].front;
    turned = false;
    returnTo = null;
    render();
    opener.focus({ preventScroll: true });
    status.textContent = "Portada cerrada.";
  }

  albums.forEach(({ front, close }, index) => {
    front.disabled = false;
    front.addEventListener("click", () => {
      if (index === active) openAlbum(index, front);
      else centerAlbum(index);
    });
    close.addEventListener("click", closeAlbum);
  });

  shortcuts.forEach((button) => {
    button.addEventListener("click", () => {
      const index = albums.findIndex((album) => album.id === button.dataset.openAlbum);
      if (active === index && turned) closeAlbum();
      else openAlbum(index, button);
    });
  });

  flow.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && turned) {
      event.preventDefault();
      closeAlbum();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      centerAlbum(active + (event.key === "ArrowLeft" ? -1 : 1), true);
    }
  });

  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    ignoreSwipeClick = false;
    if (event.target.closest("[data-cover-back]")) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });

  stage.addEventListener("pointercancel", () => { drag = null; });
  stage.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag = null;
    if (Math.abs(dx) < 34 || Math.abs(dx) <= Math.abs(dy)) return;
    ignoreSwipeClick = true;
    centerAlbum(active + (dx < 0 ? 1 : -1));
  });

  stage.addEventListener("click", (event) => {
    if (event.detail === 0 || !ignoreSwipeClick) return;
    ignoreSwipeClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  render();
  controls.hidden = false;
}
