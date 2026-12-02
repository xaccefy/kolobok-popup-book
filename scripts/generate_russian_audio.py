#!/usr/bin/env python3
"""
Generate multi-voice Russian neural storybook narration and song audio for Kolobok.
Produces normalized MP3 files in public/audio/ and an exact timing manifest in src/data/audioManifest.ts.
"""

import asyncio
import hashlib
import json
import math
import os
import random
import shutil
import struct
import subprocess
import tempfile
import wave
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
CACHE_DIR = ROOT / ".tts_cache"
MANIFEST_TS = ROOT / "src" / "data" / "audioManifest.ts"

# Character voice presets using Microsoft Russian Neural speakers
VOICES = {
    "narrator": {"voice": "ru-RU-SvetlanaNeural", "rate": "-9%", "pitch": "-1Hz"},
    "grandpa": {"voice": "ru-RU-DmitryNeural", "rate": "-11%", "pitch": "-12Hz"},
    "hare": {"voice": "ru-RU-DmitryNeural", "rate": "+5%", "pitch": "+14Hz"},
    "kolobok": {"voice": "ru-RU-SvetlanaNeural", "rate": "+4%", "pitch": "+15Hz"},
    "kolobok_song": {"voice": "ru-RU-SvetlanaNeural", "rate": "+6%", "pitch": "+18Hz"},
    "fox": {"voice": "ru-RU-SvetlanaNeural", "rate": "-13%", "pitch": "-5Hz"},
    "proverb": {"voice": "ru-RU-SvetlanaNeural", "rate": "-12%", "pitch": "-2Hz"},
}

SONG_BASE_LINES = [
    "Я по коробу сметён,",
    "По сусеку наскребён,",
    "На сметане мешон,",
    "Да в масле пряжён,",
    "На окошке стужён.",
    "Я от дедушки ушёл,",
    "Я от бабушки ушёл,",
]

# Standalone songs: (song_id, final_line)
SONGS = {
    "hare-song": SONG_BASE_LINES + ["И от тебя, зайца, уйду!"],
    "wolf-song": SONG_BASE_LINES + ["И от тебя, волка, уйду!"],
    "bear-song": SONG_BASE_LINES + ["И от тебя, медведя, уйду!"],
    "fox-song": SONG_BASE_LINES + ["И от тебя, лиса, уйду!"],
}

