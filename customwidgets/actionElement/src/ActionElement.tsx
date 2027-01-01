import { MouseEvent, ReactElement, ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { DynamicValue } from "mendix";
import { ActionElementContainerProps } from "../typings/ActionElementProps";

const NAVIGATED = "gp-navigated";
/** How long a press on a link that is not available yet is remembered. */
const REMEMBER_MS = 3000;

/** The router changes the address without an event; this announces it once for all links. */
function subscribe(listener: () => void): () => void {
    const w = window as unknown as { gpHistoryWatched?: boolean };
    if (!w.gpHistoryWatched) {
        w.gpHistoryWatched = true;
        for (const method of ["pushState", "replaceState"] as const) {
            const original = window.history[method];
            window.history[method] = function (this: History, ...args: Parameters<History["pushState"]>): void {
                original.apply(this, args);
                window.setTimeout(() => window.dispatchEvent(new Event(NAVIGATED)), 0);
            };
        }
    }
    window.addEventListener(NAVIGATED, listener);
    window.addEventListener("popstate", listener);
    return () => {
        window.removeEventListener(NAVIGATED, listener);
        window.removeEventListener("popstate", listener);
    };
}

function isActive(paths: string, current: string): boolean {
    return paths
        .split(",")
        .map(p => p.trim())
        .some(p => p !== "" && (current === p || current.startsWith(`${p}/`)));
}

function text(value?: DynamicValue<string>): string | undefined {
    return value?.value ? value.value : undefined;
}

function ariaState(props: ActionElementContainerProps): Record<string, string> {
    const on = props.stateValue?.value === true;
    switch (props.stateName) {
        case "none":
            return {};
        case "current":
            return on ? { "aria-current": "page" } : {};
        default:
            return { [`aria-${props.stateName}`]: String(on) };
    }
}

export function ActionElement(props: ActionElementContainerProps): ReactElement {
    const action = props.onClickAction;
    const busy = action?.isExecuting === true;
    const disabled = props.disabledWhen?.value === true;
    const path = useSyncExternalStore(subscribe, () => window.location.pathname);
    const active = props.activePaths ? isActive(props.activePaths, path) : false;

    // The link to the checkout becomes available when the cart has been updated. A visitor who adds an item and presses it at
    // once is faster than that; the press then counts as soon as the link is ready, unless something else is pressed first.
    const pressedAt = useRef(0);
    const waiting = disabled || !action?.canExecute;
    useEffect(() => {
        if (!waiting && pressedAt.current > 0) {
            const inTime = Date.now() - pressedAt.current < REMEMBER_MS;
            pressedAt.current = 0;
            if (inTime) {
                action?.execute();
            }
        }
    }, [waiting, action]);
    useEffect(() => {
        const forget = (): void => {
            pressedAt.current = 0;
        };
        document.addEventListener("pointerdown", forget, true);
        document.addEventListener("keydown", forget, true);
        return () => {
            document.removeEventListener("pointerdown", forget, true);
            document.removeEventListener("keydown", forget, true);
        };
    }, []);

    const onClick = (e: MouseEvent): void => {
        e.stopPropagation();
        if (props.asLink) {
            e.preventDefault();
        }
        if (!disabled && !busy && action?.canExecute) {
            action.execute();
        } else if (props.asLink && waiting && action) {
            pressedAt.current = Date.now();
        }
    };

    const common = {
        className: `${props.class}${disabled ? " is-disabled" : ""}${active ? " g-active" : ""}${busy ? " is-busy" : ""}`,
        style: props.style,
        id: undefined,
        "aria-label": text(props.label),
        title: text(props.hint),
        role: props.roleName || undefined,
        "aria-busy": busy || undefined,
        "aria-current": active ? ("page" as const) : undefined,
        onClick,
        ...ariaState(props)
    };
    const content: ReactNode = props.content;

    if (props.asLink) {
        return (
            <a {...common} href={disabled ? undefined : text(props.href) ?? "#"} aria-disabled={disabled || undefined} tabIndex={0}>
                {content}
            </a>
        );
    }
    const soft = props.disabledFocusable;
    return (
        <button {...common} type="button" disabled={disabled && !soft} aria-disabled={(disabled && soft) || undefined}>
            {content}
        </button>
    );
}
