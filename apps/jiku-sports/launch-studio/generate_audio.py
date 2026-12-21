#!/usr/bin/env python3
"""Synthesize a mastered 24.0s 128 BPM stereo 48kHz launch soundtrack (v2 Cinema Cut).

Strictly peak-normalized to -1.2 dBFS with zero clipping.
Exact v2 beat-locked cut timestamps:
  - 0.00000s: Hook flash-cut 1 (BOXING)
  - 0.93750s: Hook flash-cut 2 (TENNIS)
  - 1.87500s: Hook flash-cut 3 (BASEBALL)
  - 2.81250s: Unified 3-Sport Kinetic Ring reveal
  - 6.56250s: Sport 01 — Boxing deep dive
  - 10.78125s: Sport 02 — Tennis deep dive
  - 15.00000s: Sport 03 — Baseball deep dive
  - 18.75000s: 3D Z-Axis Momentum Fly-Through (hits at 18.75, 19.22, 19.69)
  - 20.15625s: Cinematic Proof Slam (3 / 0 / 60)
  - 21.84375s: Clean slowed-down lockup after 150ms dramatic breath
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
    freq = 160.0 * np.exp(-t * 22.0) + 46.0
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t * 11.5)
    click = rng.standard_normal(len(t)) * np.exp(-t * 260.0) * 0.24
    return np.tanh((body + click) * 1.4)


def clap_snare(dur: float = 0.17) -> tuple[np.ndarray, np.ndarray]:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    noise_l = rng.standard_normal(len(t))
    noise_r = rng.standard_normal(len(t))
    env = np.exp(-t * 22.0) + 0.55 * np.exp(-np.abs(t - 0.011) * 140.0)
    hp_l = np.diff(noise_l, prepend=0.0)
    hp_r = np.diff(noise_r, prepend=0.0)
    tone = np.sin(2.0 * np.pi * 192.0 * t) * np.exp(-t * 32.0) * 0.40
    return (hp_l * env * 0.38 + tone), (hp_r * env * 0.38 + tone)


def hihat(open_hat: bool = False) -> np.ndarray:
    dur = 0.14 if open_hat else 0.045
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    n = np.diff(rng.standard_normal(len(t)), prepend=0.0)
    n = np.diff(n, prepend=0.0)
    decay = 22.0 if open_hat else 85.0
    return n * np.exp(-t * decay) * (0.14 if open_hat else 0.11)


def ui_click(freq_hi: float = 1950.0) -> np.ndarray:
    dur = 0.036
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    return (np.sin(2 * np.pi * freq_hi * t) + 0.5 * np.sin(2 * np.pi * (freq_hi * 1.68) * t)) * np.exp(-t * 155.0) * 0.28


def flash_whoosh(dur: float = 0.14) -> tuple[np.ndarray, np.ndarray]:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    u = t / dur
    f = 420.0 * (3.5 ** u)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.sin(u * np.pi)
    tone = np.sin(ph) * env * 0.14
    nl = np.diff(rng.standard_normal(len(t)), prepend=0.0) * env * 0.12
    nr = np.diff(rng.standard_normal(len(t)), prepend=0.0) * env * 0.12
    return tone + nl, tone + nr


def sub_impact(dur: float = 0.68) -> tuple[np.ndarray, np.ndarray]:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 128.0 * np.exp(-t * 7.8) + 34.0
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 3.8)
    nl = rng.standard_normal(len(t)) * np.exp(-t * 9.5) * 0.20
    nr = rng.standard_normal(len(t)) * np.exp(-t * 9.5) * 0.20
    return np.tanh((sub + nl) * 1.15), np.tanh((sub + nr) * 1.15)


def riser(dur: float = 0.9) -> tuple[np.ndarray, np.ndarray]:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    u = t / dur
    freq = 140.0 * (9.0 ** u)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    env = (u ** 2.2) * (1.0 - 0.15 * np.exp(-(dur - t) * 40.0))
    tone = np.sin(ph) * env * 0.18
    nl = np.diff(rng.standard_normal(len(t)), prepend=0.0) * env * 0.12
    nr = np.diff(rng.standard_normal(len(t)), prepend=0.0) * env * 0.12
    return tone + nl, tone + nr


def bass_note(midi: float, dur: float) -> np.ndarray:
    freq = 440.0 * (2.0 ** ((midi - 69.0) / 12.0))
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    wave_sig = (
        np.sin(2 * np.pi * freq * t)
        + 0.44 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 9.0)
        + 0.18 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 14.0)
    )
    env = np.minimum(1.0, t / 0.006) * np.exp(-t * 5.8)
    return wave_sig * env * 0.25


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
    norm = 0.088 / max(1, len(midis) * 0.5)
    return sl * env * norm, sr * env * norm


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
clk_hi = ui_click(2650.0)
wh_l, wh_r = flash_whoosh()

# 150ms dramatic breath right before lockup (21.69 -> 21.84s)
for b in range(total_beats):
    t_b = b * BEAT
    if t_b >= DURATION - 0.1:
        break
    in_breath_or_outro = t_b >= 21.62
    if not in_breath_or_outro:
        add_stereo(t_b, k_buf, k_buf, gain=0.47)
        if b % 2 == 1 and t_b >= 0.45:
            add_stereo(t_b, sn_l, sn_r, gain=0.43)
        add_stereo(t_b + BEAT * 0.5, hh_o, hh_o, gain=0.52)
        add_stereo(t_b + BEAT * 0.25, hh_c, hh_c, gain=0.35)
        add_stereo(t_b + BEAT * 0.75, hh_c, hh_c, gain=0.42)
        root = bass_prog[(b // 2) % len(bass_prog)]
        add_stereo(t_b, bass_note(root, BEAT * 0.48), gain=0.84)
        add_stereo(t_b + BEAT * 0.5, bass_note(root + 12, BEAT * 0.42), gain=0.58)
        if b % 2 == 0:
            chord = stab_chords[(b // 4) % len(stab_chords)]
            cl, cr = stab_chord(chord, 0.34)
            add_stereo(t_b, cl, cr, gain=0.88)

# Crisp hook flash-cut ticks at 0.9375s (Tennis) & 1.875s (Baseball)
for ft in (0.9375, 1.875):
    add_stereo(ft - 0.08, wh_l, wh_r, gain=0.55)
    add_stereo(ft, clk_hi, clk_hi, gain=0.72)

# Exact scene transition hits & risers
scene_cuts = [0.0, 2.8125, 6.5625, 10.78125, 15.0, 18.75, 20.15625, 21.84375]
imp_l, imp_r = sub_impact(0.72)
for cut_t in scene_cuts:
    g = 0.68 if cut_t in (0.0, 21.84375) else 0.52
    add_stereo(cut_t, imp_l, imp_r, gain=g)
    if cut_t in (2.8125, 6.5625, 10.78125, 15.0, 18.75):
        rl, rr = riser(0.72)
        add_stereo(cut_t - 0.72, rl, rr, gain=0.75)

# 3D Fly-Through rapid beat hits ("BOXING." / "TENNIS." / "BASEBALL.")
for fly_t in (18.75, 19.21875, 19.6875):
    add_stereo(fly_t - 0.09, wh_l, wh_r, gain=0.68)
    add_stereo(fly_t, clk_hi, clk_hi, gain=0.85)

# Final warm lockup chord ring (21.84375s -> 24.0s)
end_cl, end_cr = stab_chord([52, 59, 64, 67, 71, 76], 2.15)
t_end = np.linspace(0, 2.15, len(end_cl), endpoint=False)
fade = np.minimum(1.0, t_end / 0.025) * np.exp(-t_end * 1.25)
add_stereo(21.84375, end_cl * fade * 2.2, end_cr * fade * 2.2, gain=0.88)

# Frame-exact UI clicks matching visual reveals & data ticks
ui_click_times = [
    0.16, 0.44,
    3.15, 3.65, 4.15, 4.65,
    6.95, 7.60, 8.35, 9.20,
    11.15, 11.80, 12.55, 13.40,
    15.38, 16.05, 16.80, 17.65,
    20.22, 20.56, 20.92,
    21.95, 22.18, 22.42, 22.66,
]
for ct in ui_click_times:
    add_stereo(ct, clk, clk, gain=0.60)

# Soft master limiting & strict -1.20 dBFS peak normalization
master_l = np.tanh(L * 1.15)
master_r = np.tanh(R * 1.15)

tail = int(0.18 * SR)
tail_env = np.linspace(1.0, 0.0, tail)
master_l[-tail:] *= tail_env
master_r[-tail:] *= tail_env

peak = max(float(np.max(np.abs(master_l))), float(np.max(np.abs(master_r))), 1e-6)
target_peak = 10.0 ** (-1.2 / 20.0)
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
