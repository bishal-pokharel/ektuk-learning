import { useEffect } from "react";

const QUESTION = "You have not saved your changes. Leave this page?";

// Asks before the person loses unsaved work.
export function useLeaveWarning(isUnsaved: boolean) {
  useEffect(() => {
    if (!isUnsaved) return;

    // Closing the tab or loading the page again. The browser shows its own question.
    function onClose(event: BeforeUnloadEvent) {
      event.preventDefault();
    }

    // A link inside EkTuk doesn't close the page, so the browser says nothing. We ask instead.
    function onClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      const staysOpen = event.ctrlKey || event.metaKey || event.shiftKey;
      if (!link || staysOpen || link.getAttribute("target") === "_blank") return;
      if (!window.confirm(QUESTION)) {
        event.preventDefault();
        event.stopPropagation(); // the link never hears about this click
      }
    }

    window.addEventListener("beforeunload", onClose);
    window.addEventListener("click", onClick, true); // true: we hear the click before the link does
    return () => {
      window.removeEventListener("beforeunload", onClose);
      window.removeEventListener("click", onClick, true);
    };
  }, [isUnsaved]);
}