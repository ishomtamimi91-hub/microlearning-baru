/**
 * Reflective Inquiry Sheet — Fiqih Lingkungan & Ekologi
 * Script: Interactivity, Auto-save, Print & Reset
 */

(function () {
  "use strict";

  /* ── SKALA SLIDER ── */
  const slider = document.getElementById("skala-slider");
  const skalaValue = document.getElementById("skala-value");

  if (slider && skalaValue) {
    slider.addEventListener("input", () => {
      skalaValue.textContent = slider.value;
      saveToStorage();
    });
  }

  /* ── ADD ROW (Tabel Dalil) ── */
  const addRowBtn = document.getElementById("add-row-btn");
  const dalilBody = document.getElementById("dalil-body");

  if (addRowBtn && dalilBody) {
    addRowBtn.addEventListener("click", () => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><textarea class="cell-input" placeholder=""></textarea></td>
        <td><textarea class="cell-input" placeholder=""></textarea></td>
        <td><textarea class="cell-input" placeholder=""></textarea></td>
      `;
      dalilBody.appendChild(tr);
      // Attach save listeners to new cells
      tr.querySelectorAll(".cell-input").forEach((el) => {
        el.addEventListener("input", saveToStorage);
      });
      saveToStorage();
    });
  }

  /* ── AUTO-RESIZE TEXTAREAS ── */
  function autoResize(el) {
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  }

  document.querySelectorAll("textarea").forEach((ta) => {
    ta.addEventListener("input", () => autoResize(ta));
    // initial resize
    autoResize(ta);
  });

  /* ── LOCAL STORAGE: SAVE ── */
  const STORAGE_KEY = "ris_fiqih_lingkungan_v1";

  function collectData() {
    const data = {};

    // Identity inputs
    document.querySelectorAll(".identity-input").forEach((el, i) => {
      data[`identity_${i}`] = el.value;
    });

    // All textareas (static ones, by index)
    document.querySelectorAll("textarea").forEach((el, i) => {
      data[`textarea_${i}`] = el.value;
    });

    // Radio buttons
    document.querySelectorAll('input[type="radio"]').forEach((el) => {
      if (el.checked) {
        data[`radio_${el.name}`] = el.value;
      }
    });

    // Slider
    if (slider) data["skala_slider"] = slider.value;

    // Dynamic table rows count
    if (dalilBody) data["dalil_rows"] = dalilBody.querySelectorAll("tr").length;

    return data;
  }

  function saveToStorage() {
    try {
      const data = collectData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      // localStorage not available, silently ignore
    }
  }

  /* ── LOCAL STORAGE: LOAD ── */
  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);

      // Restore identity inputs
      document.querySelectorAll(".identity-input").forEach((el, i) => {
        if (data[`identity_${i}`] !== undefined) el.value = data[`identity_${i}`];
      });

      // Restore dynamic rows first
      if (data["dalil_rows"] && dalilBody) {
        const currentRows = dalilBody.querySelectorAll("tr").length;
        const targetRows = parseInt(data["dalil_rows"], 10);
        for (let i = currentRows; i < targetRows; i++) {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td><textarea class="cell-input" placeholder=""></textarea></td>
            <td><textarea class="cell-input" placeholder=""></textarea></td>
            <td><textarea class="cell-input" placeholder=""></textarea></td>
          `;
          dalilBody.appendChild(tr);
        }
        // Re-attach listeners to all cell inputs
        dalilBody.querySelectorAll(".cell-input").forEach((el) => {
          el.addEventListener("input", saveToStorage);
        });
      }

      // Restore textareas (after potential new rows are added)
      document.querySelectorAll("textarea").forEach((el, i) => {
        if (data[`textarea_${i}`] !== undefined) {
          el.value = data[`textarea_${i}`];
          autoResize(el);
        }
      });

      // Restore radios
      document.querySelectorAll('input[type="radio"]').forEach((el) => {
        const key = `radio_${el.name}`;
        if (data[key] === el.value) el.checked = true;
      });

      // Restore slider
      if (slider && data["skala_slider"] !== undefined) {
        slider.value = data["skala_slider"];
        if (skalaValue) skalaValue.textContent = data["skala_slider"];
      }
    } catch (e) {
      // ignore parse errors
    }
  }

  /* ── ATTACH SAVE LISTENERS ── */
  function attachListeners() {
    document.querySelectorAll("textarea, .identity-input").forEach((el) => {
      el.addEventListener("input", saveToStorage);
    });

    document.querySelectorAll('input[type="radio"]').forEach((el) => {
      el.addEventListener("change", saveToStorage);
    });
  }

  /* ── PRINT BUTTON ── */
  const btnPrint = document.getElementById("btn-print");
  if (btnPrint) {
    btnPrint.addEventListener("click", () => {
      saveToStorage();
      window.print();
    });
  }

  /* ── RESET BUTTON ── */
  const btnReset = document.getElementById("btn-reset");
  if (btnReset) {
    btnReset.addEventListener("click", () => {
      const confirmed = window.confirm(
        "Reset akan menghapus semua isian Anda. Lanjutkan?"
      );
      if (!confirmed) return;

      // Clear inputs
      document.querySelectorAll("textarea, .identity-input").forEach((el) => {
        el.value = "";
        autoResize(el);
      });

      // Clear radios
      document.querySelectorAll('input[type="radio"]').forEach((el) => {
        el.checked = false;
      });

      // Reset slider
      if (slider) { slider.value = 5; }
      if (skalaValue) { skalaValue.textContent = "5"; }

      // Remove dynamic rows (keep first 3)
      if (dalilBody) {
        const rows = dalilBody.querySelectorAll("tr");
        rows.forEach((row, i) => { if (i >= 3) row.remove(); });
      }

      // Clear storage
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    });
  }

  /* ── SECTION REVEAL ANIMATION ── */
  function initReveal() {
    if (!("IntersectionObserver" in window)) return;

    const sections = document.querySelectorAll(".bagian");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    sections.forEach((section) => {
      section.style.opacity = "0";
      section.style.transform = "translateY(18px)";
      section.style.transition = "opacity 0.5s ease, transform 0.5s ease";
      observer.observe(section);
    });
  }

  /* ── INIT ── */
  function init() {
    attachListeners();
    loadFromStorage();
    initReveal();

    // Initial auto-resize for all textareas after load
    document.querySelectorAll("textarea").forEach((ta) => autoResize(ta));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
