/* Fits the Mendix client to the shop: page titles without the application prefix (BR-NAV-18) and
   themed pages and notifications instead of the default error dialogs (US-282, US-287, US-289). */
(function () {
    "use strict";
    var PREFIX = "Git Pizza MxDev - ";
    var ERROR_PATH = "/p/error";

    function cleanTitle() {
        if (document.title.indexOf(PREFIX) === 0) {
            document.title = document.title.slice(PREFIX.length);
        }
    }
    new MutationObserver(cleanTitle).observe(document.head, { childList: true, subtree: true, characterData: true });

    // After opening a page the client focuses the first link, which would show a focus ring on the logo nobody asked for.
    var lastKey = 0;
    document.addEventListener("keydown", function () { lastKey = Date.now(); }, true);
    document.addEventListener("focusin", function (event) {
        if (event.target.closest && event.target.closest(".g-brand") && Date.now() - lastKey > 500) {
            event.target.blur();
        }
    });

    function notify(message) {
        window.dispatchEvent(new CustomEvent("gp-client-error", { detail: message }));
        var box = document.querySelector(".g-toasts-error");
        if (!box) {
            box = document.createElement("div");
            box.className = "g-toasts g-toasts-error";
            box.setAttribute("aria-live", "assertive");
            document.body.appendChild(box);
        }
        var toast = document.createElement("div");
        toast.className = "g-toast g-error";
        toast.setAttribute("role", "alert");
        var text = document.createElement("span");
        text.textContent = message;
        var close = document.createElement("button");
        close.type = "button";
        close.className = "g-toast-x";
        close.setAttribute("aria-label", "Close notification");
        close.innerHTML = '<span class="g-ms g-sm gi-close"></span>';
        close.addEventListener("click", function () { toast.remove(); });
        toast.append(text, close);
        box.replaceChildren(toast);
    }

    function isOffline() {
        return !navigator.onLine || document.documentElement.classList.contains("gp-offline") || Number(document.documentElement.dataset.gpFailures || 0) > 0;
    }

    function showProblem(kind, message) {
        if (kind !== "error") {
            notify(message);
            return;
        }
        // One quick request tells a lost connection apart from an error on the server.
        fetch("/favicon.ico?check=" + Date.now(), { method: "HEAD", cache: "no-store" }).then(
            function () {
                if (isOffline()) {
                    notify("That action could not be sent. Check your connection and try again.");
                } else if (window.location.pathname !== ERROR_PATH) {
                    window.sessionStorage.setItem("gp-failed-path", window.location.pathname + window.location.search);
                    window.location.assign(ERROR_PATH);
                }
            },
            function () { notify("That action could not be sent. Check your connection and try again."); }
        );
    }

    // The order log follows new lines, unless the reader has scrolled up (US-123).
    window.setInterval(function () {
        document.querySelectorAll(".g-logbox").forEach(function (box) {
            if (!box.gpFollows) {
                box.gpFollows = "yes";
                box.addEventListener("scroll", function () {
                    box.gpFollows = box.scrollTop + box.clientHeight >= box.scrollHeight - 12 ? "yes" : "no";
                });
            }
            if (box.gpHeight !== box.scrollHeight) {
                box.gpHeight = box.scrollHeight;
                if (box.gpFollows === "yes") {
                    box.scrollTop = box.scrollHeight;
                }
            }
        });
    }, 500);

    // Counts down between two answers of the server; "seconds|mark" changes with every answer.
    window.setInterval(function () {
        document.querySelectorAll("[data-countdown]").forEach(function (element) {
            var mark = element.getAttribute("data-countdown");
            if (element.gpMark !== mark) {
                element.gpMark = mark;
                element.gpEnd = Date.now() + parseInt(mark, 10) * 1000;
            }
            var left = Math.max(0, Math.round((element.gpEnd - Date.now()) / 1000));
            element.textContent = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0");
        });
    }, 500);

    var attempts = 0;
    var timer = window.setInterval(function () {
        attempts++;
        if (window.mx && window.mx.ui) {
            window.clearInterval(timer);
            window.mx.ui.showMessage = showProblem;
            window.mx.ui.error = function (message) { showProblem("error", message); };
            window.mx.ui.exception = window.mx.ui.error;
        } else if (attempts > 2000) {
            window.clearInterval(timer);
        }
    }, 5);
})();
