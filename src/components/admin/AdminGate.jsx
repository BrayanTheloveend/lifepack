"use client";
import { createContext, useContext, useEffect, useState, useTransition } from "react";
import { Box, Flex, Heading, Text, HStack, Button, Input } from "@chakra-ui/react";
import { Lock, Mail, KeyRound } from "lucide-react";
import { useStore } from "@/store/StoreProvider";

const AdminAuthCtx = createContext({
  isAdmin: false,
  logoutAdmin: () => {},
});

export function useAdminAuth() {
  return useContext(AdminAuthCtx);
}

export function AdminGate({ children }) {
  const { fetchAdminData, clearAdminData } = useStore();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  // Check admin session on load
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/admin");
        const json = await res.json();
        if (json.authenticated) {
          setIsAdmin(true);
          fetchAdminData();
        }
      } catch (err) {
        console.warn("Admin session check failed:", err);
      } finally {
        setChecking(false);
      }
    }
    checkAuth();
  }, [fetchAdminData]);

  const handleLogin = (e) => {
    e?.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please provide your admin email and password.");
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
          fetchAdminData();
        } else {
          setError(data.message || "Invalid credentials.");
        }
      } catch (err) {
        setError("Network error. Please check your connection.");
      }
    });
  };

  const logoutAdmin = async () => {
    try {
      await fetch("/api/auth/admin", { method: "DELETE" });
    } catch (e) {}
    setIsAdmin(false);
    clearAdminData();
  };

  // Checking session
  if (checking) {
    return (
      <Box
        minH="100vh"
        bg="bg"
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
          <Box position="relative" w="108px" h="108px" mx="auto" mb={6}>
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
            <Box
              position="absolute"
              inset="5px"
              borderRadius="full"
              border="1.5px dashed rgba(229, 163, 16, 0.3)"
              style={{ animation: "adminLoaderSpin 7s linear infinite reverse" }}
            />
            <Flex
              position="absolute"
              inset="11px"
              borderRadius="full"
              bg="bg.panel"
              border="1px solid rgba(229, 163, 16, 0.4)"
              align="center"
              justify="center"
              overflow="hidden"
              boxShadow="inset 0 0 18px rgba(0,0,0,0.85), 0 4px 16px rgba(0,0,0,0.6)"
            >
              <Box
                as="img"
                src="/assets/logo.png"
                alt="Lifepack Logo"
                w="52px"
                h="52px"
                objectFit="contain"
              />
            </Flex>
          </Box>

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
            L I F E P A C K
          </Heading>

          <Flex align="center" justify="center" gap={2}>
            <Box w="6px" h="6px" borderRadius="full" bg="gold.400" boxShadow="0 0 8px #E5A310" />
            <Text fontSize="13px" color="fg.muted" letterSpacing="0.06em">
              Authenticating administrator...
            </Text>
          </Flex>
        </Box>
      </Box>
    );
  }

  // Admin login screen
  if (!isAdmin) {
    return (
      <Box
        minH="100vh"
        bg="bg"
        position="relative"
        overflow="hidden"
        display="flex"
        alignItems="center"
        justifyContent="center"
        px={5}
        py={12}
      >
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
                Dispensary Management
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
              Admin Access
            </Heading>
            <Text color="fg.muted" mt={2} fontSize="sm">
              Authorized personnel only. Please sign in to manage the dispensary.
            </Text>
          </Box>

          <Box
            borderWidth="1px"
            borderColor="rgba(229, 163, 16, 0.28)"
            bg="bg.panel"
            backdropFilter="blur(20px)"
            borderRadius="2xl"
            p={{ base: 6, sm: 8 }}
            boxShadow="0 20px 60px rgba(0, 0, 0, 0.6), 0 0 35px rgba(229, 163, 16, 0.06)"
          >
            <form onSubmit={handleLogin}>
              <Box mb={4}>
                <Text fontSize="13px" fontWeight="600" color="fg" mb={1.5}>
                  Admin Email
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
                    placeholder="admin@lifepack.com"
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
                  Password / Security Key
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
                color="#181C18"
                boxShadow="0 4px 18px rgba(229, 163, 16, 0.35)"
                _hover={{
                  bg: "linear-gradient(135deg, #FFF6D1 0%, #FADB73 35%, #F0AE1A 70%, #C48708 100%)",
                  boxShadow: "0 6px 24px rgba(229, 163, 16, 0.5)",
                }}
                loading={isPending}
              >
                Unlock Dashboard
              </Button>
            </form>
          </Box>
        </Box>
      </Box>
    );
  }

  return <AdminAuthCtx.Provider value={{ isAdmin, logoutAdmin }}>{children}</AdminAuthCtx.Provider>;
}
