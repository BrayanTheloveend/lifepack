"use client";
import { Button } from "@chakra-ui/react";
const looks = {
    primary: {
        background: "linear-gradient(135deg, #FDE69E 0%, #F7CE55 20%, #E5A310 70%, #C48408 100%)",
        color: "#0D110D",
        fontWeight: "700",
        borderWidth: "1px",
        borderColor: "rgba(255, 246, 222, 0.4)",
        boxShadow: "0 4px 18px rgba(229, 163, 16, 0.28)",
        _hover: {
            background: "linear-gradient(135deg, #FFF6DE 0%, #FDE69E 25%, #F7CE55 60%, #E5A310 100%)",
            borderColor: "gold.300",
            boxShadow: "0 6px 24px rgba(229, 163, 16, 0.45)",
            transform: "translateY(-1px)",
        },
        _disabled: { opacity: 0.4, cursor: "not-allowed", boxShadow: "none" },
    },
    accent: {
        background: "linear-gradient(135deg, #86CFA2 0%, #3B8A5A 100%)",
        color: "white",
        fontWeight: "600",
        borderWidth: "1px",
        borderColor: "rgba(255,255,255,0.2)",
    },
    outline: {
        bg: "bg.panel",
        color: "fg",
        fontWeight: "600",
        borderWidth: "1px",
        borderColor: "border.emphasized",
        boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
        _hover: { borderColor: "gold.500", color: "gold.500", bg: "bg.subtle" },
    },
    quiet: { bg: "transparent", color: "fg", fontWeight: "600", _hover: { color: "gold.500", bg: "bg.muted" } },
    danger: {
        bg: "#FEF2F2", color: "#B91C1C", fontWeight: "600", borderWidth: "1px", borderColor: "#FECACA",
        _hover: { bg: "#FEE2E2", borderColor: "#EF4444" },
    },
};
export function Btn({ look = "primary", ...props }) {
    return (<Button variant="plain" h="44px" px={6} borderRadius="full" fontSize="sm" fontWeight="600" letterSpacing="0.01em" transition="all .25s ease" {...looks[look]} {...props}/>);
}
