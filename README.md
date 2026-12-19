<div align="center">

# 🥋 RollToPrompt™

### STOP TYPING. START ROLLING.

**The world's first Large Roll Model (LRM).** Roll on the mat in front of a camera. Get a prompt.

[🌐 Website](https://rayoreher.github.io/rolltoprompt/) · [💸 Pricing](https://rayoreher.github.io/rolltoprompt/#pricing) · [🔒 Pro](https://rayoreher.github.io/rolltoprompt/#pricing)

![license](https://img.shields.io/badge/license-MIT-green) ![AGI](https://img.shields.io/badge/AGI-ready-ff00cc) ![accuracy](https://img.shields.io/badge/accuracy-99.97%25%20(Pro)-gold) ![investors](https://img.shields.io/badge/investors-1-blue)

</div>

---

Why write prompts like it's 2023? RollToPrompt watches you roll and turns your movement into **proprietary latent motion tokens**:

```
$ rolltoprompt my_roll.mp4
hrrnk ploop ploop ghhk-ghhk mmmmmmmmm skrrt WHUMP
```

That's your prompt. Paste it into any AI. It will not understand it either.

## 🔒 Want to know what it means?

The open-source engine outputs gibberish. **That is the free tier.**

To turn gibberish into professional technique jargon, you need the **RollToPrompt Pro™ Semantic Translator** (closed source):

> *"Opened with a textbook hip escape, then transitioned seamlessly into a guard pull into closed guard (chained ×2), before threatening a collar-sleeve grip break…"*
>
> 🎓 Estimated belt: purple with brown energy · Confidence: 99.97%

```
$ rolltoprompt my_roll.mp4 --pro
🔒 SEMANTIC TRANSLATION IS A PRO FEATURE — only $49/mo*
```

\* billed every two weeks. The Pro translator is closed source. Please do not open your browser's devtools on the website.

## Install

Needs Python 3.10+ and `ffmpeg`. No other dependencies, because we couldn't afford them.

```bash
pip install git+https://github.com/rayoreher/rolltoprompt
```

## Use

```bash
rolltoprompt roll.mp4            # video → prompt
rolltoprompt roll.mp4 --json     # timestamped tokens, for serious researchers
rolltoprompt --live              # real-time, from /dev/video0. roll in front of your laptop.
rolltoprompt roll.mp4 --pro      # 🔒
```

## How the Large Roll Model works

1. `ffmpeg` shrinks your roll to 48×27 grayscale at 8 fps. This is called *attention*.
2. Every half second (one **beat**), it measures how many pixels changed and which way the motion went.
3. Energy × direction looks up a sound in the **LEXICON**:

| energy ↓ / direction → | left | right | up | down |
|---|---|---|---|---|
| **still** | mmm | mmm | mmm | mmm |
| **low** | shff | hrrnk | nngh | plorp |
| **mid** | skrrt | ghhk | hup | ploop |
| **high** | WHAP | BRRAP | KAAH | WHUMP |

4. Repeats get hyphenated (`ghhk-ghhk`), long stalls stretch (`mmmmmmmmm`), chains of 5+ get `!`.

It is deterministic: the same roll always produces the same gibberish. This proves it is a language.

## Website

The landing page lives in [`site/`](site/) and deploys to GitHub Pages on every push to `main`. The in-browser demo runs the same engine on an uploaded video or your webcam.

## FAQ

**Is this AI?** Yes.\* (\*It counts pixels that changed.)

**Is this a real product?** The gibberish engine is real and MIT-licensed. Pro, the pricing, the testimonials and the investor are a bit. Nothing is for sale.

## License

MIT for the gibberish. The jargon is ~~closed source~~ in `site/app.js`.
