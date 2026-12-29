/**
 * This file was generated from ActionElement.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { ActionValue, DynamicValue } from "mendix";
import { ComponentType, CSSProperties, ReactNode } from "react";

export type StateNameEnum = "none" | "pressed" | "selected" | "checked" | "current" | "expanded";

export interface ActionElementContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    content?: ReactNode;
    onClickAction?: ActionValue;
    asLink: boolean;
    href?: DynamicValue<string>;
    activePaths: string;
    disabledWhen?: DynamicValue<boolean>;
    disabledFocusable: boolean;
    label?: DynamicValue<string>;
    hint?: DynamicValue<string>;
    roleName: string;
    stateName: StateNameEnum;
    stateValue?: DynamicValue<boolean>;
}

export interface ActionElementPreviewProps {
    /**
     * @deprecated Deprecated since version 9.18.0. Please use class property instead.
     */
    className: string;
    class: string;
    style: string;
    styleObject?: CSSProperties;
    readOnly: boolean;
    renderMode: "design" | "xray" | "structure";
    translate: (text: string) => string;
    content: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    onClickAction: {} | null;
    asLink: boolean;
    href: string;
    activePaths: string;
    disabledWhen: string;
    disabledFocusable: boolean;
    label: string;
    hint: string;
    roleName: string;
    stateName: StateNameEnum;
    stateValue: string;
}
