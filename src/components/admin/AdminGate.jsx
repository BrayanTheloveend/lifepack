"use client";
import { createContext, useContext, useEffect, useState, useTransition } from "react";
import { Box, Flex, Heading, Text, HStack, Button, Input } from "@chakra-ui/react";
import { ShieldAlert, Lock, Mail, KeyRound, Sparkles } from "lucide-react";

const AdminAuthCtx = createContext({
  isAdmin: false,
  logoutAdmin: () => {},
});

export function useAdminAuth() {
  return useContext(AdminAuthCtx);
}

export function AdminGate({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  // Vérifier la session admin au chargement
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/admin");
        const json = await res.json();
        if (json.authenticated) {
          setIsAdmin(true);
        }
      } catch (err) {
        console.warn("Échec vérification session admin:", err);
      } finally {
        setChecking(false);
      }
    }
    checkAuth();
  }, []);

  const handleLogin = (e) => {
    e?.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Veuillez renseigner votre e-mail et votre mot de passe administrateur.");
      return;
    }
    setError("");

    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setIsAdmin(true);
        } else {
          setError(data.message || "Identifiants invalides.");
        }
      } catch (err) {
        setError("Erreur de connexion. Vérifiez votre réseau.");
      }
    });
  };

  const logoutAdmin = async () => {
    try {
      await fetch("/api/auth/admin", { method: "DELETE" });
    } catch (e) {}
    setIsAdmin(false);
  };

  // Pendant la vérification du cookie
  if (checking) {
    return (
      <Box
        minH="100vh"
        bg="#050605"
        display="flex"
        alignItems="center"
        justifyContent="center"
        position="relative"
        overflow="hidden"
      >
        <style>{`
          @keyframes adminLoaderSpin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes adminPulseGlow {
            0%, 100% { opacity: 0.5; transform: scale(0.96); }
            50% { opacity: 0.9; transform: scale(1.04); }
          }
        `}</style>

        {/* Halo d'ambiance dorée d'arrière-plan */}
        <Box
          position="absolute"
          w="440px"
          h="440px"
          borderRadius="full"
          bg="radial-gradient(circle, rgba(229, 163, 16, 0.12) 0%, transparent 70%)"
          filter="blur(70px)"
          pointerEvents="none"
          style={{ animation: "adminPulseGlow 3s ease-in-out infinite" }}
        />

        <Box textAlign="center" position="relative" zIndex={2} px={4}>
          {/* Logo avec spinner de chargement doré en orbite */}
          <Box position="relative" w="108px" h="108px" mx="auto" mb={6}>
            {/* Anneau de chargement animé ultra-fluide */}
            <Box
              position="absolute"
              inset={0}
              borderRadius="full"
              border="2.5px solid transparent"
              borderTopColor="#F7CE55"
              borderRightColor="#E5A310"
              boxShadow="0 0 25px rgba(229, 163, 16, 0.35)"
              style={{ animation: "adminLoaderSpin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite" }}
            />

            {/* Anneau intérieur discret en rotation inversée */}
            <Box
              position="absolute"
              inset="5px"
              borderRadius="full"
              border="1.5px dashed rgba(229, 163, 16, 0.3)"
              style={{ animation: "adminLoaderSpin 7s linear infinite reverse" }}
            />

            {/* Médaillon central contenant le Logo */}
            <Flex
              position="absolute"
              inset="11px"
              borderRadius="full"
              bg="#0a0e0a"
              border="1px solid rgba(229, 163, 16, 0.4)"
              align="center"
              justify="center"
              overflow="hidden"
              boxShadow="inset 0 0 18px rgba(0,0,0,0.85), 0 4px 16px rgba(0,0,0,0.6)"
            >
              <Box
                as="img"
                src="/assets/logo.png"
                alt="Logo Lifepack"
                w="52px"
                h="52px"
                objectFit="contain"
              />
            </Flex>
          </Box>

          {/* Titre & Statut */}
          <Heading
            as="h2"
            fontFamily="heading"
            fontSize="19px"
            fontWeight="500"
            letterSpacing="0.14em"
            textTransform="uppercase"
            color="fg"
            mb={2.5}
          >
            H E R B A R I A
          </Heading>

          <Flex align="center" justify="center" gap={2}>
            <Box
              w="6px"
              h="6px"
              borderRadius="full"
              bg="gold.400"
              boxShadow="0 0 8px #E5A310"
            />
            <Text fontSize="13px" color="fg.muted" letterSpacing="0.06em">
              Vérification des accès administrateur...
            </Text>
          </Flex>
        </Box>
      </Box>
    );
  }

  // Si non authentifié en tant qu'admin : afficher le portail de connexion exclusif Admin
  if (!isAdmin) {
    return (
      <Box
        minH="100vh"
        bg="#050605"
        position="relative"
        overflow="hidden"
        display="flex"
        alignItems="center"
        justifyContent="center"
        px={5}
        py={12}
      >
        {/* Lumières d'ambiance dorées & émeraude */}
        <Box
          position="absolute"
          top="-20%"
          left="50%"
          transform="translateX(-50%)"
          w="600px"
          h="600px"
          borderRadius="full"
          bg="radial-gradient(circle, rgba(229, 163, 16, 0.08) 0%, transparent 70%)"
          filter="blur(70px)"
          pointerEvents="none"
        />
        <Box
          position="absolute"
          bottom="-20%"
          right="10%"
          w="450px"
          h="450px"
          borderRadius="full"
          bg="radial-gradient(circle, rgba(46, 125, 75, 0.09) 0%, transparent 70%)"
          filter="blur(80px)"
          pointerEvents="none"
        />

        <Box maxW="460px" w="full" position="relative" zIndex={2}>
          {/* Header */}
          <Box textAlign="center" mb={8}>
            <Flex
              w="60px"
              h="60px"
              borderRadius="full"
              bg="rgba(229, 163, 16, 0.12)"
              borderWidth="1px"
              borderColor="rgba(229, 163, 16, 0.4)"
              mx="auto"
              mb={4}
              align="center"
              justify="center"
              boxShadow="0 0 24px rgba(229, 163, 16, 0.2)"
            >
              <KeyRound size={28} color="#F7CE55" />
            </Flex>
            <HStack justify="center" gap={2} mb={2}>
              <Box w="6px" h="6px" borderRadius="full" bg="gold.500" boxShadow="0 0 8px #E5A310" />
              <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.14em" color="gold.400" fontWeight="600">
                Direction Générale
              </Text>
            </HStack>
            <Heading
              as="h1"
              fontFamily="heading"
              fontWeight="400"
              fontSize={{ base: "28px", md: "36px" }}
              color="fg"
              lineHeight="1.15"
            >
              Accès Administration
            </Heading>
            <Text color="fg.muted" mt={2} fontSize="sm">
              Seuls les administrateurs habilités peuvent accéder au pilotage de la boutique.
            </Text>
          </Box>

          {/* Formulaire Admin */}
          <Box
            borderWidth="1px"
            borderColor="rgba(229, 163, 16, 0.28)"
            bg="rgba(12, 16, 12, 0.9)"
            backdropFilter="blur(20px)"
            borderRadius="2xl"
            p={{ base: 6, sm: 8 }}
            boxShadow="0 20px 60px rgba(0, 0, 0, 0.6), 0 0 35px rgba(229, 163, 16, 0.06)"
          >
            <form onSubmit={handleLogin}>
              <Box mb={4}>
                <Text fontSize="13px" fontWeight="600" color="fg" mb={1.5}>
                  E-mail administrateur
                </Text>
                <Box position="relative">
                  <Box
                    position="absolute"
                    left={3.5}
                    top="50%"
                    transform="translateY(-50%)"
                    color="gold.400"
                    pointerEvents="none"
                    zIndex={1}
                  >
                    <Mail size={16} />
                  </Box>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    placeholder="admin@Lifepack.com"
                    h="46px"
                    pl={10}
                    bg="bg.panel"
                    borderColor="border"
                    borderRadius="lg"
                    _focusVisible={{
                      borderColor: "gold.500",
                      boxShadow: "0 0 0 1px {colors.gold.500}",
                      outline: "none",
                    }}
                  />
                </Box>
              </Box>

              <Box mb={5}>
                <Text fontSize="13px" fontWeight="600" color="fg" mb={1.5}>
                  Mot de passe / Clé secrète
                </Text>
                <Box position="relative">
                  <Box
                    position="absolute"
                    left={3.5}
                    top="50%"
                    transform="translateY(-50%)"
                    color="gold.400"
                    pointerEvents="none"
                    zIndex={1}
                  >
                    <Lock size={16} />
                  </Box>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="••••••••"
                    h="46px"
                    pl={10}
                    bg="bg.panel"
                    borderColor="border"
                    borderRadius="lg"
                    _focusVisible={{
                      borderColor: "gold.500",
                      boxShadow: "0 0 0 1px {colors.gold.500}",
                      outline: "none",
                    }}
                  />
                </Box>
                {error && (
                  <Text color="#E88A82" fontSize="13px" mt={2}>
                    {error}
                  </Text>
                )}
              </Box>

              <Button
                type="submit"
                w="full"
                h="46px"
                borderRadius="lg"
                fontWeight="600"
                fontSize="13px"
                letterSpacing="0.05em"
                textTransform="uppercase"
                bg="linear-gradient(135deg, #FFF0B3 0%, #F7CE55 35%, #E5A310 70%, #B87D05 100%)"
                color="#050605"
                boxShadow="0 4px 18px rgba(229, 163, 16, 0.35)"
                _hover={{
                  bg: "linear-gradient(135deg, #FFF6D1 0%, #FADB73 35%, #F0AE1A 70%, #C48708 100%)",
                  boxShadow: "0 6px 24px rgba(229, 163, 16, 0.5)",
                }}
                loading={isPending}
              >
                Déverrouiller le Dashboard
              </Button>
            </form>

            {/* <Box mt={6} pt={5} borderTopWidth="1px" borderColor="border.subtle" textAlign="center">
              <Text fontSize="12px" color="fg.subtle">
                Identifiants administrateur :
              </Text>
              <Text fontSize="12px" color="gold.400" fontFamily="num" mt={0.5}>
                admin@Lifepack.com &nbsp;•&nbsp; admin2026
              </Text>
              <Button
                variant="plain"
                size="xs"
                fontSize="11px"
                color="fg.muted"
                _hover={{ color: "gold.300" }}
                mt={2}
                onClick={() => {
                  setEmail("admin@Lifepack.com");
                  setPassword("admin2026");
                  setError("");
                }}
              >
                Remplir automatiquement
              </Button>
            </Box> */}
          </Box>
        </Box>
      </Box>
    );
  }

  return <AdminAuthCtx.Provider value={{ isAdmin, logoutAdmin }}>{children}</AdminAuthCtx.Provider>;
}
