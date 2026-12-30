import { ReactElement, useEffect, useLayoutEffect, useRef } from "react";
import { ActionValue } from "mendix";
import { PageBehaviorContainerProps } from "../typings/PageBehaviorProps";

/** Escape handlers in opening order: only the last one (the topmost overlay) reacts. */
const escapeStack: object[] = [];

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

function run(action?: ActionValue): void {
    if (action && action.canExecute && !action.isExecuting) {
        action.execute();
    }
}

export function PageBehavior(props: PageBehaviorContainerProps): ReactElement {
    const marker = useRef<HTMLSpanElement>(null);
    const latest = useRef(props);
    latest.current = props;

    const loaded = useRef(false);
    useEffect(() => {
        if (!loaded.current && props.onLoad?.canExecute) {
            loaded.current = true;
            props.onLoad.execute();
        }
    });

    useEffect(() => {
        if (props.intervalMs <= 0) {
            return undefined;
        }
        const timer = window.setInterval(() => {
            const offline = document.documentElement.classList.contains("gp-offline");
            if (!offline) {
                run(latest.current.onInterval);
            }
        }, props.intervalMs);
        return () => window.clearInterval(timer);
    }, [props.intervalMs]);

    useEffect(() => {
        const name = props.eventName;
        if (!name) {
            return undefined;
        }
        const handler = (): void => run(latest.current.onEvent);
        window.addEventListener(name, handler);
        return () => window.removeEventListener(name, handler);
    }, [props.eventName]);

    const escapePending = useRef(false);
    useEffect(() => {
        if (escapePending.current && props.onEscape?.canExecute) {
            escapePending.current = false;
            run(props.onEscape);
        }
    }, [props.onEscape]);

    const handlesEscape = props.onEscape !== undefined;
    // A layout effect runs before the window is painted; useEffect would miss a key pressed right after that.
    useLayoutEffect(() => {
        if (!handlesEscape) {
            return undefined;
        }
        const token = {};
        escapeStack.push(token);
        const onKey = (e: KeyboardEvent): void => {
            if (e.key === "Escape" && escapeStack[escapeStack.length - 1] === token) {
                e.preventDefault();
                e.stopPropagation();
                // Pressed right after opening, the action may not be ready; it then runs as soon as it is.
                escapePending.current = !latest.current.onEscape?.canExecute;
                run(latest.current.onEscape);
            }
        };
        document.addEventListener("keydown", onKey, true);
        return () => {
            document.removeEventListener("keydown", onKey, true);
            escapeStack.splice(escapeStack.indexOf(token), 1);
        };
    }, [handlesEscape]);

    useEffect(() => {
        const dialog = marker.current?.closest<HTMLElement>('[role="dialog"],[role="alertdialog"],.modal,.drawer');
        if (!props.trapFocus || !dialog) {
            return undefined;
        }
        const opener = document.activeElement as HTMLElement | null;
        dialog.setAttribute("tabindex", "-1");
        if (!dialog.contains(document.activeElement)) {
            dialog.focus({ preventScroll: true });
        }
        const onKey = (e: KeyboardEvent): void => {
            if (e.key !== "Tab") {
                return;
            }
            const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(i => i.offsetParent !== null);
            if (items.length === 0) {
                return;
            }
            const first = items[0];
            const last = items[items.length - 1];
            const inside = dialog.contains(document.activeElement);
            if (e.shiftKey && (!inside || document.activeElement === first || document.activeElement === dialog)) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
                e.preventDefault();
                first.focus();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("keydown", onKey);
            opener?.focus?.({ preventScroll: true });
        };
    }, [props.trapFocus]);

    return <span ref={marker} hidden className={`page-behavior ${props.class}`} />;
}
