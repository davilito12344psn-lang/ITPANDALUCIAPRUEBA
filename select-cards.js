/* ITPRF Andalucía · controles visuales compartidos para simuladores
   Presentación únicamente: el <select> original conserva el valor y los eventos. */
(() => {
  "use strict";
  const eligible = select => {
    if (!(select instanceof HTMLSelectElement) || select.multiple || select.size > 1 || select.classList.contains("imm-native-answer")) return false;
    if (select.closest("nav,.navbar,.admin-tools,.account-tools,.profile-preferences,#owner-member-management")) return false;
    if (!select.closest(".house-field,.itp-field,.tax-fields,.isd-grid,.soc-grid,.detail-panel,.form-group,.premium-question-form,.imm-question-card,.tax-panel,.isd-panel,.soc-panel")) return false;
    const options = [...select.options].filter(o => o.value !== "" && !o.disabled);
    return options.length >= 2 && options.length <= 8 && !select.dataset.visualChoices;
  };
  const enhance = select => {
    if (!eligible(select)) return;
    select.dataset.visualChoices = "true";
    const wrap = document.createElement("div");
    wrap.className = "itprf-choice-grid";
    wrap.setAttribute("role", "radiogroup");
    const label = select.labels?.[0]?.textContent?.trim() || "Elige una opción";
    wrap.setAttribute("aria-label", label);
    const render = () => {
      wrap.replaceChildren();
      [...select.options].filter(o => o.value !== "" && !o.disabled).forEach(option => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "itprf-choice";
        button.textContent = option.textContent.trim();
        button.setAttribute("role", "radio");
        button.setAttribute("aria-checked", String(select.value === option.value));
        button.classList.toggle("is-selected", select.value === option.value);
        button.disabled = option.disabled;
        button.addEventListener("click", () => {
          select.value = option.value;
          select.dispatchEvent(new Event("input", { bubbles: true }));
          select.dispatchEvent(new Event("change", { bubbles: true }));
          sync();
        });
        wrap.append(button);
      });
    };
    const sync = () => {
      [...wrap.children].forEach(button => {
        const selected = button.textContent === select.selectedOptions[0]?.textContent?.trim();
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-checked", String(selected));
      });
    };
    select.classList.add("itprf-native-select");
    select.insertAdjacentElement("afterend", wrap);
    select.addEventListener("change", sync);
    render();
    const observer = new MutationObserver(() => {
      if ([...select.options].filter(o => o.value !== "" && !o.disabled).length <= 8) render();
    });
    observer.observe(select, { childList: true });
  };
  const init = () => document.querySelectorAll("select").forEach(enhance);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();