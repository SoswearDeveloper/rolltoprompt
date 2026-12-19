<div align="center">

# 🥋 RollToPrompt™

### STOP TYPING. START ROLLING.

**The world's first Large Roll Model (LRM).** Roll on the mat in front of a camera. Get a perfect prompt.*

<sub>*if you're good</sub>

[🌐 Website](https://sosweardeveloper.github.io/rolltoprompt/) · [💸 Pricing](https://sosweardeveloper.github.io/rolltoprompt/#pricing) · [🔒 Pro](https://sosweardeveloper.github.io/rolltoprompt/#pricing)

![license](https://img.shields.io/badge/license-MIT-green) ![AGI](https://img.shields.io/badge/AGI-ready-ff00cc) ![accuracy](https://img.shields.io/badge/accuracy-99.97%25%20(Pro)-gold) ![investors](https://img.shields.io/badge/investors-1-blue)

</div>

---

Why write prompts like it's 2023? RollToPrompt watches you roll and turns your movement into a **perfect prompt**:

```
$ rolltoprompt my_roll.mp4
hrrnk ploop ploop ghhk-ghhk mmmmmmmmm skrrt WHUMP
```

That's your prompt. It is exactly what you rolled. The Large Roll Model is fully functional and has never been wrong.

## 🤔 My prompt looks like gibberish

That's a skill issue. You're just not a good enough vibe roller yet. Elite vibe rollers get flawless prompts on the free tier every time.

For rollers with a skill diff, there's the **RollToPrompt Pro™ Semantic Transpiler** (closed source). It transpiles what you rolled into what you meant to roll:

> *"Opened with a textbook hip escape, then transitioned seamlessly into a guard pull into closed guard (chained ×2), before threatening a collar-sleeve grip break…"*
>
> 🎓 Estimated belt: purple with brown energy · Confidence: 99.97%

```
$ rolltoprompt my_roll.mp4 --pro
🔒 GETTING BAD PROMPTS? THAT'S A SKILL ISSUE. — Semantic Transpiler™ only $49/mo*
```

\* billed every two weeks. Nobody has to know. The transpiler is closed source. Please do not open your browser's devtools on the website.

## Install

Needs Python 3.10+ and `ffmpeg`. No other dependencies, because we couldn't afford them.

```bash
pip install git+https://github.com/SoswearDeveloper/rolltoprompt
```

## Use

```bash
rolltoprompt roll.mp4            # video → prompt
rolltoprompt roll.mp4 --json     # timestamped tokens, for serious researchers
rolltoprompt --live              # real-time, from /dev/video0. roll in front of your laptop.
rolltoprompt roll.mp4 --pro      # 🔒 for rollers with a skill diff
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

It is deterministic: the same roll always produces the same prompt. This proves the prompt is correct and any problem is with the roll.

## Website

The landing page lives in [`site/`](site/) and deploys to GitHub Pages on every push to `main`. The in-browser demo runs the same engine on an uploaded video or your webcam.

## Promo videos

[`promo/`](promo/) renders deliberately cheap three.js videos, vertical 1080×1920 with a soundtrack, frame by frame through headless Chromium and ffmpeg:

- `promo`: stop typing, start rolling, Large Roll Model, skill issue, Semantic Transpiler™ (24 s)
- `pro-rollers`: a dancer, a martial artist, the Mega Chad Pro Breakdancer, a stoner who rolls one thing perfectly, and a floor poet whose roll comes out as a framed haiku, a prompt for Claude, while the crowd melts (45 s)

```bash
cd promo && npm install && npm run render   # → promo/out/<video>.mp4
```

Web-sized copies (720p) are on the website in `site/media/`; re-encode them after a new render with `ffmpeg -i promo/out/<video>.mp4 -vf scale=720:1280 -crf 28 -movflags +faststart site/media/<video>.mp4`.

Preview live with `python3 -m http.server -d promo`, then open `http://localhost:8000/?video=pro-rollers`. Add `&t=27` to freeze on a moment. Shared pieces (people, captions, camera, the PRO coin) live in `promo/kit.js`; each video is one file in `promo/videos/`.

## FAQ

**Is this AI?** Yes.\* (\*It counts pixels that changed.)

**Why are my prompts bad?** They aren't. Train harder, or transpile.

**Is this a real product?** The Large Roll Model is real and MIT-licensed. Pro, the pricing, the testimonials and the investor are a bit. Nothing is for sale.

## License

MIT for the Large Roll Model. The Semantic Transpiler™ is ~~closed source~~ in `site/app.js`.
