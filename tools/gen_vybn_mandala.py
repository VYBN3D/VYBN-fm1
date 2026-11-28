#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Generate the VYBN psychedelic intro mandala as an original vector artwork.

Written to docs/assets/vybn-mandala.svg and used by the landing-page intro
overlay. Everything is hand-built ornamental geometry (rings, paisley
petals, rays, star dust) so no third-party art is embedded.
"""
import math
import random
import sys
from pathlib import Path

CX = CY = 900.0
SIZE = 1800

PALETTE = {
    "magenta": "#ff4fb8",
    "cyan": "#4fe3ff",
    "lime": "#b8ff4f",
    "violet": "#9b79ff",
    "orange": "#ff8a4f",
    "deep": "#1b0f2e",
}


def petal_path(length, width, curl=True):
    """A paisley teardrop petal pointing up from the origin."""
    w = width
    d = [
        f"M0 0",
        f"C{w * .95:.0f} {-length * .12:.0f} {w:.0f} {-length * .55:.0f} 0 {-length:.0f}",
        f"C{-w:.0f} {-length * .55:.0f} {-w * .95:.0f} {-length * .12:.0f} 0 0",
        "Z",
    ]
    inner = []
    if curl:
        # an inner curl echoing the outer contour
        inner.append(
            f"M0 {-length * .18:.0f}C{w * .45:.0f} {-length * .28:.0f} {w * .38:.0f} "
            f"{-length * .52:.0f} 0 {-length * .58:.0f}C{-w * .38:.0f} {-length * .52:.0f} "
            f"{-w * .45:.0f} {-length * .28:.0f} 0 {-length * .18:.0f}Z"
        )
        # a spiral tip
        r = length * .13
        inner.append(
            f"M0 {-length * .62:.0f}c{r:.0f} 0 {r:.0f} {r * 1.4:.0f} 0 {r * 1.4:.0f}"
            f"c{-r * .55:.0f} 0 {-r * .55:.0f} {-r * .8:.0f} 0 {-r * .8:.0f}"
        )
    return "\n".join(d), inner


def dots_line(length, n, r0, r1, color, opacity):
    out = []
    for i in range(n):
        t = (i + 1) / (n + 1)
        y = -length * t
        out.append(
            f'<circle cx="0" cy="{y:.0f}" r="{(r1 + (r0 - r1) * t):.1f}" '
            f'fill="{color}" opacity="{opacity:.2f}"/>'
        )
    return "\n".join(out)


def ring(count, radius, inner, stroke, fill, sw, opacity=1.0, extra=""):
    uses = []
    for i in range(count):
        a = i * 360.0 / count
        uses.append(
            f'<use href="#{inner}" transform="rotate({a:.0f}) translate(0 {-radius:.0f})" '
            f'opacity="{opacity:.2f}"/>'
        )
    return (
        f'<g stroke="{stroke}" stroke-width="{sw}" fill="{fill}" {extra}>'
        + "".join(uses)
        + "</g>"
    )


def build():
    rnd = random.Random(7)
    P = PALETTE
    defs = [f"<defs>"]
    # gradients
    defs.append(
        f'<radialGradient id="gM" cx=".35" cy=".3" r=".9">'
        f'<stop offset="0" stop-color="{P["magenta"]}"/>'
        f'<stop offset=".55" stop-color="{P["violet"]}"/>'
        f'<stop offset="1" stop-color="{P["deep"]}"/></radialGradient>'
    )
    defs.append(
        f'<linearGradient id="gC" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="{P["cyan"]}"/>'
        f'<stop offset="1" stop-color="{P["magenta"]}"/></linearGradient>'
    )
    defs.append(
        f'<linearGradient id="gL" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="{P["lime"]}"/>'
        f'<stop offset="1" stop-color="{P["cyan"]}"/></linearGradient>'
    )
    defs.append(
        f'<radialGradient id="gCore" cx=".5" cy=".5" r=".5">'
        f'<stop offset="0" stop-color="#ffffff"/>'
        f'<stop offset=".25" stop-color="{P["lime"]}"/>'
        f'<stop offset=".6" stop-color="{P["magenta"]}"/>'
        f'<stop offset="1" stop-color="{P["deep"]}" stop-opacity="0"/></radialGradient>'
    )

    # --- petal symbols -----------------------------------------------------
    d, inner = petal_path(210, 62)
    defs.append(
        '<g id="petalA">'
        f'<path d="{d}" fill="url(#gM)"/>'
        f'<path d="{inner[0]}" fill="none" stroke="{P["cyan"]}" stroke-width="2.5" opacity=".85"/>'
        + dots_line(190, 5, 5.5, 2.0, P["cyan"], .9)
        + "</g>"
    )

    d2, _ = petal_path(150, 44)
    defs.append(
        '<g id="petalB">'
        f'<path d="{d2}" fill="url(#gL)"/>'
        f'<path d="{d2}" fill="none" stroke="{P["deep"]}" stroke-width="1.4" opacity=".55"/>'
        + dots_line(130, 4, 4.0, 1.6, "#0b0714", .9)
        + "</g>"
    )

    d3, inner3 = petal_path(96, 30)
    defs.append(
        '<g id="petalC">'
        f'<path d="{d3}" fill="url(#gC)"/>'
        f'<path d="{inner3[0]}" fill="none" stroke="#0b0714" stroke-width="1.6" opacity=".7"/>'
        "</g>"
    )

    # a small paisley leaf used for the outermost sparse ring
    d4, _ = petal_path(120, 26)
    defs.append(
        '<g id="leaf">'
        f'<path d="{d4}" fill="none" stroke="{P["orange"]}" stroke-width="2" opacity=".8"/>'
        f'<path d="{d4}" fill="{P["deep"]}" opacity=".45" transform="scale(.86)"/>'
        "</g>"
    )

    defs.append("</defs>")
    body = []
    body.append(f'<g transform="translate({CX:.0f} {CY:.0f})">')

    # faint full disc behind everything
    body.append(f'<circle r="820" fill="{P["deep"]}" opacity=".55"/>')

    # radial rays (fine engraved linework)
    rays = []
    for i in range(72):
        a = i * 360.0 / 72
        r1 = 470 if i % 2 else 505
        rays.append(
            f'<line x1="0" y1="-440" x2="0" y2="-{r1}" transform="rotate({a:.0f})" '
            f'stroke="{P["violet"]}" stroke-width="1" opacity=".35"/>'
        )
    body.append("".join(rays))

    # concentric guide circles
    for r, sw, op, dash in ((830, 2.0, .5, "2 10"), (770, 1.2, .4, None), (470, 1.2, .35, "10 6"), (330, 1.6, .4, None)):
        dashattr = f' stroke-dasharray="{dash}"' if dash else ""
        body.append(f'<circle r="{r}" fill="none" stroke="{P["magenta"]}" stroke-width="{sw}" opacity="{op}"{dashattr}/>')

    # the rings of petals
    body.append(ring(24, 720, "leaf", "none", "none", 0))
    body.append(ring(16, 660, "petalA", P["cyan"], "none", 0, opacity=.95))
    body.append(ring(12, 470, "petalB", P["cyan"], "none", 0, opacity=.9,
                     extra='transform="rotate(7.5)"'))
    body.append(ring(8, 330, "petalC", P["lime"], "none", 0, opacity=.9))

    # interstitial dot chains between the big petals
    dots = []
    for i in range(16):
        a = (i + .5) * 360.0 / 16
        dots.append(
            f'<g transform="rotate({a:.0f})">'
            + "".join(
                f'<circle cx="0" cy="-{y}" r="{r}" fill="{P["lime"]}" opacity=".8"/>'
                for y, r in ((600, 5), (628, 3.4), (650, 2.2))
            )
            + "</g>"
        )
    body.append("".join(dots))

    # star dust (deterministic scatter)
    stars = []
    for _ in range(140):
        a = rnd.uniform(0, 360)
        r = rnd.uniform(120, 860)
        s = rnd.choice((1.2, 1.8, 2.6, 3.6))
        c = rnd.choice((P["cyan"], P["magenta"], P["lime"], "#ffffff"))
        x, y = r * math.sin(math.radians(a)), -r * math.cos(math.radians(a))
        stars.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{s}" fill="{c}" opacity="{rnd.uniform(.35, .9):.2f}"/>')
    # four-point sparkles
    for _ in range(26):
        a = rnd.uniform(0, 360)
        r = rnd.uniform(200, 840)
        x, y = r * math.sin(math.radians(a)), -r * math.cos(math.radians(a))
        s = rnd.uniform(6, 14)
        c = rnd.choice((P["cyan"], "#ffffff", P["magenta"]))
        stars.append(
            f'<path d="M{x:.0f} {y - s:.0f}L{x + s * .28:.0f} {y:.0f}L{x:.0f} {y + s:.0f}'
            f'L{x - s * .28:.0f} {y:.0f}Z" fill="{c}" opacity=".85"/>'
        )
    body.append("".join(stars))

    # the eye of the mandala
    body.append('<circle r="150" fill="url(#gCore)" opacity=".9"/>')
    body.append(f'<circle r="150" fill="none" stroke="{P["cyan"]}" stroke-width="2.5" opacity=".8"/>')
    body.append(f'<circle r="112" fill="none" stroke="{P["magenta"]}" stroke-width="1.6" stroke-dasharray="4 8"/>')
    body.append(f'<circle r="74" fill="none" stroke="{P["lime"]}" stroke-width="1.6" opacity=".8"/>')
    # tiny inner petals
    body.append(ring(6, 92, "petalC", "none", "none", 0, opacity=.75, extra='transform="rotate(30)"'))
    body.append(f'<circle r="26" fill="#ffffff" opacity=".95"/>')

    body.append("</g>")
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}" '
        f'role="img" aria-label="Original VYBN psychedelic mandala artwork">\n'
        + "\n".join(defs)
        + "\n"
        + "\n".join(body)
        + "\n</svg>\n"
    )
    return svg


def main(output):
    svg = build()
    Path(output).write_text(svg, encoding="utf-8")
    print(f"mandala: {output} ({len(svg)} bytes)")


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "docs" / "assets" / "vybn-mandala.svg"
    main(out)
