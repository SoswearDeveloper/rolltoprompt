import unittest

from rolltoprompt.engine import BEAT, H, W, Token, to_prompt, tokenize


def blob(x: int, y: int, size: int = 6) -> bytes:
    px = bytearray(W * H)
    for j in range(y, min(y + size, H)):
        for i in range(x, min(x + size, W)):
            px[j * W + i] = 255
    return bytes(px)


class EngineTest(unittest.TestCase):
    def test_still_frames_are_mmm(self):
        frames = [bytes(W * H)] * (BEAT * 3 + 1)
        self.assertEqual([t.sound for t in tokenize(frames)], ["mmm"] * 3)

    def test_motion_direction(self):
        right = [blob(2 + 4 * k, 10) for k in range(BEAT + 1)]
        up = [blob(20, 20 - 4 * k) for k in range(BEAT + 1)]
        self.assertIn(next(tokenize(right)).sound, {"hrrnk", "ghhk", "BRRAP"})
        self.assertIn(next(tokenize(up)).sound, {"nngh", "hup", "KAAH"})

    def test_deterministic(self):
        frames = [blob((3 * k) % 40, (5 * k) % 20) for k in range(41)]
        self.assertEqual(list(tokenize(frames)), list(tokenize(frames)))

    def test_prompt_collapsing(self):
        toks = [Token(0, s, 0) for s in ["ghhk", "ghhk", "mmm", "mmm", "mmm", "WHAP"]]
        self.assertEqual(to_prompt(toks), "ghhk-ghhk mmmmmmmmm WHAP")
        self.assertEqual(to_prompt([Token(0, "skrrt", 0)] * 6), "skrrt-skrrt-skrrt-skrrt!!")


if __name__ == "__main__":
    unittest.main()
