"use client";
import { Box, Flex, Grid, Heading, HStack, Text } from "@chakra-ui/react";
import { KeyRound, ShieldCheck, Share2, Sparkles } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: KeyRound,
    title: "Recevez un code",
    text: "Un membre vous recommande et vous transmet son code confidentiel. Chaque code ouvre un nombre strictement limité d'accès.",
    tag: "Invitation Personnelle",
  },
  {
    step: "02",
    icon: ShieldCheck,
    title: "Entrez-le ici",
    text: "Le code débloque la boutique privée et révèle les récoltes sauvages. Vous pouvez ensuite créer votre compte en quelques instants.",
    tag: "Accès Privilège",
    hasImage: true,
  },
  {
    step: "03",
    icon: Share2,
    title: "Commandez, puis parrainez",
    text: "Après votre première commande, vous recevez votre propre code exclusif à transmettre à une personne de confiance de votre entourage.",
    tag: "Transmission du Savoir",
  },
];

export function HowItWorks() {
  return (
    <Box as="section" borderTopWidth="1px" borderColor="border" bg="bg.subtle" py={{ base: 16, md: 22 }}>
      <Box maxW="1440px" mx="auto" px={{ base: 5, md: 12 }}>
        {/* Section Header */}
        <Flex
          direction={{ base: "column", md: "row" }}
          justify="space-between"
          align={{ md: "flex-end" }}
          gap={4}
          mb={{ base: 10, md: 14 }}
        >
          <Box>
            <HStack gap={2} mb={2.5}>
              <Box w="6px" h="6px" borderRadius="full" bg="gold.500" boxShadow="0 0 8px #E5A310" />
              <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.12em" color="gold.400" fontWeight="600">
                Protocole d'accès
              </Text>
            </HStack>
            <Heading
              as="h2"
              fontFamily="heading"
              fontWeight="400"
              fontSize={{ base: "32px", md: "46px" }}
              lineHeight="1.1"
              letterSpacing="-0.02em"
              color="fg"
            >
              Entrer en trois étapes.
            </Heading>
          </Box>
          <Text color="fg.muted" fontSize="sm" maxW="42ch" lineHeight="1.6">
            L'accès à Herbaria fonctionne sur cooptation bienveillante pour préserver la disponibilité de nos petits lots de plantes.
          </Text>
        </Flex>

        {/* 3 Modern Luxury Cards (Inspired by the Reference Image) */}
        <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap={6}>
          {steps.map((s, i) => {
            const IconComponent = s.icon;
            return (
              <Box
                key={s.title}
                position="relative"
                bg="bg.panel"
                borderWidth="1px"
                borderColor="border"
                borderRadius="xl"
                p={{ base: 6, md: 8 }}
                display="flex"
                flexDirection="column"
                justifyContent="space-between"
                minH={{ base: "260px", md: "320px" }}
                overflow="hidden"
                transition="all 0.3s ease"
                _hover={{
                  borderColor: "rgba(229, 163, 16, 0.4)",
                  boxShadow: "0 14px 34px rgba(0,0,0,0.5), 0 0 20px rgba(229,163,16,0.06)",
                  transform: "translateY(-3px)",
                }}
              >
                {/* Background subtle image for card 2 */}
                {s.hasImage && (
                  <>
                    <Box
                      as="img"
                      src="https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80"
                      alt="Sélection d'herbes"
                      position="absolute"
                      inset={0}
                      w="full"
                      h="full"
                      objectFit="cover"
                      opacity={0.12}
                      pointerEvents="none"
                    />
                    <Box
                      position="absolute"
                      inset={0}
                      bg="linear-gradient(to top, rgba(14,16,14,0.95) 0%, rgba(14,16,14,0.7) 100%)"
                      pointerEvents="none"
                    />
                  </>
                )}

                <Box position="relative" zIndex={2}>
                  {/* Step Number & Icon */}
                  <Flex justify="space-between" align="center" mb={6}>
                    <Text
                      fontFamily="num"
                      fontSize={{ base: "36px", md: "44px" }}
                      fontWeight="700"
                      lineHeight="1"
                      color="gold.500"
                    >
                      {s.step}
                    </Text>
                    <Box
                      w="40px"
                      h="40px"
                      borderRadius="full"
                      bg="bg.subtle"
                      borderWidth="1px"
                      borderColor="border.emphasized"
                      display="grid"
                      placeItems="center"
                      color="gold.400"
                    >
                      <IconComponent size={18} />
                    </Box>
                  </Flex>

                  {/* Title */}
                  <Heading
                    as="h3"
                    fontFamily="heading"
                    fontWeight="500"
                    fontSize="22px"
                    color="fg"
                    mb={3}
                  >
                    {s.title}
                  </Heading>

                  {/* Text */}
                  <Text color="fg.muted" fontSize="sm" lineHeight="1.7">
                    {s.text}
                  </Text>
                </Box>

                {/* Bottom Tag */}
                <Box position="relative" zIndex={2} pt={4} mt={4} borderTopWidth="1px" borderColor="border.subtle">
                  <Text fontSize="11px" textTransform="uppercase" letterSpacing="0.08em" color="gold.400" fontWeight="600">
                    {s.tag}
                  </Text>
                </Box>
              </Box>
            );
          })}
        </Grid>
      </Box>
    </Box>
  );
}
