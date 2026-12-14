#!/usr/bin/env python3
"""Wrap one Luau file as a Script/LocalScript/ModuleScript in an .rbxmx (XML model).

Usage: python make_rbxmx.py <in.luau> <out.rbxmx> <Name> [ClassName]
ClassName defaults to ModuleScript. Source goes in a CDATA block, so it is exact.
"""
import sys
import uuid

def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    src_path, out_path, name = sys.argv[1:4]
    cls = sys.argv[4] if len(sys.argv) > 4 else "ModuleScript"
    if cls not in ("Script", "LocalScript", "ModuleScript"):
        sys.exit("ClassName must be Script, LocalScript or ModuleScript")
    with open(src_path, "r", encoding="utf-8") as f:
        source = f.read()
    if "]]>" in source:
        source = source.replace("]]>", "]]]]><![CDATA[>")  # split the CDATA terminator
    name_xml = name.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    xml = (
        '<roblox version="4">\n'
        f'  <Item class="{cls}" referent="RBX{uuid.uuid4().hex.upper()}">\n'
        "    <Properties>\n"
        f'      <string name="Name">{name_xml}</string>\n'
        f'      <ProtectedString name="Source"><![CDATA[{source}]]></ProtectedString>\n'
        "    </Properties>\n"
        "  </Item>\n"
        "</roblox>\n"
    )
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(xml)
    print(f"wrote {out_path} ({len(source)} chars of source)")

if __name__ == "__main__":
    main()
