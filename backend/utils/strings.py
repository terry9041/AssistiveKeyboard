import json


def parse_markdown_json_block(md_string: str) -> list[str]:
    stripped = md_string.strip().removeprefix(
        "```json").removesuffix("```").strip()
    return json.loads(stripped)
