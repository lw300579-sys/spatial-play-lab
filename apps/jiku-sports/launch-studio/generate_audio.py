#!/usr/bin/env python3
"""Synthesize a mastered 24.0s 128 BPM stereo 48kHz launch soundtrack for Jiku Sports.

Strictly peak-normalized to -1.2 dBFS with zero clipping.
Syncs hard impact hits & risers to exact film.html scene cut timestamps:
  - 0.00s: Hook slam ("YOUR IPHONE IS NOW A WII.")
  - 2.8125s (beat 6): Unified 3-Sport reveal
  - 6.5625s (beat 14): Boxing cut
  - 11.2500s (beat 24): Tennis cut
  - 15.9375s (beat 34): Baseball cut
  - 20.15625s (beat 43): Proof slam ("3 SPORTS. 0 DOWNLOADS.")
  - 22.03125s (beat 47): Lockup CTA hold ("jiku-sports.vercel.app")
"""
from __future__ import annotations

import wave
from pathlib import Path
import numpy as np

SR = 48_000
DURATION = 24.0
N = int(SR * DURATION)
BPM = 128.0
BEAT = 60.0 / BPM  # 0.46875s

rng = np.random.default_rng(42)
L = np.zeros(N, dtype=np.float64)
R = np.zeros(N, dtype=np.float64)


def add_stereo(start_s: float, sig_l: np.ndarray, sig_r: np.ndarray | None = None, gain: float = 1.0) -> None:
    if sig_r is None:
        sig_r = sig_l
    i0 = int(start_s * SR)
    if i0 >= N or i0 + len(sig_l) <= 0:
        return
    a = max(0, -i0)
    b = min(len(sig_l), N - i0)
    L[i0 + a : i0 + b] += sig_l[a:b] * gain
    R[i0 + a : i0 + b] += sig_r[a:b] * gain


def kick(dur: float = 0.24) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 155.0 * np.exp(-t * 22.0) + 46.0
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t * 11.5)
    click = rng.standard_normal(len(t)) * np.exp(-t * 260.0) * 0.22
    return np.tanh((body + click) * 1.35)


def clap_snare(dur: float = 0.17) -> tuple[np.ndarray, np.ndarray]:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    noise_l = rng.standard_normal(len(t))
    noise_r = rng.standard_normal(len(t))
    env = np.exp(-t * 22.0) + 0.55 * np.exp(-np.abs(t - 0.011) * 140.0)
    # Simple high-pass feel via diff
    hp_l = np.diff(noise_l, prepend=0.0)
    hp_r = np.diff(noise_r, prepend=0.0)
    tone = np.sin(2.0 * np.pi * 190.0 * t) * np.exp(-t * 32.0) * 0.38
    return (hp_l * env * 0.38 + tone), (hp_r * env * 0.38 + tone)


def hihat(open_hat: bool = False) -> np.ndarray:
    dur = 0.14 if open_hat else 0.045
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    n = np.diff(rng.standard_normal(len(t)), prepend=0.0)
    n = np.diff(n, prepend=0.0)
    decay = 22.0 if open_hat else 85.0
    return n * np.exp(-t * decay) * (0.14 if open_hat else 0.11)


def ui_click() -> np.ndarray:
    dur = 0.032
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    return (np.sin(2 * np.pi * 1850 * t) + 0.5 * np.sin(2 * np.pi * 3200 * t)) * np.exp(-t * 160.0) * 0.25


def sub_impact(dur: float = 0.65) -> tuple[np.ndarray, np.ndarray]:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 120.0 * np.exp(-t * 7.5) + 34.0
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 3.8)
    nl = rng.standard_normal(len(t)) * np.exp(-t * 9.0) * 0.18
    nr = rng.standard_normal(len(t)) * np.exp(-t * 9.0) * 0.18
    return np.tanh((sub + nl) * 1.1), np.tanh((sub + nr) * 1.1)


def riser(dur: float = 0.9) -> tuple[np.ndarray, np.ndarray]:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    u = t / dur
    freq = 140.0 * (8.0 ** u)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    env = (u ** 2.2) * (1.0 - 0.15 * np.exp(-(dur - t) * 40.0))
    tone = np.sin(ph) * env * 0.16
    nl = np.diff(rng.standard_normal(len(t)), prepend=0.0) * env * 0.10
    nr = np.diff(rng.standard_normal(len(t)), prepend=0.0) * env * 0.10
    return tone + nl, tone + nr


def bass_note(midi: float, dur: float) -> np.ndarray:
    freq = 440.0 * (2.0 ** ((midi - 69.0) / 12.0))
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Warm punchy saw-ish bass (fundamental + controlled harmonics)
    wave_sig = (
        np.sin(2 * np.pi * freq * t)
        + 0.42 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 9.0)
        + 0.18 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 14.0)
    )
    env = np.minimum(1.0, t / 0.006) * np.exp(-t * 5.8)
    return wave_sig * env * 0.24


