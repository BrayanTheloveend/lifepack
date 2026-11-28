"use client";
import { useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { Check } from "lucide-react";
import { price } from "@/lib/format";
import { useCart } from "@/store/CartProvider";

export function ProductCard({ product: p }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const soldOut = p.stock <= 0;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (soldOut) return;
    add(p.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <Box
      asChild
      display="flex"
      flexDirection="column"
      bg="bg.panel"
      borderRadius="xl"
      borderWidth="1px"
      borderColor="border"
      p={{ base: 3.5, sm: 4 }}
      boxShadow="0 2px 8px rgba(0, 0, 0, 0.03)"
      overflow="hidden"
      transition="all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
      _hover={{
        borderColor: "gold.400",
        boxShadow: "0 12px 26px rgba(0, 0, 0, 0.08), 0 0 20px rgba(229, 163, 16, 0.12)",
        transform: "translateY(-3px)",
      }}
      role="group"
    >
      <NextLink href={`/boutique/${p.slug}`} aria-label={`${p.name}, voir la fiche`}>
        {/* Clean Photographic Image (Minimalist Landscape, like the Reference) */}
        <Box position="relative" w="full" pt="68%" bg="bg.subtle" borderRadius="lg" overflow="hidden">
          {p.image ? (
            <Box
              as="img"
              src={p.image}
              alt={p.name}
              position="absolute"
              inset={0}
              w="full"
              h="full"
              objectFit="cover"
              objectPosition="center"
              transition="transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)"
              _groupHover={{ transform: "scale(1.04)" }}
              loading="lazy"
            />
          ) : (
            <Flex position="absolute" inset={0} align="center" justify="center" bg="bg.subtle">
              <Text fontSize="xs" color="fg.subtle">Plante médicinale</Text>
            </Flex>
          )}

          {soldOut && (
            <Flex
              position="absolute"
              inset={0}
              bg="rgba(5, 6, 5, 0.75)"
              backdropFilter="blur(2px)"
              align="center"
              justify="center"
              zIndex={2}
            >
              <Box
                bg="bg.subtle"
                color="fg.muted"
                fontSize="12px"
                fontWeight="600"
                px={3.5}
                py={1}
                borderRadius="full"
                borderWidth="1px"
                borderColor="border.emphasized"
              >
                Épuisé
              </Box>
            </Flex>
          )}
        </Box>

        {/* Minimalist Content (Title, Subtitle, Price, Full-Width Button) */}
        <Flex direction="column" justify="space-between" flex={1} py={{ base: 4, sm: 5 }}>
          <Box>
            {/* Product Title */}
            <Text
              fontFamily="heading"
              fontSize={{ base: "18px", sm: "20px" }}
              fontWeight="700"
              lineHeight="1.25"
              color="fg"
              letterSpacing="-0.01em"
              _groupHover={{ color: "gold.300" }}
              transition="color 0.2s"
            >
              {p.name}
            </Text>

            {/* Subtitle / Category & Weight */}
            <Text
              fontSize="13px"
              color="fg.muted"
              mt={1.5}
              lineHeight="1.4"
            >
              {p.category} · {p.weight}
            </Text>

            {/* Large Prominent Price */}
            <Text
              fontFamily="num"
              fontSize="xl"
              fontFamily='heading'
              lineHeight="1"
              mt={4}
            >
              {price(p.price)}
            </Text>
          </Box>

          {/* Outlined Action Button with Animated Gold Gradient Text in Uppercase */}
          <Box
            as="button"
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            w="full"
            h="46px"
            mt={5}
            borderRadius="md"
            bg={
              added
                ? "rgba(134, 207, 162, 0.15)"
                : soldOut
                ? "bg.subtle"
                : "#0F130F"
            }
            borderWidth="1px"
            borderColor={
              added
                ? "#86CFA2"
                : soldOut
                ? "border"
                : "rgba(229, 163, 16, 0.55)"
            }
            fontSize="12.5px"
            fontWeight="700"
            letterSpacing="0.12em"
            textTransform="uppercase"
            display="inline-flex"
            alignItems="center"
            justifyContent="center"
            gap={2}
            transition="all 0.25s ease"
            _hover={
              !soldOut && !added
                ? {
                    borderColor: "gold.300",
                    bg: "#181D18",
                    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.18)",
                    transform: "translateY(-1px)",
                  }
                : undefined
            }
            _disabled={{ opacity: 0.45, cursor: "not-allowed", borderColor: "border" }}
          >
            {added ? (
              <Flex align="center" gap={1.5} color="#86CFA2">
                <Check size={15} strokeWidth={2.5} />
                <Text as="span" fontWeight="700">AJOUTÉ AU PANIER</Text>
              </Flex>
            ) : soldOut ? (
              <Text as="span" color="fg.subtle">RUPTURE DE STOCK</Text>
            ) : (
              <Text as="span" className="gold-gradient-animated" fontWeight="700">
                AJOUTER AU PANIER
              </Text>
            )}
          </Box>
        </Flex>
      </NextLink>
    </Box>
  );
}
