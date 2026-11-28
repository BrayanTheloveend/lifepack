"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import { Box, chakra, Flex, Grid, Heading, HStack, Input, Stack, Text } from "@chakra-ui/react";
import { Lock, Unlock, Sparkles, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Btn } from "@/components/ui/Btn";
import { ACCESS_COOKIE, grantAccess } from "@/lib/access";
import { useStore } from "@/store/StoreProvider";

export function Hero() {
  const router = useRouter();
  const { checkCode, consumeCode } = useStore();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const hasCookie = document.cookie.split("; ").some((c) => c === `${ACCESS_COOKIE}=1`);
    if (hasCookie) {
      setUnlocked(true);
    }
  }, []);

  const handleUnlock = async (e) => {
    e.preventDefault();
    const raw = value.trim().toUpperCase();
    if (!raw) {
      setError("Indiquez votre code d'accès.");
      setShake((n) => n + 1);
      return;
    }

    try {
      const res = await fetch("/api/referral/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: raw }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.reason || "Code invalide.");
        setShake((n) => n + 1);
        return;
      }
      setError("");
      consumeCode(raw);
      grantAccess();
      setUnlocked(true);
      setJustUnlocked(true);
    } catch {
      const fallback = checkCode(raw);
      if (fallback.ok) {
        setError("");
        consumeCode(raw);
        grantAccess();
        setUnlocked(true);
        setJustUnlocked(true);
      } else {
        setError(fallback.reason);
        setShake((n) => n + 1);
      }
    }
  };

  const focusInput = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <Flex as="section" direction="column" minH="100svh" position="relative" overflow="hidden" bg="bg">
      {/* Top Header Navigation */}
      <Flex
        as="header"
        maxW="1440px"
        w="full"
        mx="auto"
        px={{ base: 5, md: 12 }}
        py={6}
        align="center"
        justify="space-between"
        borderBottomWidth="1px"
        borderColor="border"
      >
        <Logo size={24} />
        <HStack gap={3}>
          <Box
            display="inline-flex"
            alignItems="center"
            gap={2}
            px={3.5}
            py={1}
            borderRadius="full"
            borderWidth="1px"
            borderColor={unlocked ? "rgba(229, 163, 16, 0.4)" : "border.emphasized"}
            bg="bg.subtle"
            fontSize="12px"
            color={unlocked ? "gold.300" : "fg.muted"}
            transition="all .3s"
          >
            {unlocked ? (
              <>
                <Unlock size={13} color="#E5A310" />
                <Text fontWeight="600">Accès Privilège Déverrouillé</Text>
              </>
            ) : (
              <>
                <Lock size={13} />
                <Text>Accès réservé sous parrainage</Text>
              </>
            )}
          </Box>
        </HStack>
      </Flex>

      {/* Main Hero Content (Inspired by the Reference Layout) */}
      <Grid
        flex={1}
        maxW="1440px"
        w="full"
        mx="auto"
        px={{ base: 5, md: 12 }}
        py={{ base: 10, lg: 14 }}
        templateColumns={{ base: "1fr", lg: "minmax(0, 1.15fr) minmax(0, 0.85fr)" }}
        gap={{ base: 10, lg: 14 }}
        alignItems="center"
      >
        {/* Left Column */}
        <Stack gap={{ base: 7, md: 8 }}>
         
          {/* Main Editorial Headline */}
          <Heading
            as="h1"
            fontFamily="heading"
            fontWeight="400"
            fontSize={{ base: "2.8rem", sm: "3.6rem", md: "4.8rem", lg: "5.4rem" }}
            lineHeight="1.02"
            letterSpacing="-0.03em"
            color="fg"
          >
            Les herbes,
            <br />
            élevées à leur plus pure{" "}
            <Text as="span" className="gold-gradient-text" display="inline-block" fontWeight="600">
              quintessence.
            </Text>
          </Heading>

          {/* Subtitle in Inter */}
          <Text
            maxW="520px"
            fontSize={{ base: "15px", md: "17px" }}
            lineHeight="1.7"
            color="fg.muted"
          >
            Une herboristerie confidentielle de plantes médicinales sauvages, cueillies à la main en petits lots. Séchées à l'ombre sans aucun additif, accessibles exclusivement sous recommandation d'un membre.
          </Text>

          {/* Code Input Form / Unlock Zone */}
          <Box maxW="580px">
            {!unlocked ? (
              <chakra.form
                onSubmit={handleUnlock}
                noValidate
                borderWidth="1px"
                borderColor="border.emphasized"
                bg="bg.subtle"
                p={{ base: 4, sm: 5 }}
                key={shake}
                animation={shake ? "nudge 0.35s ease" : undefined}
                transition="border-color .2s"
                _hover={{ borderColor: "rgba(229, 163, 16, 0.4)" }}
              >
                <chakra.label htmlFor="access-code" display="block" fontSize="xs" textTransform="uppercase" letterSpacing="0.1em" color="gold.400" mb={2.5} fontWeight="600">
                  Saisir votre code d'accès parrain
                </chakra.label>
                <Flex gap={2.5} direction={{ base: "column", sm: "row" }}>
                  <Input
                    id="access-code"
                    ref={inputRef}
                    value={value}
                    autoComplete="off"
                    spellCheck={false}
                    onChange={(e) => {
                      setValue(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="HERBA-2026"
                    h="52px"
                    flex={{ base: "none", sm: 1 }}
                    minW={0}
                    bg="bg"
                    color="fg"
                    fontSize="md"
                    fontFamily="num"
                    letterSpacing="0.14em"
                    textTransform="uppercase"
                    borderColor={error ? "red.400" : "border"}
                    _placeholder={{ color: "fg.subtle", letterSpacing: "0.14em" }}
                    _focusVisible={{ borderColor: "gold.500", boxShadow: "0 0 0 1px {colors.gold.500}", outline: "none" }}
                    aria-invalid={!!error}
                    aria-describedby="code-msg"
                  />
                  <Btn type="submit" h="52px" px={7} look="primary">
                    Déverrouiller
                    <ArrowRight size={16} style={{ marginLeft: "4px" }} />
                  </Btn>
                </Flex>
                <Box id="code-msg" minH="20px" mt={2.5}>
                  {error ? (
                    <Text role="alert" color="red.400" fontSize="xs" animation="slideIn .25s ease">
                      {error}
                    </Text>
                  ) : (
                    <Text color="fg.subtle" fontSize="xs">
                      Code d'invitation de démonstration : <Text as="span" color="gold.300" fontWeight="600">HERBA-2026</Text>
                    </Text>
                  )}
                </Box>
              </chakra.form>
            ) : (
              <Box
                borderWidth="1px"
                borderColor="rgba(229, 163, 16, 0.4)"
                bg="rgba(229, 163, 16, 0.05)"
                p={{ base: 5, sm: 6 }}
                animation="fade 0.6s ease both"
              >
                <Flex align="center" gap={3} mb={3}>
                  <CheckCircle2 size={20} color="#E5A310" />
                  <Text fontSize="15px" fontWeight="600" color="gold.300">
                    {justUnlocked ? "Code validé — La récolte est révélée !" : "Vous êtes membre du cercle Lifepack"}
                  </Text>
                </Flex>
                <Text fontSize="sm" color="fg.muted" mb={4} lineHeight="1.6">
                  Votre invitation vous donne un accès libre et prioritaire à l'ensemble de notre sélection de plantes médicinales rares.
                </Text>
                <Btn asChild h="48px" px={8} look="primary">
                  <NextLink href="/boutique">
                    Entrer dans la boutique
                    <ArrowRight size={16} style={{ marginLeft: "6px" }} />
                  </NextLink>
                </Btn>
              </Box>
            )}
          </Box>

          
        </Stack>

        {/* Right Column: Editorial Visual with Floating Product Card & Dynamic Blur */}
        <Box position="relative" w="full" maxW={{ base: "480px", lg: "500px" }} mx="auto">
          {/* Main Card Container */}
          <Box
            borderWidth="1px"
            borderColor={unlocked ? "rgba(229, 163, 16, 0.45)" : "border"}
            bg="bg.subtle"
            borderRadius="2xl"
            p={3}
            position="relative"
            transition="all 0.8s cubic-bezier(0.16, 1, 0.3, 1)"
            boxShadow={unlocked ? "0 20px 50px rgba(229, 163, 16, 0.12)" : "0 10px 30px rgba(0,0,0,0.5)"}
          >
            {/* The Image Container with Dynamic Blur */}
            <Box
              position="relative"
              aspectRatio={4 / 5}
              borderRadius="xl"
              overflow="hidden"
              bg="#0A0C0A"
            >
              {/* Background Photographic Image of Moringa Leaves */}
              <Box
                as="img"
                src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1200&q=80"
                alt="Récolte rare de Moringa oleifera"
                position="absolute"
                inset={0}
                w="full"
                h="full"
                objectFit="cover"
                filter={unlocked ? "blur(0px) brightness(1)" : "blur(18px) brightness(0.55)"}
                transform={unlocked ? "scale(1)" : "scale(1.08)"}
                transition="filter 1.2s cubic-bezier(0.16, 1, 0.3, 1), transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)"
              />

              {/* Gradient vignette */}
              <Box
                position="absolute"
                inset={0}
                bg="linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.1) 60%)"
                pointerEvents="none"
              />

              {/* Top Herb Classification Pill */}
              <Flex
                position="absolute"
                top={4}
                left={4}
                right={4}
                justify="space-between"
                align="center"
                zIndex={2}
              >
                <Box
                  bg="rgba(10, 12, 10, 0.75)"
                  backdropFilter="blur(8px)"
                  borderRadius="full"
                  borderWidth="1px"
                  borderColor={unlocked ? "rgba(229, 163, 16, 0.4)" : "rgba(255,255,255,0.1)"}
                  px={3}
                  py={1}
                  fontSize="11px"
                  fontWeight="600"
                  fontFamily="num"
                  color={unlocked ? "gold.300" : "fg.muted"}
                  letterSpacing="0.06em"
                >
                  01 / 08 · CUVÉE D'OMBRE
                </Box>
                <Box
                  bg="rgba(10, 12, 10, 0.75)"
                  backdropFilter="blur(8px)"
                  borderRadius="full"
                  borderWidth="1px"
                  borderColor="rgba(255,255,255,0.1)"
                  px={2.5}
                  py={1}
                  fontSize="11px"
                  color="fg.subtle"
                >
                  Feuilles
                </Box>
              </Flex>

              {/* Floating Product Card (Inspired directly by the reference image) */}
              <Box
                position="absolute"
                bottom={6}
                left={6}
                right={6}
                zIndex={3}
                bg="rgba(14, 16, 14, 0.92)"
                backdropFilter="blur(14px)"
                borderRadius="xl"
                borderWidth="1px"
                borderColor={unlocked ? "rgba(229, 163, 16, 0.45)" : "rgba(255,255,255,0.12)"}
                p={4}
                filter={unlocked ? "none" : "blur(4px)"}
                transition="all 1s cubic-bezier(0.16, 1, 0.3, 1)"
                boxShadow="0 14px 40px rgba(0,0,0,0.6)"
              >
                <Flex gap={3.5} align="center">
                  <Box
                    w="60px"
                    h="68px"
                    bg="#080908"
                    borderRadius="md"
                    borderWidth="1px"
                    borderColor="border"
                    overflow="hidden"
                    flexShrink={0}
                    position="relative"
                  >
                    <Box
                      as="img"
                      src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=400&q=80"
                      alt="Moringa"
                      w="full"
                      h="full"
                      objectFit="cover"
                      filter={unlocked ? "none" : "blur(6px)"}
                      transition="filter 1s ease"
                    />
                  </Box>

                  <Box minW={0} flex={1}>
                    <Text fontFamily="heading" fontSize="17px" fontWeight="600" color="fg" lineHeight="1.2">
                      Moringa Sauvage
                    </Text>
                    <Text fontSize="12px" color="fg.muted" fontStyle="italic" mt={0.5}>
                      Moringa oleifera · 100 g
                    </Text>
                    <Text fontSize="16px" fontWeight="700" className="gold-gradient-text" fontFamily="num" mt={1}>
                      $18
                    </Text>
                  </Box>
                </Flex>

                <Box mt={3} pt={2.5} borderTopWidth="1px" borderColor="border.subtle">
                  {unlocked ? (
                    <Btn asChild w="full" h="38px" fontSize="13px" look="primary">
                      <NextLink href="/boutique/moringa-feuilles">
                        Découvrir cette récolte
                        <ArrowRight size={14} style={{ marginLeft: "4px" }} />
                      </NextLink>
                    </Btn>
                  ) : (
                    <Box
                      as="button"
                      type="button"
                      onClick={focusInput}
                      w="full"
                      h="38px"
                      fontSize="12px"
                      fontWeight="600"
                      bg="rgba(255,255,255,0.08)"
                      color="fg.muted"
                      borderWidth="1px"
                      borderColor="border"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      gap={1.5}
                      _hover={{ borderColor: "gold.500", color: "gold.300" }}
                      transition="all .2s"
                    >
                      <Lock size={13} color="#E5A310" />
                      <span>Saisir le code pour révéler</span>
                    </Box>
                  )}
                </Box>
              </Box>

              {/* Locked Glass Overlay (Fades out when unlocked) */}
              {!unlocked && (
                <Flex
                  position="absolute"
                  inset={0}
                  direction="column"
                  align="center"
                  justify="center"
                  zIndex={4}
                  bg="rgba(9, 10, 9, 0.45)"
                  backdropFilter="blur(3px)"
                  p={6}
                  textAlign="center"
                  transition="opacity 0.8s ease"
                >
                  <Box
                    w="52px"
                    h="52px"
                    borderRadius="full"
                    bg="rgba(14, 16, 14, 0.9)"
                    borderWidth="1px"
                    borderColor="rgba(229, 163, 16, 0.5)"
                    display="grid"
                    placeItems="center"
                    boxShadow="0 0 24px rgba(229, 163, 16, 0.35)"
                    mb={3}
                  >
                    <Lock size={22} color="#E5A310" />
                  </Box>
                  <Text
                    fontFamily="heading"
                    fontSize="17px"
                    fontWeight="600"
                    color="gold.300"
                    letterSpacing="0.02em"
                    mb={1}
                  >
                    Cuvée Confidentielle
                  </Text>
                  <Text fontSize="12px" color="fg.muted" maxW="28ch" lineHeight="1.5">
                    Entrez votre code de parrainage à gauche pour lever le voile sur nos récoltes.
                  </Text>
                </Flex>
              )}
            </Box>

            {/* Bottom Card Footer */}
            <Flex borderTopWidth="1px" borderColor="border" px={4} py={3} justify="space-between" align="center" mt={1}>
              <Box>
                <Text fontSize="13px" fontWeight="600" color="fg">Moringa oleifera</Text>
                <Text fontSize="11px" color="fg.muted">Récolte manuelle de saison</Text>
              </Box>
              <HStack gap={1} fontSize="11px" color="gold.400">
                <Sparkles size={13} />
                <Text fontWeight="600">Herboristerie Privée</Text>
              </HStack>
            </Flex>
          </Box>
        </Box>
      </Grid>
    </Flex>
  );
}
