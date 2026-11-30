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
  return (
    <Box
      as="span"
      display="inline-flex"
      alignItems="center"
      h="24px"
      px={2.5}
      borderRadius="full"
      fontSize="12px"
      fontWeight="600"
      whiteSpace="nowrap"
      borderWidth="1px"
      {...tones[tone]}
    >
      {children}
    </Box>
  );
}

const statusTone = {
  "À préparer": "gold",
  Processing: "gold",
  Expédiée: "info",
  Shipped: "info",
  Livrée: "success",
  Delivered: "success",
  Annulée: "danger",
  Cancelled: "danger",
  Actif: "success",
  Active: "success",
  Brouillon: "neutral",
  Draft: "neutral",
  Suspendu: "danger",
  Suspended: "danger",
  Révoqué: "danger",
  Revoked: "danger",
  Inactif: "neutral",
  Inactive: "neutral",
  Expirée: "neutral",
  Expired: "neutral",
  Payée: "success",
  Paid: "success",
  "À encaisser": "gold",
  Pending: "gold",
};

const statusLabels = {
  "À préparer": "Processing",
  Expédiée: "Shipped",
  Livrée: "Delivered",
  Annulée: "Cancelled",
  Actif: "Active",
  Brouillon: "Draft",
  Suspendu: "Suspended",
  Révoqué: "Revoked",
  Inactif: "Inactive",
  Expirée: "Expired",
  Payée: "Paid",
  "À encaisser": "Pending Payment",
};

export const StatusTag = ({ status }) => {
  const displayLabel = statusLabels[status] || status;
  return <Tag tone={statusTone[status] ?? "neutral"}>{displayLabel}</Tag>;
};
