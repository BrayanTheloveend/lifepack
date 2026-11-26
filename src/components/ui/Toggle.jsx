"use client";
import { Box } from "@chakra-ui/react";
export function Toggle({ on, onChange, label }) {
    return (<Box as="button" role="switch" aria-checked={on} aria-label={label} onClick={(e) => { e.stopPropagation(); onChange(!on); }} position="relative" w="38px" h="20px" flexShrink={0} borderWidth="1px" borderColor={on ? "gold.500" : "border.emphasized"} bg={on ? "rgba(200,162,74,0.15)" : "transparent"} transition="all .2s">
      <Box position="absolute" top="2px" left={on ? "20px" : "2px"} w="14px" h="14px" bg={on ? "gold.500" : "fg.subtle"} transition="left .2s, background .2s"/>
    </Box>);
}
