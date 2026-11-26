"use client";
import { Box, Flex, Grid } from "@chakra-ui/react";

/**
 * Bloc de chargement avec animation shimmer dorée subtile
 */
export function Shimmer({ w = "full", h = "20px", borderRadius = "md", ...props }) {
  return (
    <Box
      w={w}
      h={h}
      borderRadius={borderRadius}
      position="relative"
      overflow="hidden"
      bg="rgba(255, 255, 255, 0.04)"
      {...props}
    >
      <Box
        position="absolute"
        inset={0}
        background="linear-gradient(90deg, transparent 0%, rgba(229, 163, 16, 0.08) 50%, transparent 100%)"
        backgroundSize="200% 100%"
        animation="shimmerGradient 2.2s ease-in-out infinite"
        pointerEvents="none"
      />
    </Box>
  );
}

/**
 * Shimmer pour les 4 cartes de statistiques
 */
export function ShimmerStatsGrid({ count = 4 }) {
  return (
    <Grid templateColumns={{ base: "1fr", sm: "repeat(2, 1fr)", xl: `repeat(${count}, 1fr)` }} gap={4} mb={8}>
      {Array.from({ length: count }).map((_, i) => (
        <Box key={i} borderWidth="1px" borderColor="border" bg="bg.subtle" p={5} borderRadius="lg">
          <Shimmer w="40%" h="14px" mb={3} />
          <Shimmer w="65%" h="36px" mb={3} />
          <Shimmer w="50%" h="12px" />
        </Box>
      ))}
    </Grid>
  );
}

/**
 * Shimmer pour les tableaux de données
 */
export function ShimmerTable({ rows = 5, cols = 4 }) {
  return (
    <Box borderWidth="1px" borderColor="border" bg="bg.panel" borderRadius="lg" overflow="hidden">
      {/* Header */}
      <Flex p={4} borderBottomWidth="1px" borderColor="border" bg="bg.subtle" gap={4}>
        {Array.from({ length: cols }).map((_, i) => (
          <Shimmer key={i} flex={1} h="16px" />
        ))}
      </Flex>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, r) => (
        <Flex key={r} p={4} borderBottomWidth={r === rows - 1 ? 0 : "1px"} borderColor="border.subtle" gap={4} align="center">
          {Array.from({ length: cols }).map((_, c) => (
            <Shimmer key={c} flex={1} h="18px" />
          ))}
        </Flex>
      ))}
    </Box>
  );
}

/**
 * Shimmer pour les cartes produits
 */
export function ShimmerProductGrid({ count = 6 }) {
  return (
    <Grid templateColumns={{ base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }} gap={6}>
      {Array.from({ length: count }).map((_, i) => (
        <Box key={i} borderWidth="1px" borderColor="border" bg="bg.panel" borderRadius="xl" overflow="hidden" p={0}>
          <Shimmer w="full" pt="68%" borderRadius="none" />
          <Box p={5}>
            <Shimmer w="70%" h="22px" mb={2} />
            <Shimmer w="45%" h="14px" mb={4} />
            <Shimmer w="35%" h="26px" mb={5} />
            <Shimmer w="full" h="46px" borderRadius="md" />
          </Box>
        </Box>
      ))}
    </Grid>
  );
}
