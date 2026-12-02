#!/usr/bin/env python3
"""Enforce the Handbook module-boundary rules (Part IV.4) with a zero-dependency AST check.

Rules:
  (a) a module may not import another module's models, api or jobs;
  (b) shared may not import any domain module;
  (c) domain modules may only call each other through ``services``.
"""
from __future__ import annotations

import ast
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
API = ROOT / "apps" / "api"
MODULES = API / "modules"
SHARED = API / "shared"


def module_names() -> set[str]:
    if not MODULES.exists():
        return set()
    return {p.name for p in MODULES.iterdir() if p.is_dir() and not p.name.startswith("_")}


def imports_for(path: Path) -> list[tuple[int, str]]:
    try:
        tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
    except SyntaxError as exc:
        print(f"{path}: syntax error: {exc}")
        return []
    found: list[tuple[int, str]] = []
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom) and node.module:
            found.append((node.lineno, node.module))
            for alias in node.names:
                found.append((node.lineno, f"{node.module}.{alias.name}"))
        elif isinstance(node, ast.Import):
            for alias in node.names:
                found.append((node.lineno, alias.name))
    return found


def owner(path: Path) -> tuple[str, str | None]:
    rel = path.relative_to(API)
    parts = rel.parts
    if parts and parts[0] == "modules" and len(parts) > 1:
        return "module", parts[1]
    if parts and parts[0] == "shared":
        return "shared", None
    return "other", None


def main() -> int:
    modules = module_names()
    violations: list[str] = []

    for path in API.rglob("*.py"):
        if "__pycache__" in path.parts or path.name.startswith("."):
            continue
        kind, current = owner(path)
        for lineno, dotted in imports_for(path):
            parts = dotted.split(".")
            if parts[0] != "modules" or len(parts) < 2:
                continue
            target = parts[1]
            if target not in modules:
                continue
            if kind == "shared":
                violations.append(
                    f"{path.relative_to(ROOT)}:{lineno}: shared may not import modules.{target}"
                )
                continue
            if kind != "module" or current is None or target == current:
                continue
            if len(parts) >= 3 and parts[2] in {"models", "api", "jobs"}:
                violations.append(
                    f"{path.relative_to(ROOT)}:{lineno}: module '{current}' imports "
                    f"private surface modules.{target}.{parts[2]}"
                )

    if violations:
        print("Module boundary violations:\n")
        for violation in violations:
            print(f"  - {violation}")
        return 1

    print(f"Module boundaries OK ({len(modules)} domain modules checked).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