# Page narration scripts.
# Each cue: (cue_id, speaker, tts_text, pause_after_sec)
# Song blocks can reference a prebuilt song_id with {"song_ref": song_id, "prefix": cue_prefix, "pause_after": sec}
PAGES_SCRIPT = {
    1: [
        ("p1-0", "narrator", "Колобок.", 0.48),
        ("p1-1", "narrator", "Русская народная сказка.", 0.30),
    ],
    2: [
        ("p2-0", "narrator", "Жили-были старик со старухой.", 0.38),
        ("p2-1", "narrator", "Вот однажды попросил старик:", 0.30),
        ("p2-2", "grandpa", "Испеки-ка, старуха, колобок!", 0.45),
        (
            "p2-3",
            "narrator",
            "Пошла старуха по сусекам, помела по коробу, набрала горсти две муки, замесила тесто на сметане, скатала колобок, изжарила его в масле и положила на окно остудиться.",
            0.30,
        ),
    ],
    3: [
        (
            "p3-0",
            "narrator",
            "Надоело колобку лежать: он покатился, с окна на лавку, с лавки на пол, по полу, да к двери, прыгнул через порог, в сени, из сеней, во двор, со двора, за ворота, дальше и дальше.",
            0.30,
        ),
    ],
    4: [
        ("p4-0", "narrator", "Катится колобок по дороге, а навстречу ему Заяц:", 0.34),
        ("p4-1", "hare", "Колобок, колобок, я тебя съем!", 0.40),
        ("p4-2", "kolobok", "Не ешь меня, косой!", 0.24),
        ("p4-3", "kolobok", "Я тебе песенку спою:", 0.34),
        {"song_ref": "hare-song", "prefix": "hare-song", "pause_after": 0.42},
        ("p4-4", "narrator", "И покатился дальше, только заяц его и видел.", 0.30),
    ],
    5: [
        (
            "p5-0",
            "narrator",
            "Катится колобок дальше, а навстречу ему Волк, потом Медведь.",
            0.36,
        ),
        (
            "p5-1",
            "narrator",
            "Каждому колобок спел свою песенку и укатился прочь.",
            0.44,
        ),
        {"song_ref": "wolf-song", "prefix": "wolf-song", "pause_after": 0.55},
        {"song_ref": "bear-song", "prefix": "bear-song", "pause_after": 0.30},
    ],
    6: [
        ("p6-0", "narrator", "Вот катится колобок по лесу, а навстречу ему Лиса:", 0.34),
        ("p6-1", "fox", "Здравствуй, колобок!", 0.28),
        ("p6-2", "fox", "Какой ты хорошенький, румяненький!", 0.42),
        (
            "p6-3",
            "narrator",
            "Обрадовался колобок, что его похвалили, и запел песенку.",
            0.38,
        ),
        {"song_ref": "fox-song", "prefix": "fox-song", "pause_after": 0.46},
        ("p6-4", "narrator", "А лиса притворилась глухой:", 0.34),
        ("p6-5", "fox", "Что-то плохо слышу, старая стала.", 0.32),
        (
            "p6-6",
            "fox",
            "Сядь-ка ко мне на носок да спой ещё разок, погромче.",
            0.30,
        ),
    ],
    7: [
        ("p7-0", "narrator", "Прыгнул колобок лисе на нос, а она... ам! и съела его.", 0.35),
    ],
    8: [
        ("p8-0", "narrator", "Обсудим.", 0.45),
        ("p8-1", "narrator", "Почему колобок ушёл от всех?", 0.42),
        ("p8-2", "narrator", "Кто его перехитрил и как?", 0.42),
        ("p8-3", "narrator", "Чему учит сказка?", 0.52),
        ("p8-4", "proverb", "Лесть без зубов, а с костями съест.", 0.35),
    ],
}


def run_cmd(cmd: list[str]) -> str:
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return res.stdout.strip()


def probe_duration(path: Path) -> float:
    out = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ]
    )
    return float(out)


async def synth_line(text: str, speaker: str, out_mp3: Path, out_wav: Path) -> float:
    cfg = VOICES[speaker]
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    digest = hashlib.sha256(
        f"{cfg['voice']}|{cfg['rate']}|{cfg['pitch']}|{text}".encode("utf-8")
    ).hexdigest()[:20]
    cached_mp3 = CACHE_DIR / f"{digest}.mp3"

    if not cached_mp3.exists() or cached_mp3.stat().st_size < 500:
        last_err: Exception | None = None
        for attempt in range(1, 7):
            try:
                communicate = edge_tts.Communicate(
                    text=text,
                    voice=cfg["voice"],
                    rate=cfg["rate"],
                    pitch=cfg["pitch"],
                )
                await communicate.save(str(cached_mp3))
                if cached_mp3.exists() and cached_mp3.stat().st_size >= 500:
                    await asyncio.sleep(0.35)
                    break
            except Exception as err:
                last_err = err
                wait_s = 1.2 * attempt + random.uniform(0.2, 0.7)
                print(f"    retry {attempt}/6 for '{text[:28]}...' after {wait_s:.1f}s ({err.__class__.__name__})")
                await asyncio.sleep(wait_s)
        else:
            raise RuntimeError(f"Failed TTS for '{text}': {last_err}")

    shutil.copyfile(cached_mp3, out_mp3)
    # Decode, trim leading/trailing dead silence safely, convert to 44.1kHz stereo WAV
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(out_mp3),
            "-af",
            "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_duration=0.04:start_threshold=-48dB,areverse,highpass=f=85,equalizer=f=240:t=q:w=1.2:g=1.4,aresample=44100",
            "-ac",
            "2",
            "-ar",
            "44100",
            str(out_wav),
        ]
    )
    return probe_duration(out_wav)


def make_silence_wav(duration_sec: float, out_wav: Path) -> None:
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=44100:cl=stereo",
            "-t",
            f"{duration_sec:.4f}",
            "-ac",
            "2",
            "-ar",
            "44100",
            str(out_wav),
        ]
    )


