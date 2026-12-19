"""The open-source Large Roll Model: turns grappling motion into proprietary latent motion tokens."""

import subprocess
from dataclasses import dataclass
from typing import Iterable, Iterator

W, H = 48, 27
FPS = 8
BEAT = 4
NOISE = 12

ENERGY_LEVELS = ((0.004, "still"), (0.02, "low"), (0.06, "mid"), (float("inf"), "high"))

LEXICON = {
    ("low", "left"): "shff",
    ("low", "right"): "hrrnk",
    ("low", "up"): "nngh",
    ("low", "down"): "plorp",
    ("mid", "left"): "skrrt",
    ("mid", "right"): "ghhk",
    ("mid", "up"): "hup",
    ("mid", "down"): "ploop",
    ("high", "left"): "WHAP",
    ("high", "right"): "BRRAP",
    ("high", "up"): "KAAH",
    ("high", "down"): "WHUMP",
}


@dataclass(frozen=True)
class Token:
    """One beat of rolling, rendered as a sound."""

    t: float
    sound: str
    energy: float


def read_frames(source: str, live: bool = False) -> Iterator[bytes]:
    """Yield W*H grayscale frames at FPS from a video file, or from a webcam device when live."""
    cmd = ["ffmpeg", "-loglevel", "error"]
    cmd += ["-f", "v4l2", "-i", source] if live else ["-i", source]
    cmd += ["-vf", f"fps={FPS},scale={W}:{H}", "-pix_fmt", "gray", "-f", "rawvideo", "-"]
    size = W * H
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as proc:
        assert proc.stdout is not None
        while True:
            chunk = proc.stdout.read(size)
            if len(chunk) < size:
                break
            yield chunk


def _motion(prev: bytes, cur: bytes) -> tuple[float, tuple[float, float] | None]:
    total = sx = sy = 0
    for i, (a, b) in enumerate(zip(prev, cur)):
        d = abs(a - b)
        if d > NOISE:
            total += d
            sx += d * (i % W)
            sy += d * (i // W)
    if not total:
        return 0.0, None
    return total / (W * H * 255), (sx / total, sy / total)


def _sound(energy: float, start: tuple[float, float] | None, end: tuple[float, float] | None) -> str:
    level = next(name for limit, name in ENERGY_LEVELS if energy < limit)
    if level == "still":
        return "mmm"
    if start is None or end is None or start == end:
        direction = "down"
    else:
        dx, dy = end[0] - start[0], end[1] - start[1]
        direction = ("right" if dx > 0 else "left") if abs(dx) > abs(dy) else ("down" if dy > 0 else "up")
    return LEXICON[(level, direction)]


def tokenize(frames: Iterable[bytes]) -> Iterator[Token]:
    """Group frames into beats and yield one Token per beat."""
    prev = None
    beat: list[tuple[float, tuple[float, float] | None]] = []
    n = 0
    for frame in frames:
        if prev is not None:
            beat.append(_motion(prev, frame))
            if len(beat) == BEAT:
                energy = sum(e for e, _ in beat) / BEAT
                centroids = [c for _, c in beat if c is not None]
                start, end = (centroids[0], centroids[-1]) if centroids else (None, None)
                yield Token(t=(n - BEAT) / FPS, sound=_sound(energy, start, end), energy=energy)
                beat = []
        prev = frame
        n += 1


def to_prompt(tokens: Iterable[Token]) -> str:
    """Collapse a token stream into a prompt: repeats hyphenate, stalls stretch."""
    words: list[str] = []
    run: list[str] = []
    for tok in tokens:
        if run and tok.sound == run[-1]:
            run.append(tok.sound)
            continue
        if run:
            words.append(_join(run))
        run = [tok.sound]
    if run:
        words.append(_join(run))
    return " ".join(words)


def _join(run: list[str]) -> str:
    if run[0] == "mmm":
        return "m" * min(3 + 2 * len(run), 24)
    return "-".join(run[:4]) + ("!" * (len(run) - 4) if len(run) > 4 else "")
