/**
 * This file was generated from PageBehavior.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { ActionValue } from "mendix";
import { CSSProperties } from "react";

export interface PageBehaviorContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    onLoad?: ActionValue;
    onInterval?: ActionValue;
    intervalMs: number;
    onEscape?: ActionValue;
    trapFocus: boolean;
    eventName: string;
    onEvent?: ActionValue;
}

export interface PageBehaviorPreviewProps {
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
    onLoad: {} | null;
    onInterval: {} | null;
    intervalMs: number | null;
    onEscape: {} | null;
    trapFocus: boolean;
    eventName: string;
    onEvent: {} | null;
}
