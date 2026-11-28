"use client";
import { Box } from "@chakra-ui/react";
export function Toggle({ on, onChange, label }) {
    return (<Box as="button" role="switch" aria-checked={on} aria-label={label} onClick={(e) => { e.stopPropagation(); onChange(!on); }} position="relative" w="40px" h="22px" flexShrink={0} borderRadius="full" borderWidth="1px" borderColor={on ? "gold.500" : "border.emphasized"} bg={on ? "gold.500" : "bg.muted"} transition="all .2s">
      <Box position="absolute" top="2px" left={on ? "20px" : "2px"} w="16px" h="16px" borderRadius="full" bg="#FFFFFF" boxShadow="0 1px 4px rgba(0,0,0,0.2)" transition="left .2s"/>
    </Box>);
}
