(() => {
  const button = document.getElementById("buildLinksButton");
  const popover = document.getElementById("buildLinksPopover");
  if (!button || !popover) return;

  const setOpen = (open) => {
    popover.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
  };

  button.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(popover.hidden);
  });

  popover.addEventListener("click", (event) => {
    if (event.target.closest("a, button")) setOpen(false);
  });

  document.addEventListener("pointerdown", (event) => {
    if (popover.hidden) return;
    if (popover.contains(event.target) || button.contains(event.target)) return;
    setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !popover.hidden) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      button.focus();
    }
  });
})();
