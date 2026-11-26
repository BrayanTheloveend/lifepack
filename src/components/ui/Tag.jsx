"use client";
import { Box } from "@chakra-ui/react";
const tones = {
    gold: { color: "gold.300", borderColor: "rgba(229,163,16,0.45)", bg: "rgba(229,163,16,0.1)" },
    success: { color: "#86CFA2", borderColor: "#27432F", bg: "rgba(134,207,162,0.07)" },
    danger: { color: "#E88A82", borderColor: "#51231F", bg: "rgba(232,138,130,0.07)" },
    neutral: { color: "fg.muted", borderColor: "border.emphasized", bg: "rgba(255,255,255,0.02)" },
    info: { color: "#8DB7E8", borderColor: "#243A57", bg: "rgba(141,183,232,0.07)" },
};
export function Tag({ tone = "neutral", children }) {
    return (<Box as="span" display="inline-flex" alignItems="center" h="24px" px={2.5} borderRadius="full" fontSize="12px" fontWeight="500" whiteSpace="nowrap" borderWidth="1px" {...tones[tone]}>
      {children}
    </Box>);
}
const statusTone = {
    "À préparer": "gold", "Expédiée": "info", "Livrée": "success", "Annulée": "danger",
    Actif: "success", Brouillon: "neutral", Suspendu: "danger", "Révoqué": "danger",
    Inactif: "neutral", Expirée: "neutral", Payée: "success", "À encaisser": "gold",
};
export const StatusTag = ({ status }) => (<Tag tone={statusTone[status] ?? "neutral"}>{status}</Tag>);
