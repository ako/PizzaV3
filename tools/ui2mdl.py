#!/usr/bin/env python3
"""Turns the page templates in mdlsource/ui/*.xml into MDL scripts in mdlsource/ui/generated/.

A template is HTML-like, so it can be read next to the prototype it reproduces:

  <page name title url layout params vars>, <popup ...>, <snippet name params>, <layout name type>
  div section header nav main aside footer ...   containers (text-only ones become a text widget)
  h1..h6 p span b strong code ...                texts; "{Attr}" inserts an attribute
  <i n="bolt" class="md"/>                       icon (hidden from assistive technology)
  <a on= href= label= hint=> <button on= ...>    actionElement widget; on="mf:Flow(P=$currentObject)",
                                                 "nf:", "page:", "close", "back"
  <input attr= ph= label= change= enter= />      text box
  <view ds=> <list ds=>                          data view / list view; ds="mf:..", "nf:..", "$Param", "db:..."
  <behavior load= interval= ms= escape= trap= event= onevent= />
  <use s="Snippet" P="$currentObject"/>          snippet call
  <img src= alt= /> and any element with aria-*, role, id ...   HTML element widget
  if="@Attr = 'x'"  dyn="if @On then 'on' else ''"  style=      @Attr means $currentObject/Attr

Class names get the prefix g- so they never meet Atlas classes of the same name.
"""
import re
import sys
import pathlib
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODULE = "Storefront"
RENDER = {"header": "Header", "nav": "Nav", "main": "Main", "aside": "Aside", "footer": "Footer", "section": "Section", "article": "Article"}
INLINE = {"span", "b", "strong", "em", "code", "small", "label"}
BLOCK_TAGS = {"dl", "dt", "dd", "ul", "ol", "li", "table", "thead", "tbody", "tr", "td", "th", "caption"}
HEADINGS = {f"h{i}" for i in range(1, 7)}
KNOWN = {"class", "style", "if", "dyn", "name", "h", "tag"}
STATES = ("pressed", "selected", "checked", "current", "expanded")


def q(text):
    return "'" + text.replace("'", "''") + "'"


def prefixed(classes):
    return " ".join("g-" + c if not c.startswith("!") else c[1:] for c in classes.split())


def expression(text):
    return re.sub(r"@([A-Z]\w*)", r"$currentObject/\1", text)


def dynamic_classes(text):
    return re.sub(r"'([^']*)'(?!\s*[=<>])", lambda m: "'" + prefixed(m.group(1)) + "'", expression(text))


def template(text):
    """'Hi {Name}' -> ("'Hi {1}'", "({1} = Name)") ; '{$P/Name}' reads a page parameter."""
    params = []

    def slot(match):
        source = match.group(1)
        if source not in params:
            params.append(source)
        return "{%d}" % (params.index(source) + 1)

    content = re.sub(r"\{(\$?[A-Za-z][\w/.]*)\}", slot, text)
    return q(content), ("(" + ", ".join("{%d} = %s" % (i + 1, p) for i, p in enumerate(params)) + ")") if params else ""


def action(text, module):
    text = text.strip()
    match = re.match(r"^(mf|nf|page):([\w.]+)(\(.*\))?$", text, re.S)
    if match:
        kind, target, args = match.groups()
        target = target if "." in target else f"{module}.{target}"
        verb = {"mf": "CALL MICROFLOW", "nf": "CALL NANOFLOW", "page": "SHOW PAGE"}[kind]
        return f"{verb} {target}{args or ''}"
    if text == "close":
        return "CLOSE PAGE"
    if text == "none":
        return "NOTHING"
    return text


