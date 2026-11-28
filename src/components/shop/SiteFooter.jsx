"use client";
import { Box, Flex, HStack, Text, Grid, Stack } from "@chakra-ui/react";
import NextLink from "next/link";
import { Mail, Phone, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export function SiteFooter() {
  return (
    <Box as="footer" borderTopWidth="1px" borderColor="border" bg="bg.panel" mt={16}>
      <Box maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 12, md: 16 }}>
        <Grid
          templateColumns={{ base: "1fr", md: "1.3fr 1.2fr 1fr" }}
          gap={{ base: 10, md: 12 }}
          pb={10}
          borderBottomWidth="1px"
          borderColor="border"
        >
          {/* Brand & mission */}
          <Box>
            <Logo size={24} />
            <Text mt={4} fontSize="13.5px" color="fg.muted" lineHeight="1.7" maxW="42ch">
              Maison d'herboristerie confidentielle d'exception. Sélection rigoureuse de plantes médicinales, racines et infusions rares de terroir.
            </Text>
            <HStack gap={2} mt={4} color="gold.600" fontSize="12.5px" fontWeight="600">
              <ShieldCheck size={16} />
              <Text>Expédition discrète & sécurisée sous pli scellé</Text>
            </HStack>
          </Box>

          {/* Contact Direct */}
          <Box>
            <Text
              fontSize="12px"
              fontWeight="700"
              textTransform="uppercase"
              letterSpacing="0.12em"
              color="fg"
              mb={4}
            >
              Contact & Assistance
            </Text>
            <Stack gap={3.5}>
              <Flex align="center" gap={3}>
                <Box
                  p={2}
                  borderRadius="md"
                  bg="bg.subtle"
                  color="gold.600"
                  display="grid"
                  placeItems="center"
                  flexShrink={0}
                >
                  <Mail size={16} />
                </Box>
                <Box>
                  <Text fontSize="11px" color="fg.subtle" textTransform="uppercase" letterSpacing="0.05em">
                    Service Client & Commandes
                  </Text>
                  <Box
                    as="a"
                    href="mailto:Lifepacks44@gmail.com"
                    fontSize="14px"
                    fontWeight="600"
                    color="fg"
                    _hover={{ color: "gold.500", textDecoration: "underline" }}
                    transition="color .2s"
                  >
                    Lifepacks44@gmail.com
                  </Box>
                </Box>
              </Flex>

              <Flex align="center" gap={3}>
                <Box
                  p={2}
                  borderRadius="md"
                  bg="bg.subtle"
                  color="gold.600"
                  display="grid"
                  placeItems="center"
                  flexShrink={0}
                >
                  <Phone size={16} />
                </Box>
                <Box>
                  <Text fontSize="11px" color="fg.subtle" textTransform="uppercase" letterSpacing="0.05em">
                    Téléphone & Ligne Directe
                  </Text>
                  <Box
                    as="a"
                    href="tel:+13512295271"
                    fontSize="14px"
                    fontWeight="600"
                    color="fg"
                    _hover={{ color: "gold.500", textDecoration: "underline" }}
                    transition="color .2s"
                  >
                    +1 (351) 229-5271
                  </Box>
                </Box>
              </Flex>
            </Stack>
          </Box>

          {/* Navigation & Informations */}
          <Box>
            <Text
              fontSize="12px"
              fontWeight="700"
              textTransform="uppercase"
              letterSpacing="0.12em"
              color="fg"
              mb={4}
            >
              Navigation
            </Text>
            <Stack gap={2.5} fontSize="13.5px">
              <Box asChild color="fg.muted" _hover={{ color: "gold.500" }} transition="color .2s">
                <NextLink href="/boutique">Boutique en ligne</NextLink>
              </Box>
              <Box asChild color="fg.muted" _hover={{ color: "gold.500" }} transition="color .2s">
                <NextLink href="/compte">Espace Membre</NextLink>
              </Box>
              <Box asChild color="fg.muted" _hover={{ color: "gold.500" }} transition="color .2s">
                <a href="mailto:Lifepacks44@gmail.com">Conseil & Pharmacopée</a>
              </Box>
            </Stack>
          </Box>
        </Grid>

        <Flex
          justify="space-between"
          align={{ base: "start", sm: "center" }}
          direction={{ base: "column", sm: "row" }}
          gap={4}
          pt={8}
        >
          <Text fontSize="12.5px" color="fg.subtle" maxW="70ch" lineHeight="1.6">
            © {new Date().getFullYear()} Lifepack. Les plantes et herbes proposées sont des remèdes traditionnels de terroir et ne remplacent pas un avis médical ni un traitement pharmaceutique.
          </Text>
        </Flex>
      </Box>
    </Box>
  );
}
