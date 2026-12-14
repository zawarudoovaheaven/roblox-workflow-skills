"""Export the workflow files to a directory of your choice."""
import argparse
from pathlib import Path
from shutil import copytree


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    destination = parser.parse_args().destination.expanduser().resolve()
    root = Path(__file__).resolve().parent
    if destination == root or root in destination.parents:
        parser.error("choose a destination outside this repository")
    destination.mkdir(parents=True, exist_ok=True)
    for name in ("skills", "vendor", "commands", "examples"):
        output = destination / name
        if output.exists() or output.is_symlink():
            print(f"Skipped {output}: already exists")
            continue
        copytree(root / name, output)
        print(f"Copied {output}")


if __name__ == "__main__":
    main()
