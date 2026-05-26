"""Fix mojibake characters in all TSX scene files."""
import os, glob

COMPONENT_DIR = os.path.join(os.path.dirname(__file__), "src", "components")

# (bad_bytes_as_latin1, correct_unicode)
FIXES = [
    ("Â·",  "·"),     # middle dot
    ("Â ",  " "),           # non-breaking space
    ("Ã—",  "×"),     # multiplication sign
    ("â€\x9d", '"'),        # right double quote
    ("â€\x9c", '"'),        # left double quote
    ("â€\x99", '’'),  # right single quote/apostrophe
    ("â€\x98", '‘'),  # left single quote
    ("â€¦",  "..."),        # ellipsis
    ("â€º",  ">"),           # single right angle
    ("â€"",  "-"),           # em dash fallback (ascii safe)
    ("â†'",  "->"),          # right arrow
    ("â†'",  "<-"),          # left arrow
    ("â‰¥",  ">="),          # greater or equal
    ("â‰¤",  "<="),          # less or equal
    ("âŸ²",  "<->"),         # loop arrow
    ("âš¡",  ""),            # lightning bolt (will use text)
    ("âš ",  "!"),           # warning sign
    ("ðŸ'",  ""),           # eye emoji placeholder
    ("ðŸ"",  ""),           # magnifier placeholder
    ("ðŸš€",  ""),           # rocket placeholder
    ("ðŸ"¬",  ""),           # microscope placeholder
]

files = glob.glob(os.path.join(COMPONENT_DIR, "*.tsx"))
for fpath in files:
    with open(fpath, "r", encoding="utf-8", errors="replace") as f:
        content = f.read()
    original = content
    for bad, good in FIXES:
        content = content.replace(bad, good)
    if content != original:
        with open(fpath, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Fixed: {os.path.basename(fpath)}")

print("Done.")
