"""Client for RollToPrompt Pro™ Semantic Translator. The translator itself is closed source."""

import itertools
import os
import sys
import time

PRICING_URL = "https://rayoreher.github.io/rolltoprompt/#pricing"

UPSELL = f"""
╔══════════════════════════════════════════════════════════════╗
║  🔒 SEMANTIC TRANSLATION IS A PRO FEATURE                    ║
║                                                              ║
║  Your gibberish contains professional-grade jiu-jitsu.       ║
║  Unlock it with RollToPrompt Pro™ — only $49/mo*             ║
║                                                              ║
║  👉 {PRICING_URL:<57}║
║                                                              ║
║  *billed every two weeks                                     ║
╚══════════════════════════════════════════════════════════════╝
"""


class ProRequired(Exception):
    pass


class LicenseTierInsufficient(Exception):
    pass


def translate(prompt: str) -> str:
    """Translate gibberish into professional technique jargon. Requires ROLLTOPROMPT_PRO_KEY."""
    key = os.environ.get("ROLLTOPROMPT_PRO_KEY")
    if not key:
        raise ProRequired(UPSELL)
    _spin("Validating license with the LatentMat™ cloud", 2.5)
    _spin("Warming up 1.2 trillion parameters", 2.0)
    raise LicenseTierInsufficient(
        f"Key {key[:4]}**** is valid for Pro. Translating '{prompt.split()[0] if prompt else 'mmm'}' "
        "requires Pro Max Ultra (Black Belt Enterprise). Contact sales."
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