def stab_chord(midis: list[float], dur: float = 0.36) -> tuple[np.ndarray, np.ndarray]:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sl = np.zeros_like(t)
    sr = np.zeros_like(t)
    env = np.minimum(1.0, t / 0.008) * np.exp(-t * 7.0)
    for i, m in enumerate(midis):
        freq = 440.0 * (2.0 ** ((m - 69.0) / 12.0))
        detune = 1.0 + (i - 1) * 0.0028
        sl += np.sin(2 * np.pi * freq * detune * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)
        sr += np.sin(2 * np.pi * (freq / detune) * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)
    norm = 0.085 / max(1, len(midis) * 0.5)
    return sl * env * norm, sr * env * norm


# Musical root progression (athletic minor drive: E minor -> C -> D -> B minor)
bass_prog = [40, 40, 40, 40, 40, 40, 36, 36, 38, 38, 38, 38, 35, 35, 40, 40]
stab_chords = [
    [64, 67, 71],  # Em
    [60, 64, 67],  # C
    [62, 66, 69],  # D
    [59, 62, 66],  # Bm
]

total_beats = int(DURATION / BEAT) + 1
k_buf = kick()
sn_l, sn_r = clap_snare()
hh_c = hihat(False)
hh_o = hihat(True)
clk = ui_click()

for b in range(total_beats):
    t_b = b * BEAT
    if t_b >= DURATION - 0.1:
        break
    # Drop drums cleanly on the final lockup hold (22.03s+)
    in_outro = t_b >= 22.0
    if not in_outro:
        # Four-on-the-floor kick
        add_stereo(t_b, k_buf, k_buf, gain=0.46)
        # Snare/clap on beats 1, 3, 5...
        if b % 2 == 1 and t_b >= 0.45:
            add_stereo(t_b, sn_l, sn_r, gain=0.42)
        # Crisp offbeat open hat + 16th closed hats
        add_stereo(t_b + BEAT * 0.5, hh_o, hh_o, gain=0.52)
        add_stereo(t_b + BEAT * 0.25, hh_c, hh_c, gain=0.35)
        add_stereo(t_b + BEAT * 0.75, hh_c, hh_c, gain=0.42)
        # Rolling octave bass
        root = bass_prog[(b // 2) % len(bass_prog)]
        add_stereo(t_b, bass_note(root, BEAT * 0.48), gain=0.82)
        add_stereo(t_b + BEAT * 0.5, bass_note(root + 12, BEAT * 0.42), gain=0.58)
        # Energetic chord stabs every 2 beats
        if b % 2 == 0:
            chord = stab_chords[(b // 4) % len(stab_chords)]
            cl, cr = stab_chord(chord, 0.34)
            add_stereo(t_b, cl, cr, gain=0.88)

# Synced cinematic transition hits & risers
scene_cuts = [0.0, 2.8125, 6.5625, 11.25, 15.9375, 20.15625, 22.03125]
imp_l, imp_r = sub_impact(0.72)
for cut_t in scene_cuts:
    add_stereo(cut_t, imp_l, imp_r, gain=0.62 if cut_t in (0.0, 22.03125) else 0.48)
    if cut_t >= 2.0:
        rl, rr = riser(0.78)
        add_stereo(cut_t - 0.78, rl, rr, gain=0.72)

# Final warm lockup chord ring (22.03s -> 24.0s)
end_cl, end_cr = stab_chord([52, 59, 64, 67, 71, 76], 2.0)
t_end = np.linspace(0, 2.0, len(end_cl), endpoint=False)
fade = np.minimum(1.0, t_end / 0.02) * np.exp(-t_end * 1.4)
add_stereo(22.03125, end_cl * fade * 2.1, end_cr * fade * 2.1, gain=0.85)

# Frame-exact UI clicks matching visual chip/tap reveals
ui_click_times = [
    0.15, 0.42, 0.70,
    3.15, 3.60, 4.05, 4.50, 5.45,
    6.95, 7.65, 8.35, 9.10,
    11.65, 12.35, 13.05, 13.80,
    16.35, 17.05, 17.75, 18.50,
    20.30, 20.68, 21.08,
    22.20,
]
for ct in ui_click_times:
    add_stereo(ct, clk, clk, gain=0.62)

# Soft master limiting & strict -1.2 dBFS peak normalization
master_l = np.tanh(L * 1.15)
master_r = np.tanh(R * 1.15)

# Gentle 180ms tail fade so loop/end never clicks
tail = int(0.18 * SR)
tail_env = np.linspace(1.0, 0.0, tail)
master_l[-tail:] *= tail_env
master_r[-tail:] *= tail_env

peak = max(float(np.max(np.abs(master_l))), float(np.max(np.abs(master_r))), 1e-6)
target_peak = 10.0 ** (-1.2 / 20.0)  # ~0.871 (-1.2 dBFS)
scale = target_peak / peak
master_l *= scale
master_r *= scale

stereo = np.stack([master_l, master_r], axis=1)
pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)

out_path = Path(__file__).resolve().parent / "out" / "soundtrack.wav"
out_path.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out_path), "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(pcm.tobytes())

print(f"Wrote {out_path} ({DURATION:.2f}s, {SR}Hz stereo, peak={20*np.log10(target_peak):.2f} dBFS)")
