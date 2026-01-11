#!/usr/bin/env python3
"""CSV -> assets/products.json (Decap CMS format)

Usage:
  python tools/import_products_csv.py tools/products.csv

CSV headers (example):
  id,name,price,currency,tag,short,image,slug
"""
import csv
import json
import sys
from pathlib import Path

def main():
    if len(sys.argv) < 2:
        print("Usage: python tools/import_products_csv.py <csv_path>")
        sys.exit(1)

    csv_path = Path(sys.argv[1])
    if not csv_path.exists():
        print(f"CSV not found: {csv_path}")
        sys.exit(1)

    rows = []
    with csv_path.open(newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for r in reader:
            # Basic cleanups
            r["price"] = float(str(r.get("price","0")).replace(",", ".") or 0)
            r["currency"] = (r.get("currency") or "EUR").strip()
            rows.append({
                "id": (r.get("id") or "").strip(),
                "name": (r.get("name") or "").strip(),
                "price": r["price"],
                "currency": r["currency"],
                "tag": (r.get("tag") or "").strip(),
                "short": (r.get("short") or "").strip(),
                "image": (r.get("image") or "").strip(),
                "slug": (r.get("slug") or "").strip(),
            })

    out_path = Path("assets/products.json")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps({"products": rows}, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f"✅ Wrote {len(rows)} products to {out_path}")

if __name__ == "__main__":
    main()
