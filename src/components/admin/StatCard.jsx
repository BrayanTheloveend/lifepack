"use client";
import { Box, Text } from "@chakra-ui/react";
export function StatCard({ label, value, delta, note }) {
    return (<Box borderWidth="1px" borderColor="border" bg="bg.panel" borderRadius="lg" p={5} boxShadow="0 2px 10px rgba(0,0,0,0.03)">
      <Text fontSize="12.5px" fontWeight="700" color="fg.muted" textTransform="uppercase" letterSpacing="0.06em">{label}</Text>
      <Text fontFamily="num" fontWeight="800" color="fg" fontSize="36px" lineHeight="1.1" mt={2}>{value}</Text>
      <Text fontSize="13px" fontFamily="num" mt={2} fontWeight="600" color={delta === undefined ? "fg.subtle" : delta >= 0 ? "#1E6B37" : "#B91C1C"}>
        {delta !== undefined ? `${delta >= 0 ? "+" : ""}${delta.toLocaleString("fr-FR", { maximumFractionDigits: 0 })} % sur 15 jours` : note}
      </Text>
    </Box>);
}
