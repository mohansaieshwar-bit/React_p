import json
import re
from pathlib import Path

import kagglehub
import pandas as pd


def find_first_csv(folder: Path) -> Path:
    csv_files = list(folder.rglob("*.csv"))
    if not csv_files:
        raise FileNotFoundError("No CSV file found in the downloaded dataset folder.")
    return csv_files[0]


def pick_column(columns, candidates):
    normalized = {str(col).strip().lower(): col for col in columns}

    for candidate in candidates:
        candidate_lower = candidate.lower()
        if candidate_lower in normalized:
            return normalized[candidate_lower]

    for col in columns:
        col_lower = str(col).strip().lower()
        for candidate in candidates:
            if candidate.lower() in col_lower:
                return col

    return None


def clean_text(value, fallback=""):
    if pd.isna(value):
        return fallback
    text = str(value).strip()
    return text if text else fallback


def clean_price(value, fallback=49.99):
    if pd.isna(value):
        return fallback

    text = str(value)
    text = re.sub(r"[^0-9.]", "", text)

    try:
        return round(float(text), 2)
    except Exception:
        return fallback


def clean_rating(value, fallback=4.0):
    if pd.isna(value):
        return fallback

    try:
        rating = float(value)
        rating = max(0, min(5, rating))
        return round(rating, 1)
    except Exception:
        return fallback


def clean_image(value):
    if pd.isna(value):
        return ""

    text = str(value).strip()
    if text.startswith("http"):
        return text

    # Parse JSON array format like "['url1', 'url2']"
    try:
        # Remove outer quotes and brackets if present
        cleaned = re.sub(r"^[\'\"]\[|\][\'\"]$", "", text)
        urls = [u.strip().strip('\'"') for u in cleaned.split(',')]
        for url in urls:
            if url.startswith('https://'):
                return url
    except:
        pass

    # Fallback regex extract first https URL
    match = re.search(r'https?://[^\s,\]\'\"]+', text)
    return match.group(0) if match else ""


def clean_date(value, index):
    if pd.isna(value):
        return f"2026-03-{(index % 28) + 1:02d}"

    try:
        return pd.to_datetime(value).strftime("%Y-%m-%d")
    except Exception:
        return f"2026-03-{(index % 28) + 1:02d}"


def build_products(df: pd.DataFrame, limit: int = 240):
    columns = list(df.columns)
    print("Columns found in dataset:")
    for col in columns:
        print("-", col)

    title_col = pick_column(columns, ["name", "title", "product_name", "product title", "productname"])
    price_col = pick_column(columns, ["price", "current_price", "selling_price", "sale_price"])
    category_col = pick_column(columns, ["category", "product_type", "type", "department", "product category"])
    image_col = pick_column(columns, ["image", "image_url", "img", "thumbnail", "picture", "product_url"])
    rating_col = pick_column(columns, ["rating", "stars", "review_rating", "average_rating"])
    date_col = pick_column(columns, ["createdat", "created_at", "date", "scraped_at", "timestamp", "published_at"])

    print("\nMatched columns:")
    print("title_col =", title_col)
    print("price_col =", price_col)
    print("category_col =", category_col)
    print("image_col =", image_col)
    print("rating_col =", rating_col)
    print("date_col =", date_col)

    products = []

    for idx, (_, row) in enumerate(df.head(limit).iterrows()):
        title = clean_text(row[title_col], f"Product {idx + 1}") if title_col else f"Product {idx + 1}"
        price = clean_price(row[price_col], 49.99 + (idx % 10) * 5) if price_col else round(49.99 + (idx % 10) * 5, 2)
        category = clean_text(row[category_col], "Other") if category_col else "Other"
        image = clean_image(row[image_col]) if image_col else ""
        rating = clean_rating(row[rating_col], 4.0) if rating_col else 4.0
        created_at = clean_date(row[date_col], idx) if date_col else clean_date(None, idx)

        products.append(
            {
                "id": idx + 1,
                "title": title,
                "price": price,
                "category": category,
                "rating": rating,
                "image": image,
                "createdAt": created_at,
            }
        )

    return products


def write_js(products, output_path: Path):
    categories = sorted({item["category"] for item in products if item["category"]})

    js_text = "export const categories = "
    js_text += json.dumps(categories, ensure_ascii=False, indent=2)
    js_text += ";\n\nexport const products = "
    js_text += json.dumps(products, ensure_ascii=False, indent=2)
    js_text += ";\n"

    output_path.write_text(js_text, encoding="utf-8")


def main():
    dataset_path = kagglehub.dataset_download(
        "trainingdatapro/asos-e-commerce-dataset-30845-products"
    )

    dataset_folder = Path(dataset_path)
    print("Downloaded dataset path:", dataset_folder)

    csv_path = find_first_csv(dataset_folder)
    print("Using CSV file:", csv_path)

    df = pd.read_csv(csv_path)
    products = build_products(df, limit=250)

    output_file = Path("src/data.js")
    write_js(products, output_file)

    print(f"\nCreated {output_file} with {len(products)} products.")


if __name__ == "__main__":
    main()