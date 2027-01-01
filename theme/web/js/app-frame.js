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

    // After opening a page the client focuses the first control, which would show a focus ring nobody asked for.
    var lastInput = 0;
    ["keydown", "pointerdown"].forEach(function (name) {
        document.addEventListener(name, function () { lastInput = Date.now(); }, true);
    });
    document.addEventListener("focusin", function (event) {
        if (event.target.matches && event.target.matches("a, [role=tab]") && !event.target.closest(".g-modal, .g-drawer") && Date.now() - lastInput > 500) {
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

    // The client only logs a request that never reached the server; a visitor who just pressed something has to know (US-287).
    var lastPress = 0;
    ["pointerdown", "keydown"].forEach(function (name) {
        document.addEventListener(name, function () { lastPress = Date.now(); }, true);
    });
    var send = window.fetch;
    var running = 0;
    // The client also only logs it when the data of a page cannot be loaded; a page that stays empty would say nothing (US-282).
    // A failing refresh in the background is left to the connection check, so only a page that was just opened counts.
    var openedPath = null;
    var openedAt = 0;
    function report(response) {
        if (response.status === 560 && Date.now() - openedAt < 10000) {
            showProblem("error");
        }
        return response;
    }
    window.fetch = function (resource, options) {
        var isPost = options && String(options.method).toUpperCase() === "POST";
        if (window.location.pathname !== openedPath) {
            openedPath = window.location.pathname;
            openedAt = Date.now();
        }
        if (!isPost || Date.now() - lastPress >= 1500) {
            return isPost ? send.apply(window, arguments).then(report) : send.apply(window, arguments);
        }
        running++;
        return send.apply(window, arguments).then(report).catch(function (error) {
            if (error.name !== "AbortError") {
                notify("That action could not be sent. Check your connection and try again.");
            }
            throw error;
        }).finally(function () {
            running--;
            hold();
        });
    };

    // Every choice in the configurator and the checkout sends the whole form along. A press during a running request would
    // overwrite its result, so it waits its turn. A second press on an order button is dropped (US-288).
    var waiting = [];
    var lastTarget = null;
    var heldUntil = 0;
    function nameOf(target) {
        return target.getAttribute("aria-label") && !target.querySelector(".g-nm") ? target.getAttribute("aria-label") : (target.querySelector(".g-nm") || target).textContent;
    }
    // Time for a pressed control to send its request, and for an answer to reach the page.
    function hold() {
        heldUntil = Date.now() + 120;
        window.setTimeout(replay, 130);
    }
    document.addEventListener("click", function (event) {
        var target = event.target.closest && event.target.closest("button, a, [role]");
        if (!event.isTrusted || !target || !target.closest(".g-conf, .g-ctabar, .g-co")) {
            return;
        }
        if (running === 0 && waiting.length === 0 && Date.now() >= heldUntil) {
            lastTarget = target;
            hold();
            return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
        if (!(target === lastTarget && target.classList.contains("g-btn"))) {
            waiting.push({ target: target, name: nameOf(target) });
            lastTarget = target; // so that the second half of a double click is dropped here as well
        }
    }, true);
    function replay() {
        if (running > 0 || waiting.length === 0 || Date.now() < heldUntil) {
            return;
        }
        var next = waiting.shift();
        // The answer may have drawn a list again; then the control with the same name takes the press.
        var target = next.target.isConnected ? next.target : Array.prototype.find.call(document.querySelectorAll(next.target.tagName), function (candidate) {
            return candidate.className && nameOf(candidate) === next.name;
        });
        lastTarget = target;
        lastPress = Date.now();
        if (target) {
            target.click();
        }
        hold();
    }

    // The client has no property that links the message under a field to its text box; a screen reader needs that (US-284).
    var messageIds = 0;
    function linkMessages() {
        document.querySelectorAll(".g-field").forEach(function (field) {
            var input = field.querySelector("input, textarea");
            var message = field.querySelector(".g-field-error");
            if (input && message) {
                message.id = message.id || "gp-message-" + ++messageIds;
                input.setAttribute("aria-invalid", "true");
                input.setAttribute("aria-describedby", message.id);
                input.gpMessage = true;
            } else if (input && input.gpMessage) {
                input.removeAttribute("aria-invalid");
                input.removeAttribute("aria-describedby");
                input.gpMessage = false;
            }
        });
    }
    var linkPlanned = false;
    new MutationObserver(function () {
        if (!linkPlanned) {
            linkPlanned = true;
            window.setTimeout(function () {
                linkPlanned = false;
                linkMessages();
            }, 0);
        }
    }).observe(document.body, { childList: true, subtree: true });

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

    // When the code or the data of a page cannot be loaded, the client opens its standard box from a private function, past mx.ui.
    // The box is closed here before the browser draws it, and our own message takes its place (US-289).
    new MutationObserver(function () {
        document.querySelectorAll(".mx-dialog-error:not([data-gp-closed])").forEach(function (box) {
            var button = box.querySelector(".mx-dialog-footer button");
            if (!button) {
                return;
            }
            box.setAttribute("data-gp-closed", "");
            var isConnection = /connection error/i.test(box.textContent);
            button.click();
            if (!isConnection) {
                showProblem("error");
            } else if (Date.now() - lastPress < 5000) {
                // Without a recent press it was a refresh in the background; the connection check tells the visitor about that.
                notify("That action could not be sent. Check your connection and try again.");
            }
        });
    }).observe(document.body, { childList: true, subtree: true });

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
