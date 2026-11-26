"use client";
import { chakra } from "@chakra-ui/react";
function rng(seed) {
    let s = seed * 9301 + 49297;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}
const pointed = (L, W) => `M0 0 C ${L * 0.25} ${-W} ${L * 0.72} ${-W * 0.75} ${L} 0 C ${L * 0.72} ${W * 0.75} ${L * 0.25} ${W} 0 0 Z`;
const rounded = (L, W) => `M0 0 C ${L * 0.12} ${-W} ${L * 0.88} ${-W} ${L} 0 C ${L * 0.88} ${W} ${L * 0.12} ${W} 0 0 Z`;
const rib = (L) => `M0 0 L ${L * 0.96} 0`;
function leaf(shape, L, W, tf, veins = false) {
    const out = [
        { d: shape === "pointed" ? pointed(L, W) : rounded(L, W), tf },
        { d: rib(L), tf, op: 0.55 },
    ];
    if (veins) {
        for (const t of [0.22, 0.38, 0.54, 0.7]) {
            const b = W * Math.sin(Math.PI * t) * 0.85;
            out.push({ d: `M${t * L} 0 L${t * L + L * 0.16} ${-b}`, tf, op: 0.35 });
            out.push({ d: `M${t * L} 0 L${t * L + L * 0.16} ${b}`, tf, op: 0.35 });
        }
    }
    return out;
}
function build(kind, seed) {
    const r = rng(seed);
    const j = (n) => (r() - 0.5) * 2 * n;
    const els = [];
    const roots = () => [
        { d: "M200 478 C 190 488 176 494 158 497", op: 0.5 },
        { d: "M200 478 C 204 490 216 496 236 498", op: 0.5 },
        { d: "M200 478 C 198 488 196 494 190 499", op: 0.4 },
    ];
    if (kind === "pinnate") {
        els.push({ d: "M200 478 C 188 390 214 300 200 210 S 206 110 204 62" });
        for (let i = 0; i < 9; i++) {
            const y = 448 - i * 40;
            const x = 200 + Math.sin(i * 0.9) * 6;
            const L = 96 - i * 7.5 + j(4);
            const W = L * 0.2;
            els.push(...leaf("pointed", L, W, `translate(${x} ${y}) rotate(${-38 + j(5)})`));
            els.push(...leaf("pointed", L, W, `translate(${x} ${y}) rotate(${-142 + j(5)})`));
        }
        els.push(...leaf("pointed", 44, 9, "translate(204 62) rotate(-90)"));
    }
    if (kind === "lance") {
        const defs = [
            { a: -96, L: 345, W: 46 }, { a: -72, L: 300, W: 42 }, { a: -122, L: 292, W: 40 },
            { a: -52, L: 232, W: 36 }, { a: -142, L: 212, W: 34 },
        ];
        for (const d of defs)
            els.push(...leaf("pointed", d.L + j(10), d.W, `translate(200 478) rotate(${d.a + j(5)})`, true));
    }
    if (kind === "flower") {
        els.push({ d: "M200 272 C 196 340 206 410 200 478" });
        els.push(...leaf("pointed", 118, 34, "translate(201 408) rotate(-34)", true));
        els.push(...leaf("pointed", 98, 30, "translate(199 372) rotate(-148)", true));
        for (let k = 0; k < 5; k++) {
            els.push(...leaf("round", 118 + j(6), 66, `translate(200 214) rotate(${-90 + k * 72 + j(4)})`));
        }
        els.push({ d: "M200 214 L 200 150", op: 0.6 });
        els.push({ d: "M193 214 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0", op: 0.8 });
    }
    if (kind === "blades") {
        for (let k = 0; k < 9; k++) {
            const bx = 200 + (k - 4) * 7;
            const tx = 200 + (k - 4) * 40 + j(8);
            const ty = 64 + Math.abs(k - 4) * 30 + j(14);
            const cx = bx + (tx - bx) * 0.15;
            const cy = 300 + j(20);
            els.push({ d: `M${bx - 3} 478 Q ${cx} ${cy} ${tx} ${ty} Q ${cx + 8} ${cy + 10} ${bx + 3} 478 Z` });
            els.push({ d: `M${bx} 478 Q ${cx + 4} ${cy + 5} ${tx} ${ty}`, op: 0.45 });
        }
    }
    if (kind === "round") {
        els.push({ d: "M200 478 C 190 400 212 320 198 240 S 206 122 200 72" });
        for (let i = 0; i < 8; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            const y = 446 - i * 46;
            const x = 200 + Math.sin(i * 0.8) * 7;
            const L = 84 - i * 4.5 + j(4);
            els.push(...leaf("round", L, L * 0.42, `translate(${x} ${y}) rotate(${side > 0 ? -40 + j(6) : -140 + j(6)})`));
        }
        els.push(...leaf("round", 46, 19, "translate(200 72) rotate(-90)"));
    }
    return [...els, ...roots()];
}
export function PlantPlate({ kind, seed = 1, animate = false, delay = 0, strokeWidth = 1.2, label, }) {
    const els = build(kind, seed);
    return (<chakra.svg viewBox="0 0 400 500" w="100%" h="100%" fill="none" stroke="currentColor" color="gold.500" strokeWidth={strokeWidth} role="img" aria-label={label ?? "Illustration botanique"} css={animate ? {
            "& .draw": {
                strokeDasharray: 1, strokeDashoffset: 1,
                animation: "draw 2.1s cubic-bezier(.4,0,.2,1) forwards",
            },
        } : undefined}>
      {els.map((e, i) => (<path key={i} d={e.d} transform={e.tf} opacity={e.op ?? 1} pathLength={1} className={animate ? "draw" : undefined} style={animate ? { animationDelay: `${delay + i * 0.045}s` } : undefined}/>))}
    </chakra.svg>);
}
