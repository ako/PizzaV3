import { MouseEvent, ReactElement, ReactNode, useSyncExternalStore } from "react";
import { DynamicValue } from "mendix";
import { ActionElementContainerProps } from "../typings/ActionElementProps";

const NAVIGATED = "gp-navigated";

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

    const onClick = (e: MouseEvent): void => {
        e.stopPropagation();
        if (props.asLink) {
            e.preventDefault();
        }
        if (!disabled && !busy && action?.canExecute) {
            action.execute();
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
