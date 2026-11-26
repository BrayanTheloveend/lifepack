"use client";
import { Button } from "@chakra-ui/react";
const looks = {
    primary: {
        background: "linear-gradient(135deg, #FDE69E 0%, #F7CE55 20%, #E5A310 70%, #C48408 100%)",
        color: "#050605",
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
        borderWidth: "1px",
        borderColor: "rgba(255,255,255,0.2)",
    },
    outline: {
        bg: "rgba(10, 13, 10, 0.6)",
        color: "fg",
        borderWidth: "1px",
        borderColor: "border.emphasized",
        backdropFilter: "blur(8px)",
        _hover: { borderColor: "gold.400", color: "gold.300", bg: "bg.muted" },
    },
    quiet: { bg: "transparent", color: "fg.muted", _hover: { color: "gold.300", bg: "bg.muted" } },
    danger: {
        bg: "transparent", color: "red.400", borderWidth: "1px", borderColor: "red.900",
        _hover: { bg: "red.950", borderColor: "red.500" },
    },
};
export function Btn({ look = "primary", ...props }) {
    return (<Button variant="plain" h="44px" px={6} borderRadius="full" fontSize="sm" fontWeight="600" letterSpacing="0.01em" transition="all .25s ease" {...looks[look]} {...props}/>);
}