def karplus_strong_pluck(freq: float, dur_sec: float, sr: int = 44100, decay: float = 0.9945) -> list[float]:
    n_samples = int(sr * dur_sec)
    buf_len = max(2, int(round(sr / freq)))
    rng = random.Random(int(freq * 1000))
    # Warm shaped noise burst for nylon/balalaika timbre
    buf = [rng.uniform(-1.0, 1.0) for _ in range(buf_len)]
    # Soften initial attack with one smoothing pass
    for i in range(buf_len):
        buf[i] = 0.5 * (buf[i] + buf[(i - 1) % buf_len])
    out = [0.0] * n_samples
    idx = 0
    for i in range(n_samples):
        val = buf[idx]
        nxt = buf[(idx + 1) % buf_len]
        buf[idx] = decay * 0.5 * (val + nxt)
        out[i] = val
        idx = (idx + 1) % buf_len
    # Gentle attack & release envelope
    attack = min(int(sr * 0.008), n_samples)
    release = min(int(sr * 0.06), n_samples)
    for i in range(attack):
        out[i] *= i / max(1, attack)
    for i in range(release):
        out[n_samples - 1 - i] *= i / max(1, release)
    return out


def generate_balalaika_bed(total_dur: float, out_wav: Path) -> None:
    """Create a light, cozy Russian folk plucked-string bed for Kolobok's refrain."""
    sr = 44100
    n_total = int(sr * (total_dur + 0.35))
    left = [0.0] * n_total
    right = [0.0] * n_total

    # Cheerful Russian folk dance motif in G major (G4, B4, D5, E5, D5, B4, A4, D4...)
    # Alternating gentle bass pluck and playful treble melody notes
    motif = [
        (196.00, 0.30, 0.55),  # G3 bass
        (392.00, 0.28, 0.45),  # G4
        (493.88, 0.28, 0.42),  # B4
        (587.33, 0.30, 0.48),  # D5
        (293.66, 0.30, 0.52),  # D4 bass
        (659.25, 0.28, 0.44),  # E5
        (587.33, 0.28, 0.42),  # D5
        (493.88, 0.30, 0.45),  # B4
        (261.63, 0.30, 0.52),  # C4 bass
        (523.25, 0.28, 0.44),  # C5
        (493.88, 0.28, 0.42),  # B4
        (440.00, 0.30, 0.44),  # A4
        (293.66, 0.30, 0.52),  # D4 bass
        (440.00, 0.28, 0.42),  # A4
        (493.88, 0.28, 0.44),  # B4
        (392.00, 0.34, 0.50),  # G4
    ]

    step = 0.27
    t = 0.04
    note_idx = 0
    while t < total_dur - 0.15:
        freq, ndur, amp = motif[note_idx % len(motif)]
        samples = karplus_strong_pluck(freq, ndur + 0.18, sr=sr, decay=0.9935)
        start = int(t * sr)
        pan_l = 0.62 if note_idx % 2 == 0 else 0.42
        pan_r = 1.0 - pan_l
        for i, s in enumerate(samples):
            pos = start + i
            if pos >= n_total:
                break
            left[pos] += s * amp * pan_l
            right[pos] += s * amp * pan_r
        t += step
        note_idx += 1

    # Soft ending G-major triad arpeggio
    end_t = max(0.0, total_dur - 0.22)
    for k, freq in enumerate([196.0, 293.66, 392.0, 493.88]):
        samples = karplus_strong_pluck(freq, 0.45, sr=sr, decay=0.995)
        start = int((end_t + k * 0.045) * sr)
        for i, s in enumerate(samples):
            pos = start + i
            if pos >= n_total:
                break
            left[pos] += s * 0.36
            right[pos] += s * 0.36

    # Gentle fade-in and fade-out, normalize softly
    fade_in = int(sr * 0.12)
    fade_out = int(sr * 0.28)
    for i in range(min(fade_in, n_total)):
        g = i / max(1, fade_in)
        left[i] *= g
        right[i] *= g
    for i in range(min(fade_out, n_total)):
        g = i / max(1, fade_out)
        left[n_total - 1 - i] *= g
        right[n_total - 1 - i] *= g

    peak = max(1e-6, max(max(abs(x) for x in left), max(abs(x) for x in right)))
    scale = 0.22 / peak  # gentle background bed

    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for l_val, r_val in zip(left, right):
            li = max(-32767, min(32767, int(l_val * scale * 32767)))
            ri = max(-32767, min(32767, int(r_val * scale * 32767)))
            frames += struct.pack("<hh", li, ri)
        wf.writeframes(frames)


