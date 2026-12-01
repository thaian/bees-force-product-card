#!/usr/bin/env python3
"""Stub: copy from donizete-variant-attrs/scripts/export-donizete-variant-csv.py when plugging a partner.

Writes data/partner-portfolio-produtos.csv + runs build-catalog-embed.py.
Rename this folder to {slug}-variant-attrs and replace VARIANT_SHELL_* globals with {SLUG}_*.
"""
from __future__ import annotations

import sys


def main() -> None:
    print(
        "Nenhum export configurado no shell agnóstico.\n"
        "Para um parceiro real:\n"
        "  1. Duplique variant-attrs-shell/ → {slug}-variant-attrs/\n"
        "  2. Copie scripts/export-donizete-variant-csv.py e adapte caminhos/workbooks\n"
        "  3. Atualize variant-shell-portfolio-tasks-data.js com SKUs reais\n"
        "Referência: skills/partner-catalog-variant-attrs/",
        file=sys.stderr,
    )
    sys.exit(2)


if __name__ == "__main__":
    main()