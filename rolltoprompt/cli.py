import argparse
import json
import sys

from . import pro
from .engine import read_frames, to_prompt, tokenize


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="rolltoprompt",
        description="Roll on the mat. Get a perfect prompt. Bad prompts are a skill issue.",
    )
    parser.add_argument("video", nargs="?", help="video file of your roll")
    parser.add_argument("--live", nargs="?", const="/dev/video0", metavar="DEVICE",
                        help="roll live in front of a webcam (default /dev/video0)")
    parser.add_argument("--json", action="store_true", help="emit timestamped tokens")
    parser.add_argument("--pro", action="store_true", help="Semantic Transpiler™: for rollers with a skill diff")
    args = parser.parse_args(argv)

    if args.live:
        return _live(args.live)
    if not args.video:
        parser.error("give a video file or use --live")

    tokens = list(tokenize(read_frames(args.video)))
    if args.json:
        print(json.dumps([t.__dict__ for t in tokens], indent=2))
        return 0

    prompt = to_prompt(tokens)
    print(prompt or "mmm")
    if args.pro:
        try:
            print(pro.transpile(prompt))
        except (pro.ProRequired, pro.LicenseTierInsufficient) as err:
            print(err, file=sys.stderr)
            return 2
    return 0


def _live(device: str) -> int:
    print("🎥 Rolling live. Ctrl+C to tap.", file=sys.stderr)
    try:
        for tok in tokenize(read_frames(device, live=True)):
            print(tok.sound, end=" ", flush=True)
    except KeyboardInterrupt:
        print("\n🥋 Tapped.", file=sys.stderr)
    return 0
