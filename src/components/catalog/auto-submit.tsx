"use client";

import { useEffect } from "react";

/**
 * Progressive enhancement for a GET filter form:
 * - applies a change as soon as a box is ticked or a choice is made
 *   (typing in a search box still waits for Enter, so results don't jump);
 * - hides the "Apply" button that only no-JavaScript visitors need;
 * - leaves empty fields out of the URL, so shared links stay readable.
 * Fields outside the form that point at it with form="..." are included.
 */
export function AutoSubmit({ formId }: { formId: string }) {
  useEffect(() => {
    const form = document.getElementById(formId);
    if (!(form instanceof HTMLFormElement)) return;

    // The hidden attribute wins over display utilities on the element.
    form.querySelectorAll<HTMLElement>(".js-hidden").forEach((el) => (el.hidden = true));

    const onChange = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
      if (target.form !== form) return;
      if (target instanceof HTMLInputElement && target.type === "search") return;
      form.requestSubmit();
    };

    // Runs before next/form reads the fields: disable empty ones for this submit.
    const onSubmit = () => {
      const empty = Array.from(form.elements).filter(
        (el): el is HTMLInputElement | HTMLSelectElement =>
          (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) &&
          !!el.name &&
          !el.disabled &&
          el.value === "" &&
          !(
            el instanceof HTMLInputElement &&
            (el.type === "checkbox" || el.type === "radio") &&
            !el.checked
          ),
      );
      empty.forEach((el) => (el.disabled = true));
      setTimeout(() => empty.forEach((el) => (el.disabled = false)));
    };

    document.addEventListener("change", onChange);
    form.addEventListener("submit", onSubmit, { capture: true });
    return () => {
      document.removeEventListener("change", onChange);
      form.removeEventListener("submit", onSubmit, { capture: true });
    };
  }, [formId]);

  return null;
}
