#!/usr/bin/env python3
"""
Generate warm, sunlit physical storybook surface textures:
- oak-desk.jpg: sunlit honey-oak wooden library desk with natural warm grain
- parchment-paper.jpg: warm cream laid rag storybook paper
- linen-cover.jpg: rich crimson-terracotta woven bookbinding linen cloth
- cardstock-back.jpg: fibrous cream craft board for cutout reverse faces
"""

from __future__ import annotations

from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ART_OUT = Path("/home/xaccefy/workspace/projects/motherr/src/assets")


def smooth_noise_2d(h: int, w: int, gh: int, gw: int, rng: np.random.Generator) -> np.ndarray:
    grid = rng.random((gh, gw), dtype=np.float32)
    img = Image.fromarray((grid * 255.0).astype(np.uint8), mode="L")
    up = img.resize((w, h), Image.Resampling.BICUBIC)
    return np.asarray(up, dtype=np.float32) / 255.0


def generate_sunlit_oak_desk(dst_path: Path) -> None:
    """Warm, inviting sunlit honey-oak tabletop with realistic grain & soft morning light."""
    w, h = 1440, 960
    rng = np.random.default_rng(77)

    y = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    x = np.linspace(0, 1, w, dtype=np.float32)[None, :]

    warp_a = smooth_noise_2d(h, w, 9, 5, rng)
    warp_b = smooth_noise_2d(h, w, 26, 10, rng)
    fine_grain = smooth_noise_2d(h, w, 190, 30, rng)
    pores = smooth_noise_2d(h, w, 340, 68, rng)

    rings = np.sin((y * 24.0 + warp_a * 2.9 + warp_b * 1.0) * np.pi * 2.0)
    rings = np.power(0.5 + 0.5 * rings, 0.78)

    plank_positions = [0.23, 0.49, 0.75]
    plank_tones = [0.02, -0.025, 0.03, -0.015]
    edges = [0.0] + plank_positions + [1.0]
    plank_tone = np.zeros((h, w), dtype=np.float32)
    seam_dark = np.zeros((h, w), dtype=np.float32)
    for i in range(4):
        mask = (y >= edges[i]) & (y < edges[i + 1])
        plank_tone += mask * plank_tones[i]
    for p in plank_positions:
        seam_dark += np.exp(-((y - p) / 0.0020) ** 2) * 0.24

    wood_val = np.clip(
        0.46 * rings + 0.28 * fine_grain + 0.16 * warp_a + 0.10 * pores + plank_tone - seam_dark,
        0.0,
        1.0,
    )

    # Warm inviting honey-oak palette (golden caramel, sunlit chestnut, soft warm sand)
    dark = np.array([124.0, 86.0, 54.0], dtype=np.float32)
    mid = np.array([172.0, 128.0, 86.0], dtype=np.float32)
    light = np.array([214.0, 176.0, 132.0], dtype=np.float32)

    rgb = np.where(
        wood_val[..., None] < 0.52,
        dark + (mid - dark) * (wood_val[..., None] / 0.52),
        mid + (light - mid) * ((wood_val[..., None] - 0.52) / 0.48),
    )

    # Soft sunlit morning glow from upper-left window & gentle cozy edges (never dark/creepy!)
    sun = np.exp(-(((x - 0.36) / 0.62) ** 2 + ((y - 0.26) / 0.58) ** 2))
    shade = 0.80 + 0.28 * sun
    rgb = rgb * shade[..., None]
    rgb[..., 0] += sun * 18.0
    rgb[..., 1] += sun * 14.0
    rgb[..., 2] += sun * 6.0

    rgb += rng.normal(0.0, 1.3, size=(h, w, 3)).astype(np.float32)
    img = Image.fromarray(np.clip(rgb, 0.0, 255.0).astype(np.uint8), mode="RGB")
    img.save(dst_path, format="JPEG", quality=87, optimize=True)
    print(f"Saved sunlit oak desk: {dst_path.name}")


