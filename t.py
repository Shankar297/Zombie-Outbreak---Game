from pathlib import Path

# Change this to your root folder
ROOT_FOLDER = r"C:\Users\Personal\Desktop\APPS\DrawingApp\images"

def rename_svg_files(folder):
    svg_files = sorted(folder.glob("*.svg"), key=lambda f: f.name.lower())

    if not svg_files:
        return

    print(f"\nProcessing: {folder}")

    # Step 1: Rename to temporary names to avoid conflicts
    temp_files = []
    for i, file in enumerate(svg_files):
        temp_name = folder / f"__temp__{i}.svg"
        file.rename(temp_name)
        temp_files.append(temp_name)

    # Step 2: Rename to sequential numbers
    for index, temp_file in enumerate(temp_files, start=1):
        new_name = folder / f"{index}.svg"
        temp_file.rename(new_name)
        print(f"{temp_file.name} -> {new_name.name}")


def main():
    root = Path(ROOT_FOLDER)

    # Process every folder recursively
    for folder in sorted(root.rglob("*")):
        if folder.is_dir():
            rename_svg_files(folder)

    # Also process root itself
    rename_svg_files(root)


if __name__ == "__main__":
    main()