def concat_wavs(wav_paths: list[Path], out_wav: Path) -> None:
    list_file = out_wav.parent / f"{out_wav.stem}_list.txt"
    list_file.write_text(
        "\n".join(f"file '{p.as_posix()}'" for p in wav_paths),
        encoding="utf-8",
    )
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-c",
            "copy",
            str(out_wav),
        ]
    )


def master_to_mp3(in_wav: Path, out_mp3: Path) -> float:
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(in_wav),
            "-af",
            "loudnorm=I=-16:TP=-1.5:LRA=9",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "160k",
            "-ar",
            "44100",
            "-ac",
            "2",
            str(out_mp3),
        ]
    )
    return probe_duration(out_mp3)


async def main() -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp(prefix="kolobok_tts_"))
    try:
        # 1. Cache unique (speaker, text) clips so base song lines are identical and crisp
        clip_cache: dict[tuple[str, str], tuple[Path, float]] = {}

        async def get_clip(speaker: str, text: str, tag: str) -> tuple[Path, float]:
            key = (speaker, text)
            if key in clip_cache:
                return clip_cache[key]
            raw_mp3 = tmp / f"{tag}_raw.mp3"
            clean_wav = tmp / f"{tag}.wav"
            dur = await synth_line(text, speaker, raw_mp3, clean_wav)
            clip_cache[key] = (clean_wav, dur)
            return clean_wav, dur

        manifest_pages: dict[str, dict] = {}
        manifest_songs: dict[str, dict] = {}
        song_mixed_wavs: dict[str, tuple[Path, list[dict], float]] = {}

        # 2. Build all 4 songs with warm folk plucked bed and exact line cue timestamps
        print("Generating Kolobok songs with Russian neural voice + folk accompaniment...")
        for song_id, lines in SONGS.items():
            wav_parts: list[Path] = []
            cues: list[dict] = []
            # Short 0.22s musical intro before singing starts
            intro_sil = tmp / f"{song_id}_intro.wav"
            make_silence_wav(0.22, intro_sil)
            wav_parts.append(intro_sil)
            cursor = 0.22

            for idx, line in enumerate(lines):
                clip_wav, dur = await get_clip("kolobok_song", line, f"song_{song_id}_{idx}")
                wav_parts.append(clip_wav)
                cues.append(
                    {
                        "id": f"{song_id}-{idx}",
                        "start": round(cursor, 3),
                        "end": round(cursor + dur, 3),
                        "speaker": "kolobok",
                    }
                )
                cursor += dur
                pause = 0.22 if idx < len(lines) - 1 else 0.34
                p_wav = tmp / f"{song_id}_p{idx}.wav"
                make_silence_wav(pause, p_wav)
                wav_parts.append(p_wav)
                cursor += pause

            vocal_wav = tmp / f"{song_id}_vocal.wav"
            concat_wavs(wav_parts, vocal_wav)
            vocal_dur = probe_duration(vocal_wav)

            bed_wav = tmp / f"{song_id}_bed.wav"
            generate_balalaika_bed(vocal_dur, bed_wav)

            mixed_wav = tmp / f"{song_id}_mixed.wav"
            run_cmd(
                [
                    "ffmpeg",
                    "-y",
                    "-v",
                    "error",
                    "-i",
                    str(vocal_wav),
                    "-i",
                    str(bed_wav),
                    "-filter_complex",
                    "[0:a]volume=1.0[v];[1:a]lowpass=f=4800,volume=0.38[b];[v][b]amix=inputs=2:duration=first:dropout_transition=0.25:normalize=0[out]",
                    "-map",
                    "[out]",
                    "-ac",
                    "2",
                    "-ar",
                    "44100",
                    str(mixed_wav),
                ]
            )

            out_mp3 = AUDIO_DIR / f"song-{song_id.replace('-song', '')}.mp3"
            final_dur = master_to_mp3(mixed_wav, out_mp3)
            song_mixed_wavs[song_id] = (mixed_wav, cues, probe_duration(mixed_wav))
            manifest_songs[song_id] = {
                "src": f"audio/{out_mp3.name}",
                "duration": round(final_dur, 3),
                "cues": cues,
            }
            print(f"  [ok] {out_mp3.name} ({final_dur:.2f}s, {len(cues)} lines)")

        # 3. Build all 8 full-page Russian narrations with exact cue offsets
        print("Generating 8 full-page Russian storybook narrations...")
        for page_num, entries in PAGES_SCRIPT.items():
            wav_parts = []
            cues = []
            # Subtle 0.14s lead-in breath
            lead_wav = tmp / f"p{page_num}_lead.wav"
            make_silence_wav(0.14, lead_wav)
            wav_parts.append(lead_wav)
            cursor = 0.14

            for idx, entry in enumerate(entries):
                if isinstance(entry, dict) and "song_ref" in entry:
                    s_id = entry["song_ref"]
                    s_wav, s_cues, s_dur = song_mixed_wavs[s_id]
                    wav_parts.append(s_wav)
                    for sc in s_cues:
                        cues.append(
                            {
                                "id": sc["id"],
                                "start": round(cursor + sc["start"], 3),
                                "end": round(cursor + sc["end"], 3),
                                "speaker": "kolobok",
                                "isSong": True,
                                "songId": s_id,
                            }
                        )
                    cursor += s_dur
                    pause_after = entry["pause_after"]
                    p_wav = tmp / f"p{page_num}_sp{idx}.wav"
                    make_silence_wav(pause_after, p_wav)
                    wav_parts.append(p_wav)
                    cursor += pause_after
                else:
                    cue_id, speaker, text, pause_after = entry
                    clip_wav, dur = await get_clip(speaker, text, f"page{page_num}_{cue_id}")
                    wav_parts.append(clip_wav)
                    cues.append(
                        {
                            "id": cue_id,
                            "start": round(cursor, 3),
                            "end": round(cursor + dur, 3),
                            "speaker": speaker,
                        }
                    )
                    cursor += dur
                    p_wav = tmp / f"p{page_num}_p{idx}.wav"
                    make_silence_wav(pause_after, p_wav)
                    wav_parts.append(p_wav)
                    cursor += pause_after

            page_wav = tmp / f"page_{page_num}.wav"
            concat_wavs(wav_parts, page_wav)
            out_mp3 = AUDIO_DIR / f"page-{page_num}.mp3"
            final_dur = master_to_mp3(page_wav, out_mp3)
            manifest_pages[str(page_num)] = {
                "src": f"audio/{out_mp3.name}",
                "duration": round(final_dur, 3),
                "cues": cues,
            }
            print(f"  [ok] {out_mp3.name} ({final_dur:.2f}s, {len(cues)} cues)")

        # 4. Write strongly typed TypeScript audio manifest
        MANIFEST_TS.parent.mkdir(parents=True, exist_ok=True)
        ts_body = (
            "export interface AudioCue {\n"
            "  id: string;\n"
            "  start: number;\n"
            "  end: number;\n"
            "  speaker: string;\n"
            "  isSong?: boolean;\n"
            "  songId?: string;\n"
            "}\n\n"
            "export interface AudioTrack {\n"
            "  src: string;\n"
            "  duration: number;\n"
            "  cues: AudioCue[];\n"
            "}\n\n"
            "export interface AudioManifest {\n"
            "  pages: Record<number, AudioTrack>;\n"
            "  songs: Record<string, AudioTrack>;\n"
            "}\n\n"
            f"export const AUDIO_MANIFEST: AudioManifest = {json.dumps({'pages': {int(k): v for k, v in manifest_pages.items()}, 'songs': manifest_songs}, ensure_ascii=False, indent=2)};\n"
        )
        MANIFEST_TS.write_text(ts_body, encoding="utf-8")
        print(f"Wrote {MANIFEST_TS.relative_to(ROOT)}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    asyncio.run(main())
