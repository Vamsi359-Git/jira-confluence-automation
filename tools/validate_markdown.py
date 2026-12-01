import argparse
import os
import re
import sys
from pathlib import Path


SKIP_DIRECTORIES = {
    ".git",
    ".venv",
    "__pycache__",
    ".pytest_cache",
    "node_modules",
}
GENERATED_REPORT_NAMES = {"markdown-validation-report.md"}
FENCE_PATTERN = re.compile(r"^\s{0,3}(`{3,}|~{3,})(.*)$")
HEADING_PATTERN = re.compile(r"^\s{0,3}(#{1,6})(?:[ \t]+|$)")


def markdown_files(root: Path, output: Path) -> list[Path]:
    files = []
    for current, directories, filenames in os.walk(root):
        directories[:] = sorted(
            name for name in directories if name.lower() not in SKIP_DIRECTORIES
        )
        current_path = Path(current)
        for filename in filenames:
            path = current_path / filename
            if path.suffix.lower() != ".md":
                continue
            if filename.lower() in GENERATED_REPORT_NAMES or path.resolve() == output:
                continue
            files.append(path)
    return sorted(files, key=lambda path: path.relative_to(root).as_posix().lower())


def requires_level_one_heading(path: Path, root: Path, first_line: str) -> bool:
    relative = path.relative_to(root)
    if relative.parts[0].lower() == "instructions":
        return False
    if path.name.lower() == "copilot-instructions.md":
        return False
    if path.name.lower().endswith((".agent.md", ".prompt.md")):
        return False
    return not first_line.strip() == "---"


def check_file(path: Path, root: Path) -> list[tuple[int, str, str]]:
    lines = path.read_text(encoding="utf-8").splitlines()
    findings = []
    headings = []
    in_fence = False
    fence_character = ""
    fence_length = 0
    fence_open_line = 0

    for index, line in enumerate(lines):
        line_number = index + 1
        fence_match = FENCE_PATTERN.match(line)

        if in_fence:
            if fence_match:
                marker = fence_match.group(1)
                rest = fence_match.group(2)
                if (
                    marker[0] == fence_character
                    and len(marker) >= fence_length
                    and not rest.strip()
                ):
                    in_fence = False
                    if line.endswith((" ", "\t")):
                        findings.append(
                            (line_number, "Trailing whitespace", "Remove trailing whitespace.")
                        )
            continue

        if line.endswith((" ", "\t")):
            findings.append(
                (line_number, "Trailing whitespace", "Remove trailing whitespace.")
            )

        if fence_match:
            marker = fence_match.group(1)
            info = fence_match.group(2)
            if marker[0] == "`" and "`" in info:
                continue
            in_fence = True
            fence_character = marker[0]
            fence_length = len(marker)
            fence_open_line = line_number
            continue

        heading_match = HEADING_PATTERN.match(line)
        if heading_match:
            level = len(heading_match.group(1))
            headings.append((line_number, level))
            if index > 0 and lines[index - 1].strip():
                findings.append(
                    (line_number, "Heading spacing", "Add a blank line before the heading.")
                )
            if index + 1 < len(lines) and lines[index + 1].strip():
                findings.append(
                    (line_number, "Heading spacing", "Add a blank line after the heading.")
                )

    if in_fence:
        findings.append(
            (fence_open_line, "Fenced code block", "Code fence is not closed.")
        )

    for previous, current in zip(headings, headings[1:]):
        previous_line, previous_level = previous
        current_line, current_level = current
        if current_level > previous_level + 1:
            findings.append(
                (
                    current_line,
                    "Heading hierarchy",
                    f"Heading level jumps from H{previous_level} to H{current_level}.",
                )
            )

    first_line = lines[0] if lines else ""
    if requires_level_one_heading(path, root, first_line):
        first_nonblank = next(
            (index for index, line in enumerate(lines) if line.strip()), None
        )
        if first_nonblank is None or not re.match(r"^\s{0,3}#\s+\S", lines[first_nonblank]):
            line_number = first_nonblank + 1 if first_nonblank is not None else 1
            findings.append(
                (
                    line_number,
                    "Document title",
                    "Start the document with a level-one heading.",
                )
            )

    return sorted(findings, key=lambda finding: (finding[0], finding[1], finding[2]))


def markdown_cell(value: str) -> str:
    return str(value).replace("|", r"\|").replace("\n", " ")


def write_report(
    output: Path,
    root: Path,
    files: list[Path],
    results: dict[Path, list[tuple[int, str, str]]],
) -> int:
    finding_count = sum(len(file_findings) for file_findings in results.values())
    rows = [
        "# Markdown Formatting Validation",
        "",
        f"- Files checked: {len(files)}",
        f"- Findings: {finding_count}",
        "",
        "| File | Line | Check | Finding |",
        "| --- | ---: | --- | --- |",
    ]

    if finding_count:
        for path in files:
            relative = path.relative_to(root).as_posix()
            for line, check, message in results[path]:
                rows.append(
                    f"| `{markdown_cell(relative)}` | {line} | "
                    f"{markdown_cell(check)} | {markdown_cell(message)} |"
                )
    else:
        rows.append("| — | — | — | No findings. |")

    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text("\n".join(rows) + "\n", encoding="utf-8")
    return finding_count


def parse_args() -> argparse.Namespace:
    default_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(
        description="Check Markdown formatting one file at a time."
    )
    parser.add_argument(
        "--root",
        type=Path,
        default=default_root,
        help="Project root to scan (defaults to this script's repository).",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("markdown-validation-report.md"),
        help="Report path, absolute or relative to --root.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    root = args.root.resolve()
    output = args.output.resolve() if args.output.is_absolute() else root / args.output
    if not root.is_dir():
        print(f"Error: project root does not exist: {root}", file=sys.stderr)
        return 2

    files = markdown_files(root, output)
    results = {path: check_file(path, root) for path in files}
    finding_count = write_report(output, root, files, results)
    print(f"Checked {len(files)} Markdown files; found {finding_count} formatting issues.")
    print(f"Report: {output}")
    return 1 if finding_count else 0


if __name__ == "__main__":
    raise SystemExit(main())
