"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import { Box, Flex, Heading, Input, Text, HStack } from "@chakra-ui/react";
import { Lock, Unlock, ArrowRight, ShieldCheck, Sparkles, Settings, Fingerprint } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ACCESS_COOKIE, grantAccess } from "@/lib/access";
import { useStore } from "@/store/StoreProvider";

export default function GateLoginPage() {
  const router = useRouter();
  const { checkCode, consumeCode, codes } = useStore();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    // Si l'utilisateur possède déjà le cookie d'accès, on le redirige vers la boutique
    const hasCookie = document.cookie.split("; ").some((c) => c === `${ACCESS_COOKIE}=1`);
    if (hasCookie) {
      router.replace("/boutique");
    } else {
      inputRef.current?.focus();
    }
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const raw = value.trim().toUpperCase();
    if (!raw) {
      setError("Veuillez saisir votre code de parrainage.");
      setShake((n) => n + 1);
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1. Validation backend & émission du cookie sécurisé httpOnly
      const res = await fetch("/api/referral/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: raw }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.reason || "Code invalide.");
        setShake((n) => n + 1);
        setLoading(false);
        return;
      }

      // Code valide en base, cookie httpOnly posé par le serveur
      consumeCode(raw);
      grantAccess();
      setSuccess(true);

      setTimeout(() => {
        router.push("/boutique");
      }, 600);
    } catch {
      // Fallback local en cas d'indisponibilité réseau
      const localCheck = checkCode(raw);
      if (localCheck.ok) {
        consumeCode(raw);
        grantAccess();
        setSuccess(true);
        setTimeout(() => {
          router.push("/boutique");
        }, 600);
      } else {
        setError(localCheck.reason || "Erreur de connexion.");
        setShake((n) => n + 1);
        setLoading(false);
      }
    }
  };

  const handleDemoFill = (demoCode) => {
    setValue(demoCode);
    setError("");
    inputRef.current?.focus();
  };

  // Trouver un code actif de démo pour assister l'utilisateur
  const activeCode = codes.find((c) => c.status === "Actif" && c.uses < c.limit)?.code || "HERBA-2026";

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
      {/* Lumières d'ambiance en arrière-plan */}
      <Box
        position="absolute"
        top="-20%"
        left="50%"
        transform="translateX(-50%)"
        w="600px"
        h="450px"
        bg="radial-gradient(ellipse at center, rgba(229, 163, 16, 0.12) 0%, rgba(229, 163, 16, 0.02) 50%, transparent 70%)"
        filter="blur(80px)"
        pointerEvents="none"
      />
      <Box
        position="absolute"
        bottom="-15%"
        right="10%"
        w="500px"
        h="400px"
        bg="radial-gradient(ellipse at center, rgba(34, 85, 46, 0.1) 0%, transparent 65%)"
        filter="blur(90px)"
        pointerEvents="none"
      />

      {/* Carte Centrale de Connexion par Parrainage */}
      <Box
        maxW="460px"
        w="full"
        bg="rgba(13, 16, 13, 0.85)"
        backdropFilter="blur(20px)"
        borderWidth="1px"
        borderColor="rgba(229, 163, 16, 0.35)"
        borderRadius="2xl"
        p={{ base: 6, sm: 8 }}
        boxShadow="0 24px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(229, 163, 16, 0.08)"
        position="relative"
        zIndex={1}
      >
        {/* En-tête : Icône de cadenas doré et Logo */}
        <Flex direction="column" align="center" textAlign="center" mb={7}>
          <Box
            w="54px"
            h="54px"
            borderRadius="full"
            bg="rgba(229, 163, 16, 0.1)"
            borderWidth="1px"
            borderColor="rgba(229, 163, 16, 0.45)"
            display="grid"
            placeItems="center"
            boxShadow="0 0 20px rgba(229, 163, 16, 0.25)"
            mb={4}
          >
            {success ? (
              <Fingerprint size={22} color="#37a712ff" />
            ) : (
              <Fingerprint size={22} color="#E5A310" />
            )}
          </Box>

          <Logo size={28} />

          <HStack gap={1.5} mt={3}>
            <Box w="5px" h="5px" borderRadius="full" className="gold-gradient-bg" boxShadow="0 0 6px #E5A310" />
            <Text fontSize="11px" textTransform="uppercase" letterSpacing="0.12em" color="gold.400" fontWeight="700">
              Cercle Privé · Accès Confidentiel
            </Text>
          </HStack>

          <Text fontSize="13.5px" color="fg.muted" mt={2.5} lineHeight="1.55" maxW="36ch">
            Boutique d'herboristerie rare. Veuillez saisir votre code de parrainage pour déverrouiller l'accès.
          </Text>
        </Flex>

        {/* Formulaire de saisie du code */}
        <Box
          as="form"
          onSubmit={handleSubmit}
          noValidate
          key={shake}
          animation={shake ? "nudge 0.35s ease" : undefined}
        >
          <Box mb={4}>
            <Text
              as="label"
              htmlFor="referral-code"
              display="block"
              fontSize="xs"
              textTransform="uppercase"
              letterSpacing="0.08em"
              color="fg.muted"
              fontWeight="600"
              mb={2}
            >
              Code d'accès membre
            </Text>
            <Input
              id="referral-code"
              ref={inputRef}
              value={value}
              onChange={(e) => {
                setValue(e.target.value.toUpperCase());
                if (error) setError("");
              }}
              placeholder="LIFE-PACK"
              autoComplete="off"
              spellCheck={false}
              h="52px"
              w="full"
              bg="#070907"
              color="fg"
              fontSize="17px"
              fontFamily="num"
              fontWeight="700"
              letterSpacing="0.18em"
              textAlign="center"
              textTransform="uppercase"
              borderRadius="md"
              borderWidth="1px"
              borderColor={error ? "red.400" : success ? "green.500" : "border.emphasized"}
              _placeholder={{ color: "fg.subtle", letterSpacing: "0.14em", fontWeight: "500" }}
              _focusVisible={{
                borderColor: "gold.400",
                boxShadow: "0 0 0 1px {colors.gold.400}, 0 0 16px rgba(229, 163, 16, 0.25)",
                outline: "none",
              }}
              aria-invalid={!!error}
            />
          </Box>

          {/* Message d'erreur ou succès */}
          <Box minH="22px" mb={3} textAlign="center">
            {error ? (
              <Text role="alert" color="red.400" fontSize="12.5px" animation="slideIn .25s ease" fontWeight="500">
                {error}
              </Text>
            ) : success ? (
              <HStack justify="center" gap={1.5} color="#86CFA2" fontSize="12.5px" fontWeight="600">
                <ShieldCheck size={15} />
                <Text>Code vérifié — Accès déverrouillé !</Text>
              </HStack>
            ) : null}
          </Box>

          {/* Bouton de validation pleine largeur */}
          <Box
            as="button"
            type="submit"
            disabled={loading || success}
            w="full"
            h="48px"
            borderRadius="md"
            background="linear-gradient(135deg, #FDE69E 0%, #F7CE55 20%, #E5A310 70%, #C48408 100%)"
            color="#050605"
            borderWidth="1px"
            borderColor="rgba(255, 246, 222, 0.45)"
            fontSize="14px"
            fontWeight="700"
            letterSpacing="0.04em"
            display="inline-flex"
            alignItems="center"
            justifyContent="center"
            gap={2}
            boxShadow="0 4px 18px rgba(229, 163, 16, 0.3)"
            transition="all 0.2s ease"
            _hover={{
              background: "linear-gradient(135deg, #FFF6DE 0%, #FDE69E 25%, #F7CE55 60%, #E5A310 100%)",
              boxShadow: "0 6px 24px rgba(229, 163, 16, 0.45)",
              transform: "translateY(-1px)",
            }}
            _disabled={{ opacity: 0.6, cursor: "not-allowed" }}
          >
            <span>{loading ? "Vérification..." : success ? "Redirection..." : "Entrer dans la boutique"}</span>
            <ArrowRight size={16} />
          </Box>
        </Box>

        {/* Suggestions et accès Démo */}
        {/* <Box mt={6} pt={4} borderTopWidth="1px" borderColor="border.subtle" textAlign="center">
          <Text fontSize="12px" color="fg.subtle" mb={2}>
            Code de démonstration disponible :
          </Text>
          <Box
            as="button"
            type="button"
            onClick={() => handleDemoFill(activeCode)}
            fontSize="12px"
            fontFamily="num"
            fontWeight="700"
            color="gold.300"
            bg="rgba(229, 163, 16, 0.08)"
            borderWidth="1px"
            borderColor="rgba(229, 163, 16, 0.3)"
            px={3}
            py={1}
            borderRadius="full"
            _hover={{ bg: "rgba(229, 163, 16, 0.16)", borderColor: "gold.400" }}
            transition="all 0.2s"
          >
            {activeCode} (cliquer pour remplir)
          </Box>
        </Box> */}

        {/* Raccourci vers la gestion admin des codes
        <Flex justify="center" align="center" gap={1.5} mt={5} pt={3}>
          <Settings size={13} color="#767B73" />
          <NextLink
            href="/admin/parrainage"
            style={{
              fontSize: "12px",
              color: "#ABA69A",
              textDecoration: "none",
              transition: "color 0.2s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.color = "#F7CE55")}
            onMouseOut={(e) => (e.currentTarget.style.color = "#ABA69A")}
          >
            Gérer les codes d'accès dans le dashboard admin
          </NextLink>
        </Flex> */}
      </Box>
    </Flex>
  );
}
