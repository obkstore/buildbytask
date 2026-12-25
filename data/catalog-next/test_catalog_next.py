from pathlib import Path
import csv
import re
ROOT = Path(__file__).parent
def test_catalog_csv_encoding_and_numeric_fields():
    files = sorted(ROOT.glob("*.csv"))
    assert files
    for path in files:
        raw = path.read_bytes()
        assert raw.startswith(b"\xef\xbb\xbf"), f"{path.name} is missing a UTF-8 BOM"
        text = raw.decode("utf-8-sig")
        assert "\ufffd" not in text, f"{path.name} contains U+FFFD"
        reader = csv.DictReader(text.splitlines())
        for row in reader:
            assert len(row) == len(reader.fieldnames)
            for field in ("ram_gb", "storage_gb", "display_in", "cooler_height_mm"):
                if field in row and row[field]:
                    assert re.fullmatch(r"\d+(?:\.\d+)?", row[field])
if __name__ == "__main__":
    test_catalog_csv_encoding_and_numeric_fields()
    print("catalog-next encoding and numeric test passed")
