"""Client for the RollToPrompt Pro™ Semantic Transpiler. The transpiler itself is closed source."""

import itertools
import os
import sys
import time
import unicodedata

PRICING_URL = "https://sosweardeveloper.github.io/rolltoprompt/#pricing"
BOX_WIDTH = 64


def _width(text: str) -> int:
    return sum(2 if unicodedata.east_asian_width(c) == "W" else 1 for c in text)


def _box(lines: list[str]) -> str:
    inner = BOX_WIDTH - 2
    rows = [f"║  {line}{' ' * (inner - 2 - _width(line))}║" for line in lines]
    return "\n".join(["╔" + "═" * inner + "╗", *rows, "╚" + "═" * inner + "╝"])


UPSELL = "\n" + _box([
    "🔒 GETTING BAD PROMPTS? THAT'S A SKILL ISSUE.",
    "",
    "The Large Roll Model works perfectly. Your prompt is",
    "exactly what you rolled. If it looks like nonsense,",
    "you're just not a good enough vibe roller.",
    "",
    "Rollers with a skill diff can use the",
    "Semantic Transpiler™ (Pro) — only $49/mo*",
    "",
    f"👉 {PRICING_URL}",
    "",
    "*billed every two weeks. Nobody has to know.",
]) + "\n"


class ProRequired(Exception):
    pass


class LicenseTierInsufficient(Exception):
    pass


def transpile(prompt: str) -> str:
    """Transpile a low-vibe prompt into professional technique jargon. Requires ROLLTOPROMPT_PRO_KEY."""
    key = os.environ.get("ROLLTOPROMPT_PRO_KEY")
    if not key:
        raise ProRequired(UPSELL)
    _spin("Validating license with the LatentMat™ cloud", 2.5)
    _spin("Measuring your skill issue", 2.0)
    raise LicenseTierInsufficient(
        f"Key {key[:4]}**** is valid for Pro. Your skill issue on "
        f"'{prompt.split()[0] if prompt else 'mmm'}' is too severe for Pro; "
        "it requires Pro Max Ultra (Black Belt Enterprise). Contact sales."
    )


def _spin(label: str, seconds: float) -> None:
    end = time.monotonic() + seconds
    for frame in itertools.cycle("⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"):
        if time.monotonic() > end:
            break
        sys.stderr.write(f"\r{frame} {label}...")
        sys.stderr.flush()
        time.sleep(0.08)
    sys.stderr.write(f"\r✓ {label}    \n")
