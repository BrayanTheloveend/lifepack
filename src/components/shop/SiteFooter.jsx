"use client";
import { Box, Flex, HStack, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { Logo } from "@/components/brand/Logo";

const links = [
  { label: "Conditions des membres", href: "#" },
  { label: "Confidentialité", href: "#" },
  { label: "Contact & Conseil", href: "#" },
];

export function SiteFooter() {
  return (
    <Box as="footer" borderTopWidth="1px" borderColor="border" bg="bg">
      <Box maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} py={10}>
        <Flex
          justify="space-between"
          align={{ base: "start", md: "center" }}
          direction={{ base: "column", md: "row" }}
          gap={6}
        >
          <Logo size={22} />
          <HStack gap={8} wrap="wrap">
            {links.map((l) => (
              <Box
                asChild
                key={l.label}
                fontSize="13px"
                color="fg.muted"
                _hover={{ color: "gold.300", textDecoration: "none" }}
                transition="color .2s"
              >
                <NextLink href={l.href}>{l.label}</NextLink>
              </Box>
            ))}
          </HStack>
        </Flex>
        <Text mt={8} fontSize="12.5px" color="fg.subtle" maxW="70ch" lineHeight="1.7">
          © 2026 Lifepack. Les plantes et herbes proposées sont des remèdes traditionnels de terroir et ne remplacent pas un avis médical ni un traitement pharmaceutique.
        </Text>
      </Box>
    </Box>
  );
}
