"use client";
import { Box, Text } from "@chakra-ui/react";
export function StatCard({ label, value, delta, note }) {
    return (<Box borderWidth="1px" borderColor="border" bg="bg.subtle" p={5}>
      <Text fontSize="sm" color="fg.muted">{label}</Text>
      <Text fontFamily="num" fontWeight="700" fontSize="38px" lineHeight="1.1" mt={2}>{value}</Text>
      <Text fontSize="13px" fontFamily="num" mt={2} color={delta === undefined ? "fg.subtle" : delta >= 0 ? "#86CFA2" : "#E88A82"}>
        {delta !== undefined ? `${delta >= 0 ? "+" : ""}${delta.toLocaleString("fr-FR", { maximumFractionDigits: 0 })} % sur 15 jours` : note}
      </Text>
    </Box>);
}
