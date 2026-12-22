document.addEventListener("DOMContentLoaded", () => {
  const storageKey = "evenementfacile.compareIds";
  const bar = document.querySelector("[data-compare-bar]");
  if (!bar) return;

  const readIds = () => {
    try {
      const ids = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(ids) ? [...new Set(ids.map(String))].slice(0, 3) : [];
    } catch {
      return [];
    }
  };
  let selected = readIds();
  const count = bar.querySelector("[data-compare-count]");
  const link = bar.querySelector("[data-compare-link]");
  const feedback = bar.querySelector("[data-compare-feedback]");
  const checkboxes = [...document.querySelectorAll("[data-compare-listing]")];

  const update = () => {
    localStorage.setItem(storageKey, JSON.stringify(selected));
    count.textContent = selected.length;
    bar.hidden = selected.length === 0;
    link.href = `${bar.dataset.compareUrl}?ids=${encodeURIComponent(selected.join(","))}`;
    checkboxes.forEach((checkbox) => { checkbox.checked = selected.includes(checkbox.dataset.compareListing); });
  };

  checkboxes.forEach((checkbox) => checkbox.addEventListener("change", () => {
    const id = checkbox.dataset.compareListing;
    feedback.textContent = "";
    if (checkbox.checked) {
      if (selected.length >= 3) {
        checkbox.checked = false;
        feedback.textContent = "Tu peux comparer trois offres au maximum.";
        return;
      }
      selected.push(id);
    } else {
      selected = selected.filter((selectedId) => selectedId !== id);
    }
    update();
  }));

  bar.querySelector("[data-compare-clear]").addEventListener("click", () => {
    selected = [];
    feedback.textContent = "Sélection effacée.";
    update();
  });
  update();
});
