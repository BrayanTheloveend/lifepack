"use client";
import { Flex, IconButton, Text } from "@chakra-ui/react";
import { Minus, Plus } from "lucide-react";
import { Ic } from "@/components/ui/Ic";
export function QuantityStepper({ value, onChange, max = 99, size = 40, }) {
    const btn = {
        variant: "plain", h: `${size}px`, minW: `${size}px`, color: "fg.muted",
        _hover: { color: "gold.300", bg: "bg.muted" }, _disabled: { opacity: 0.3 },
    };
    return (<Flex align="center" borderWidth="1px" borderColor="border.emphasized" borderRadius="full" w="fit-content" overflow="hidden">
      <IconButton aria-label="Diminuer la quantité" {...btn} onClick={() => onChange(value - 1)}><Ic icon={Minus} size={16}/></IconButton>
      <Text minW="36px" textAlign="center" fontSize="sm" fontFamily="num" fontWeight="600" aria-live="polite">{value}</Text>
      <IconButton aria-label="Augmenter la quantité" {...btn} disabled={value >= max} onClick={() => onChange(value + 1)}><Ic icon={Plus} size={16}/></IconButton>
    </Flex>);
}
