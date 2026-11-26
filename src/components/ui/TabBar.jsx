"use client";
import { Box, Flex, Text } from "@chakra-ui/react";
export function TabBar({ items, value, onChange, }) {
    return (<Flex role="tablist" gap={{ base: 5, md: 7 }} borderBottomWidth="1px" borderColor="border" overflowX="auto">
      {items.map((it) => {
            const active = it.value === value;
            return (<Box as="button" key={it.value} role="tab" aria-selected={active} onClick={() => onChange(it.value)} py={3} whiteSpace="nowrap" fontSize="sm" color={active ? "gold.300" : "fg.muted"} borderBottomWidth="2px" mb="-1px" borderColor={active ? "gold.500" : "transparent"} _hover={{ color: active ? "gold.300" : "fg" }} transition="color .2s">
            {it.label}
            {it.count !== undefined && <Text as="span" ml={2} fontFamily="num" fontSize="xs" color="fg.subtle">{it.count}</Text>}
          </Box>);
        })}
    </Flex>);
}
