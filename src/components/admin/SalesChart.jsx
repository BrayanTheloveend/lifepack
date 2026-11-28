"use client";
import { useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { price } from "@/lib/format";
export function SalesChart({ data }) {
    const [hover, setHover] = useState(null);
    const W = 760, H = 260, PL = 30, PR = 30, PT = 16, PB = 28;
    const max = Math.max(1, ...data.map((d) => d.value)) * 1.1;
    const x = (i) => PL + (i * (W - PL - PR)) / Math.max(1, data.length - 1);
    const y = (v) => PT + (1 - v / max) * (H - PT - PB);
    const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)} ${y(d.value)}`).join(" ");
    const area = `${line} L${x(data.length - 1)} ${H - PB} L${x(0)} ${H - PB} Z`;
    const idx = hover ?? data.length - 1;
    const active = data[idx];
    return (<Box>
      <Flex justify="space-between" align="baseline" mb={3}>
        <Text fontFamily="heading" fontSize="30px">{price(active.value)}</Text>
        <Text fontSize="sm" color="fg.muted">{active.label}</Text>
      </Flex>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Chiffre d'affaires des 14 derniers jours" onMouseLeave={() => setHover(null)}>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (<line key={t} x1={PL} x2={W - PR} y1={PT + t * (H - PT - PB)} y2={PT + t * (H - PT - PB)} stroke="rgba(0, 0, 0, 0.08)" strokeWidth="1"/>))}
        <path d={area} fill="#C8A24A" opacity="0.12"/>
        <path d={line} fill="none" stroke="#C8A24A" strokeWidth="2"/>
        <line x1={x(idx)} x2={x(idx)} y1={PT} y2={H - PB} stroke="#C8A24A" strokeWidth="1.5" opacity="0.6"/>
        <rect x={x(idx) - 4} y={y(active.value) - 4} width="8" height="8" fill="#C8A24A" rx="2"/>
        {data.map((d, i) => (<g key={d.label}>
            <rect x={x(i) - (W / data.length) / 2} y={0} width={W / data.length} height={H} fill="transparent" onMouseEnter={() => setHover(i)}/>
            {i % 2 === 0 && <text x={x(i)} y={H - 8} fontSize="11" textAnchor="middle" fill="#616B5F" fontWeight="500">{d.label}</text>}
          </g>))}
      </svg>
    </Box>);
}
