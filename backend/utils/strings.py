'''
This module contains helper functions for parsing the Gemini LLM API responses into a list of strings
It simply uses the standard JSON library in Python STL to strip characters in a markdown block that LLMs are instructed to return
'''

import json


def parse_markdown_json_block(md_string: str) -> list[str]:
    try:
        stripped = md_string.strip().removeprefix(
            "```json").removesuffix("```").strip()
        return json.loads(stripped)
    except Exception as e:
        return []
