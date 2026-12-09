/* ITPRF Andalucía · controles visuales comunes para simuladores. El select original conserva el valor y la validación. */
document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const enhance = select => {
    if (!(select instanceof HTMLSelectElement) || select.dataset.choiceEnhanced === "true" || select.disabled || select.multiple || select.classList.contains("imm-native-answer")) return;
    if (!select.closest(".house-field,.tax-grid,.itp-field,.form-group,.form-grid")) return;
    const options = [...select.options].filter(option => !option.disabled && option.value !== "");
    if (options.length < 2 || options.length > 7) return;
    const group = document.createElement("div");
    group.className = "ui-choice-grid";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", select.labels?.[0]?.textContent?.trim() || "Elige una opción");
    options.forEach(option => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ui-choice-card";
      button.textContent = option.textContent.trim();
      button.setAttribute("aria-pressed", String(select.value === option.value));
      button.addEventListener("click", () => {
        select.value = option.value;
        select.dispatchEvent(new Event("input", { bubbles: true }));
        select.dispatchEvent(new Event("change", { bubbles: true }));
        [...group.children].forEach(card => card.setAttribute("aria-pressed", String(card === button)));
      });
      group.append(button);
    });
    select.classList.add("ui-choice-source");\n    select.tabIndex = -1;
    select.dataset.choiceEnhanced = "true";
    select.insertAdjacentElement("afterend", group);
    select.addEventListener("change", () => {
      [...group.children].forEach(card => {
        const option = options[[...group.children].indexOf(card)];
        card.setAttribute("aria-pressed", String(option?.value === select.value));
      });
    });
  };
  document.querySelectorAll("select").forEach(enhance);
  const observer = new MutationObserver(records => records.forEach(record => {
    record.addedNodes.forEach(node => {
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      if (node.matches?.("select")) enhance(node);
      node.querySelectorAll?.("select").forEach(enhance);
    });
  }));
  observer.observe(document.body, { childList: true, subtree: true });
});