def generate_parchment_paper(dst_path: Path) -> None:
    """Warm, clean creamy rag book paper with delicate cotton-fiber tooth."""
    w, h = 768, 768
    rng = np.random.default_rng(204)

    cloudy = smooth_noise_2d(h, w, 12, 12, rng)
    medium = smooth_noise_2d(h, w, 52, 52, rng)
    fiber = rng.normal(0.0, 0.45, size=(h, w)).astype(np.float32)

    y = np.arange(h, dtype=np.float32)[:, None]
    laid_h = np.sin(y * (np.pi * 2.0 / 5.0)) * 0.5 + 0.5

    r = 252.0 - cloudy * 5.0 - medium * 3.5 - laid_h * 1.4 + fiber * 1.8
    g = 246.0 - cloudy * 6.0 - medium * 4.5 - laid_h * 1.6 + fiber * 1.7
    b = 232.0 - cloudy * 8.0 - medium * 6.0 - laid_h * 2.0 + fiber * 1.6

    rgb = np.stack([r, g, b], axis=2)
    img = Image.fromarray(np.clip(rgb, 0.0, 255.0).astype(np.uint8), mode="RGB")
    img.save(dst_path, format="JPEG", quality=86, optimize=True)
    print(f"Saved warm book paper: {dst_path.name}")


def generate_linen_cover(dst_path: Path) -> None:
    """Warm woven crimson-terracotta bookbinding cloth texture."""
    w, h = 512, 512
    rng = np.random.default_rng(311)

    y = np.arange(h, dtype=np.float32)[:, None]
    x = np.arange(w, dtype=np.float32)[None, :]
    warp = np.sin(x * np.pi * 0.5) * 0.5 + 0.5
    weft = np.sin(y * np.pi * 0.5) * 0.5 + 0.5
    weave = 0.5 * warp + 0.5 * weft
    soft = smooth_noise_2d(h, w, 18, 18, rng)

    val = 0.48 * weave + 0.52 * soft
    r = 142.0 + val * 36.0
    g = 46.0 + val * 20.0
    b = 26.0 + val * 14.0

    rgb = np.stack([r, g, b], axis=2)
    img = Image.fromarray(np.clip(rgb, 0.0, 255.0).astype(np.uint8), mode="RGB")
    img.save(dst_path, format="JPEG", quality=86, optimize=True)
    print(f"Saved linen bookcloth: {dst_path.name}")


def generate_cardstock_back(dst_path: Path) -> None:
    """Clean warm cream matte paperboard texture for reverse faces of cutouts."""
    w, h = 384, 384
    rng = np.random.default_rng(412)

    mottle = smooth_noise_2d(h, w, 16, 16, rng)
    grain = smooth_noise_2d(h, w, 88, 88, rng)

    r = 244.0 - mottle * 9.0 - grain * 6.0
    g = 235.0 - mottle * 10.0 - grain * 7.0
    b = 214.0 - mottle * 12.0 - grain * 8.0

    rgb = np.stack([r, g, b], axis=2)
    img = Image.fromarray(np.clip(rgb, 0.0, 255.0).astype(np.uint8), mode="RGB")
    img.save(dst_path, format="JPEG", quality=84, optimize=True)
    print(f"Saved cardstock backing: {dst_path.name}")


def main() -> None:
    ART_OUT.mkdir(parents=True, exist_ok=True)
    # Remove unused creepy PNGs & old dark textures so dist stays clean
    for old_file in ("kolobok.png", "babushka.png", "hare.png", "wolf.png", "walnut-desk.jpg", "leather-cover.jpg"):
        p = ART_OUT / old_file
        if p.exists():
            p.unlink()

    generate_sunlit_oak_desk(ART_OUT / "oak-desk.jpg")
    generate_parchment_paper(ART_OUT / "parchment-paper.jpg")
    generate_linen_cover(ART_OUT / "linen-cover.jpg")
    generate_cardstock_back(ART_OUT / "cardstock-back.jpg")


if __name__ == "__main__":
    main()
