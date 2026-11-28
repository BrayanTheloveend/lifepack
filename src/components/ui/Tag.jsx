"use client";
import { Box } from "@chakra-ui/react";
const tones = {
    gold: { color: "#8F5C00", borderColor: "#F7D678", bg: "#FEF4DB" },
    success: { color: "#166534", borderColor: "#BBF7D0", bg: "#F0FDF4" },
    danger: { color: "#991B1B", borderColor: "#FECACA", bg: "#FEF2F2" },
    neutral: { color: "#374151", borderColor: "#E5E7EB", bg: "#F3F4F6" },
    info: { color: "#1D4ED8", borderColor: "#BFDBFE", bg: "#EFF6FF" },
};
export function Tag({ tone = "neutral", children }) {
    return (<Box as="span" display="inline-flex" alignItems="center" h="24px" px={2.5} borderRadius="full" fontSize="12px" fontWeight="600" whiteSpace="nowrap" borderWidth="1px" {...tones[tone]}>
      {children}
    </Box>);
}
const statusTone = {
    "À préparer": "gold", "Expédiée": "info", "Livrée": "success", "Annulée": "danger",
    Actif: "success", Brouillon: "neutral", Suspendu: "danger", "Révoqué": "danger",
    Inactif: "neutral", Expirée: "neutral", Payée: "success", "À encaisser": "gold",
};
export const StatusTag = ({ status }) => (<Tag tone={statusTone[status] ?? "neutral"}>{status}</Tag>);
