import { MouseEvent, ReactElement, ReactNode } from "react";
import { DynamicValue } from "mendix";
import { ActionElementContainerProps } from "../typings/ActionElementProps";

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
        className: `${props.class}${disabled ? " is-disabled" : ""}${busy ? " is-busy" : ""}`,
        style: props.style,
        id: undefined,
        "aria-label": text(props.label),
        title: text(props.hint),
        role: props.roleName || undefined,
        "aria-busy": busy || undefined,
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