class Generator:
    def __init__(self, module):
        self.module = module
        self.out = []
        self.depth = 0
        self.count = 0

    def name(self, el, kind):
        self.count += 1
        given = el.get("name") if el is not None else None
        return given or f"{kind}{self.count}"

    def line(self, text):
        self.out.append("  " * self.depth + text)

    def common(self, el, extra_class="", skip_class=False):
        props = []
        classes = " ".join(c for c in (extra_class, "" if skip_class else prefixed(el.get("class", ""))) if c)
        if classes:
            props.append(f"Class: {q(classes)}")
        if el.get("style"):
            props.append(f"Style: {q(el.get('style'))}")
        if el.get("dyn"):
            props.append(f"DynamicClasses: {dynamic_classes(el.get('dyn'))}")
        if el.get("if"):
            props.append(f"Visible: {expression(el.get('if'))}")
        return props

    def block(self, head, props, body):
        self.line(f"{head} ({', '.join(props)}) {{" if props else head + " {")
        self.depth += 1
        body()
        self.depth -= 1
        self.line("}")

    # ---- texts
    @staticmethod
    def clean(text):
        if text is None:
            return ""
        if not text.strip():
            return "" if "\n" in text or not text else " "
        lead = " " if text[0] in " \t" else ""
        trail = " " if text[-1] in " \t" else ""
        if text[0] == "\n":
            lead = ""
        return lead + re.sub(r"\s+", " ", text.strip()) + trail

    def text(self, content, props=(), el=None):
        value, params = template(content)
        head = [f"Content: {value}"] + ([f"ContentParams: {params}"] if params else []) + list(props)
        self.line(f"dynamictext {self.name(el, 't')} ({', '.join(head)})")

    def children(self, el, first_props=()):
        first = [list(first_props)]

        def emit(raw):
            content = self.clean(raw)
            if content:
                self.text(content, first[0])
                first[0] = []

        emit(el.text)
        for child in el:
            self.element(child)
            emit(child.tail)

    # ---- elements
    def element(self, el):
        tag = el.tag
        if not isinstance(tag, str):
            return
        handler = getattr(self, "el_" + tag, None)
        if handler:
            handler(el)
            return
        special = {k: v for k, v in el.attrib.items() if k not in KNOWN}
        if special:
            self.html(el, tag, special)
            return
        text_only = len(el) == 0 and self.clean(el.text) != ""
        if tag in INLINE:
            extra = "" if tag == "span" else "g-" + tag
            if text_only or len(el) == 0 and tag != "span":
                self.text(self.clean(el.text) or " ", self.common(el, extra), el)
            else:
                self.container(el, " ".join(x for x in ("g-span", extra) if x))
        elif tag in HEADINGS:
            if text_only:
                self.text(self.clean(el.text), [f"RenderMode: H{tag[1]}"] + self.common(el), el)
            else:
                self.container(el, "g-heading", [f"RenderMode: H{tag[1]}", "Class: 'g-inherit'"])
        elif tag == "p":
            if text_only:
                self.text(self.clean(el.text), ["RenderMode: Paragraph"] + self.common(el), el)
            else:
                self.container(el, "g-para")
        elif text_only and tag == "div" and "\n" not in (el.text or "").strip():
            self.text(self.clean(el.text), self.common(el, "g-text"), el)
        else:
            self.container(el, "g-" + tag if tag in BLOCK_TAGS else "")

    def container(self, el, extra="", first=()):
        props = self.common(el, extra)
        if el.tag in RENDER:
            props.insert(0, f"RenderMode: {RENDER[el.tag]}")
        self.block(f"container {self.name(el, 'c')}", props, lambda: self.children(el, first))

    def html(self, el, tag, attributes):
        """HTML element widget: used only where an attribute matters (aria-*, role, id, src)."""
        native = {"div", "span", "p", "ul", "ol", "li", "a", "img", "h1", "h2", "h3", "h4", "h5", "h6"}
        props = [f"tagName: '{tag}'"] if tag in native else ["tagName: '__customTag__'", f"tagNameCustom: '{tag}'"]
        markup = attributes.pop("html", None)
        if markup:
            value, params = template(markup)
            props += ["tagContentMode: 'innerHTML'", f"tagContentHTML: {value}", f"tagContentHTMLParams: {params}"]
        props += self.common(el)

        def body():
            for key, value in attributes.items():
                content, params = template(value)
                self.count += 1
                if value.startswith("="):
                    self.line(f"attribute at{self.count} (attributeName: '{key}', attributeValueType: 'expression', attributeValueExpression: {q(expression(value[1:]))})")
                else:
                    self.line(f"attribute at{self.count} (attributeName: '{key}', attributeValueType: 'template', attributeValueTemplate: {content}"
                              + (f", attributeValueTemplateParams: {params}" if params else "") + ")")
            if not markup and (len(el) or self.clean(el.text)):
                self.count += 1
                self.block(f"tagcontentcontainer s{self.count}", [], lambda: self.children(el))

        self.block(f"htmlelement {self.name(el, 'h')}", props, body)

    def el_img(self, el):
        attributes = {k: v for k, v in el.attrib.items() if k not in KNOWN}
        if not attributes.get("alt"):
            attributes.pop("alt", None)
            attributes["role"] = "presentation"
        self.html(el, "img", attributes)

    def el_pre(self, el):
        self.html(el, "pre", {k: v for k, v in el.attrib.items() if k not in KNOWN})

    def el_i(self, el):
        if el.get("n"):
            self.block(f"container {self.name(el, 'i')}", self.common(el, "g-ms gi-" + el.get("n")), lambda: None)
        else:
            self.container(el, "g-i")

    def el_br(self, el):
        self.block(f"container {self.name(el, 'br')}", ["Class: 'g-br'"], lambda: None)

    def el_hr(self, el):
        self.block(f"container {self.name(el, 'hr')}", self.common(el, "g-hr"), lambda: None)

    def el_a(self, el):
        self.act(el, True)

    def el_button(self, el):
        self.act(el, False)

    def act(self, el, link):
        props = self.common(el)
        props.append(f"onClickAction: {action(el.get('on', 'none'), self.module)}")
        if link:
            props.append("asLink: true")
        for key, prop in (("href", "href"), ("label", "label"), ("hint", "hint")):
            if el.get(key):
                value, params = template(el.get(key))
                props.append(f"{prop}: {value}")
                if params:
                    props.append(f"{prop}Params: {params}")
        if el.get("disabled"):
            props.append(f"disabledWhen: {q(expression(el.get('disabled')))}")
        if el.get("soft"):
            props.append("disabledFocusable: true")
        if el.get("role"):
            props.append(f"roleName: '{el.get('role')}'")
        for state in STATES:
            if el.get(state):
                props += [f"stateName: '{state}'", f"stateValue: {q(expression(el.get(state)))}"]

        def body():
            self.count += 1
            self.block(f"template s{self.count}", [], lambda: self.children(el))

        self.block(f"actionelement {self.name(el, 'a')}", props, body)

    def el_input(self, el):
        props = [f"Attribute: {el.get('attr')}"] + self.common(el)
        if el.get("ph"):
            props.append(f"Placeholder: {q(el.get('ph'))}")
        if el.get("label"):
            props.append(f"AriaLabel: {q(el.get('label'))}")
        for key, prop in (("change", "OnChange"), ("enter", "OnEnterKeyPress"), ("leave", "OnLeave")):
            if el.get(key):
                props.append(f"{prop}: {action(el.get(key), self.module)}")
        for key, value in el.attrib.items():
            if key.startswith("x-"):
                props.append(f"{key[2:]}: {value}")
        self.line(f"textbox {self.name(el, 'in')} ({', '.join(props)})")

    def source(self, text):
        match = re.match(r"^(mf|nf):([\w.]+)(\(.*\))?$", text, re.S)
        if match:
            kind, target, args = match.groups()
            target = target if "." in target else f"{self.module}.{target}"
            return f"{'MICROFLOW' if kind == 'mf' else 'NANOFLOW'} {target}{args or ''}"
        return "DATABASE " + text[3:] if text.startswith("db:") else text

    def el_view(self, el):
        self.block(f"dataview {self.name(el, 'dv')}", [f"DataSource: {self.source(el.get('ds'))}"] + self.common(el), lambda: self.children(el))

    def el_list(self, el):
        props = [f"DataSource: {self.source(el.get('ds'))}", f"PageSize: {el.get('size', '100')}"] + self.common(el)
        self.block(f"listview {self.name(el, 'lv')}", props, lambda: self.children(el))

    def el_use(self, el):
        args = ", ".join(f"{k}: {v}" for k, v in el.attrib.items() if k not in ("s", "name"))
        target = el.get("s") if "." in el.get("s") else f"{self.module}.{el.get('s')}"
        self.line(f"snippetcall {self.name(el, 'sc')} (Snippet: {target}{', Params: {' + args + '}' if args else ''})")

    def el_placeholder(self, el):
        self.line(f"placeholder {el.get('name', 'Main')}")

    def el_behavior(self, el):
        props = []
        for key, prop in (("load", "onLoad"), ("interval", "onInterval"), ("escape", "onEscape"), ("onevent", "onEvent")):
            if el.get(key):
                props.append(f"{prop}: {action(el.get(key), self.module)}")
        if el.get("ms"):
            props.append(f"intervalMs: {el.get('ms')}")
        if el.get("event"):
            props.append(f"eventName: '{el.get('event')}'")
        if el.get("trap"):
            props.append("trapFocus: true")
        self.line(f"pagebehavior {self.name(el, 'pb')} ({', '.join(props)})")

    # ---- documents
    def document(self, el):
        self.count = 0
        full = el.get("name") if "." in el.get("name") else f"{self.module}.{el.get('name')}"
        doc = el.get("doc")
        if doc:
            self.line(f"/** {doc} */")
        folder = f" FOLDER '{el.get('folder')}'" if el.get("folder") else ""
        params = el.get("params")
        props = []
        if el.tag == "layout":
            self.block(f"CREATE OR MODIFY LAYOUT {full}{folder}", [f"layouttype: '{el.get('type', 'Responsive')}'", f"class: '{prefixed(el.get('class', 'app'))}'"], lambda: self.children(el))
        elif el.tag == "snippet":
            props = [f"Params: {{ {params} }}"] if params else []
            self.block(f"CREATE OR MODIFY SNIPPET {full}{folder}", props, lambda: self.children(el))
        else:
            props = [f"Title: {q(el.get('title'))}", f"Layout: {el.get('layout')}"]
            if el.get("url"):
                props.append(f"Url: '{el.get('url')}'")
            if params:
                props.append(f"Params: {{ {params} }}")
            if el.get("vars"):
                props.append(f"Variables: {{ {el.get('vars')} }}")
            if el.get("class"):
                props.append(f"Class: {q(prefixed(el.get('class')))}")
            self.block(f"CREATE OR MODIFY PAGE {full}{folder}", props, lambda: self.children(el))
        self.out[-1] += ";"
        if el.tag == "page":
            self.line(f"GRANT VIEW ON PAGE {full} TO {self.module}.\"Guest\";")
        self.line("")


def main(files):
    target = ROOT / "mdlsource/ui/generated"
    target.mkdir(exist_ok=True)
    for path in files or sorted((ROOT / "mdlsource/ui").glob("*.xml")):
        path = pathlib.Path(path)
        gen = Generator(MODULE)
        gen.out = ["mdl 1;", f"-- Generated by tools/ui2mdl.py from mdlsource/ui/{path.name}; edit the template, not this file.", ""]
        root = ET.fromstring(path.read_text())
        for doc in root:
            if isinstance(doc.tag, str):
                gen.document(doc)
        result = target / (path.stem + ".mdl")
        text = "\n".join(gen.out) + "\n"
        if not result.exists() or result.read_text() != text:
            result.write_text(text)
        print(result.relative_to(ROOT))


if __name__ == "__main__":
    main(sys.argv[1:])
