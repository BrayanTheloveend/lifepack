"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Flex, Heading, Text, HStack } from "@chakra-ui/react";
import { ShieldCheck, Check, X, Sparkles, AlertCircle } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ACCESS_COOKIE, AGE_COOKIE, grantAccess } from "@/lib/access";

export default function AgeGatePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [underage, setUnderage] = useState(false);

  useEffect(() => {
    // Si l'utilisateur a déjà confirmé son âge (cookie présent), redirection directe
    const cookies = document.cookie.split("; ").map((c) => c.split("=")[0]);
    if (cookies.includes(ACCESS_COOKIE) || cookies.includes(AGE_COOKIE)) {
      router.replace("/boutique");
    }
  }, [router]);

  const handleConfirmAge = async () => {
    setLoading(true);
    try {
      // Émission du cookie sécurisé côté serveur
      await fetch("/api/age-verify", { method: "POST" });
    } catch (e) {
      console.warn("Notice age-verify api:", e);
    }
    // Cookie côté client et redirection
    grantAccess();
    setTimeout(() => {
      router.push("/boutique");
    }, 200);
  };

  const handleRefuseAge = () => {
    setUnderage(true);
  };

  return (
    <Flex
      minH="100vh"
      w="full"
      align="center"
      justify="center"
      p={{ base: 4, sm: 6 }}
      position="relative"
      bg="bg"
      overflow="hidden"
    >
      {/* Ambiance dorée en arrière-plan */}
      <Box
        position="absolute"
        top="-20%"
        left="50%"
        transform="translateX(-50%)"
        w="650px"
        h="450px"
        bg="radial-gradient(ellipse at center, rgba(184, 122, 4, 0.08) 0%, rgba(184, 122, 4, 0.02) 50%, transparent 70%)"
        filter="blur(80px)"
        pointerEvents="none"
      />
      <Box
        position="absolute"
        bottom="-15%"
        right="10%"
        w="500px"
        h="400px"
        bg="radial-gradient(ellipse at center, rgba(46, 89, 58, 0.07) 0%, transparent 65%)"
        filter="blur(90px)"
        pointerEvents="none"
      />

      {/* Carte Centrale de Vérification d'Âge */}
      <Box
        maxW="480px"
        w="full"
        bg="bg.panel"
        backdropFilter="blur(20px)"
        borderWidth="1px"
        borderColor="border.emphasized"
        borderRadius="2xl"
        p={{ base: 6, sm: 9 }}
        boxShadow="0 20px 50px rgba(0, 0, 0, 0.08), 0 0 25px rgba(184, 122, 4, 0.08)"
        position="relative"
        zIndex={1}
        textAlign="center"
      >
        {/* En-tête : Badge 21+ et Logo */}
        <Flex direction="column" align="center" mb={6}>
          <Box
            w="64px"
            h="64px"
            borderRadius="full"
            bg="bg.subtle"
            borderWidth="2px"
            borderColor="gold.500"
            display="grid"
            placeItems="center"
            boxShadow="0 4px 20px rgba(184, 122, 4, 0.2)"
            mb={4}
          >
            <Text
              fontFamily="heading"
              fontWeight="800"
              fontSize="24px"
              letterSpacing="-0.03em"
              color="gold.500"
            >
              21+
            </Text>
          </Box>

          <Logo size={28} />

          <HStack gap={1.5} mt={3}>
            <Box w="5px" h="5px" borderRadius="full" bg="gold.500" />
            <Text fontSize="11px" textTransform="uppercase" letterSpacing="0.12em" color="gold.500" fontWeight="700">
              Vérification d'Âge Légal
            </Text>
          </HStack>
        </Flex>

        {!underage ? (
          <>
            {/* Titre & Message explicite */}
            <Heading
              as="h1"
              fontFamily="heading"
              fontWeight="700"
              fontSize={{ base: "20px", sm: "23px" }}
              lineHeight="1.3"
              color="fg"
              mb={3}
            >
              Avez-vous 21 ans ou plus ?
            </Heading>

            <Text fontSize="14px" color="fg.muted" lineHeight="1.6" mb={6}>
              Bienvenue sur <strong>Lifepack</strong>. L'accès à nos produits est strictement réservé aux personnes majeures ayant au moins <strong>21 ans révolus</strong>.
            </Text>

            <Box
              p={3.5}
              mb={6}
              bg="bg.subtle"
              borderWidth="1px"
              borderColor="border"
              borderRadius="md"
              textAlign="left"
            >
              <HStack align="start" gap={2.5}>
                <ShieldCheck size={18} color="#9E6700" style={{ flexShrink: 0, marginTop: "2px" }} />
                <Text fontSize="12px" color="fg.muted" lineHeight="1.5">
                  En cliquant sur <em>« Je confirme avoir 21 ans ou plus »</em>, vous certifiez sur l'honneur respecter la condition d'âge requise pour naviguer et commander sur cette boutique.
                </Text>
              </HStack>
            </Box>

            {/* Boutons de Choix */}
            <Flex direction="column" gap={3}>
              <Box
                as="button"
                type="button"
                onClick={handleConfirmAge}
                disabled={loading}
                w="full"
                h="50px"
                borderRadius="full"
                background="linear-gradient(135deg, #FDE69E 0%, #F7CE55 25%, #E5A310 65%, #C48408 100%)"
                color="#0D110D"
                borderWidth="1px"
                borderColor="rgba(255, 255, 255, 0.6)"
                fontSize="14.5px"
                fontWeight="800"
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                gap={2}
                boxShadow="0 4px 18px rgba(184, 122, 4, 0.25)"
                transition="all 0.2s ease"
                _hover={{
                  boxShadow: "0 6px 24px rgba(184, 122, 4, 0.38)",
                  transform: "translateY(-1px)",
                }}
                _disabled={{ opacity: 0.6, cursor: "not-allowed" }}
              >
                <Check size={18} strokeWidth={2.5} />
                <span>{loading ? "Chargement..." : "Je confirme avoir 21 ans ou plus"}</span>
              </Box>

              <Box
                as="button"
                type="button"
                onClick={handleRefuseAge}
                disabled={loading}
                w="full"
                h="44px"
                borderRadius="full"
                bg="bg.panel"
                color="fg"
                borderWidth="1px"
                borderColor="border.emphasized"
                fontSize="13.5px"
                fontWeight="600"
                boxShadow="0 1px 4px rgba(0,0,0,0.03)"
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                gap={2}
                transition="all 0.2s ease"
                _hover={{
                  bg: "bg.subtle",
                  color: "fg",
                  borderColor: "border",
                }}
              >
                <X size={16} />
                <span>J'ai moins de 21 ans</span>
              </Box>
            </Flex>
          </>
        ) : (
          /* Écran en cas de refus d'âge */
          <Box py={2}>
            <Box
              w="50px"
              h="50px"
              borderRadius="full"
              bg="rgba(220, 38, 38, 0.08)"
              borderWidth="1px"
              borderColor="red.300"
              display="grid"
              placeItems="center"
              mx="auto"
              mb={4}
            >
              <AlertCircle size={26} color="#DC2626" />
            </Box>
            <Heading as="h2" fontFamily="heading" fontSize="20px" fontWeight="700" color="fg" mb={3}>
              Accès réservé aux 21 ans et plus
            </Heading>
            <Text fontSize="14px" color="fg.muted" lineHeight="1.6" mb={6}>
              Conformément à notre charte éthique et aux réglementations légales, l'accès à notre boutique et la consultation de nos récoltes sont strictement réservés aux personnes âgées de 21 ans et plus.
            </Text>
            <Box
              as="button"
              type="button"
              onClick={() => setUnderage(false)}
              w="full"
              h="44px"
              borderRadius="full"
              bg="bg.subtle"
              color="fg"
              borderWidth="1px"
              borderColor="border.emphasized"
              fontSize="13px"
              fontWeight="600"
              _hover={{ bg: "bg.muted" }}
            >
              Retour à la vérification
            </Box>
          </Box>
        )}

        <Text mt={6} fontSize="11px" color="fg.subtle">
          Lifepack © 2026 
        </Text>
      </Box>
    </Flex>
  );
}
