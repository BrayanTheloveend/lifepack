"use client";
import { useState, useTransition } from "react";
import { Box, Flex, Grid, Heading, Text, HStack, Button, Input } from "@chakra-ui/react";
import { Mail, Key } from "lucide-react";
import { Btn } from "@/components/ui/Btn";
import { TextField } from "@/components/ui/Fields";
import { TabBar } from "@/components/ui/TabBar";
import { StatusTag } from "@/components/ui/Tag";
import { dateLong, price } from "@/lib/format";
import { useStore } from "@/store/StoreProvider";

export default function AccountPage() {
  const { clientUser, loginClient, logoutClient, orders, products, users, codes, updateUser } = useStore();
  const [tab, setTab] = useState("orders");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isPending, startTransition] = useTransition();

  const [profileForm, setProfileForm] = useState(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const currentForm = profileForm || {
    name: clientUser?.name || "",
    email: clientUser?.email || "",
    phone: clientUser?.phone || "",
    city: clientUser?.city || "",
  };

  const setFormKey = (k) => (e) => {
    setSaved(false);
    setProfileForm({ ...currentForm, [k]: e.target.value });
  };

  const handleLoginSubmit = (e) => {
    e?.preventDefault();
    const val = identifier.trim();
    if (!val) {
      setLoginError("Please enter your email address or member code.");
      return;
    }
    setLoginError("");

    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/client", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: val, password: password.trim() }),
        });
        const data = await res.json();
        if (res.ok && data.success && data.user) {
          loginClient(data.user);
          setProfileForm({
            name: data.user.name,
            email: data.user.email,
            phone: data.user.phone || "",
            city: data.user.city || "",
          });
        } else {
          setLoginError(data.message || "Account not found. Please verify your credentials.");
        }
      } catch (err) {
        console.error("Client sign in error:", err);
        setLoginError("Sign-in temporarily unavailable. Please try again.");
      }
    });
  };

  // --- CLIENT LOGIN SCREEN ---
  if (!clientUser) {
    return (
      <Box maxW="680px" mx="auto" px={{ base: 5, md: 8 }} py={{ base: 14, md: 24 }}>
        <Box textAlign="center" mb={8}>
          <HStack justify="center" gap={2} mb={2}>
            <Box w="6px" h="6px" borderRadius="full" bg="gold.500" boxShadow="0 0 8px #E5A310" />
            <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.12em" color="gold.500" fontWeight="700">
              Member Portal
            </Text>
          </HStack>
          <Heading
            as="h1"
            fontFamily="heading"
            fontWeight="400"
            fontSize={{ base: "32px", md: "48px" }}
            lineHeight="1.1"
            color="fg"
          >
            Sign in to Your Account
          </Heading>
          <Text color="fg.muted" mt={3} fontSize="md" maxW="46ch" mx="auto">
            Access your orders, tracking information, and exclusive dispensary member rewards.
          </Text>
        </Box>

        <Box
          borderWidth="1px"
          borderColor="rgba(229, 163, 16, 0.25)"
          bg="bg.panel"
          backdropFilter="blur(16px)"
          borderRadius="2xl"
          p={{ base: 6, sm: 8 }}
          boxShadow="0 18px 50px rgba(0, 0, 0, 0.08), 0 0 35px rgba(229, 163, 16, 0.05)"
        >
          <form onSubmit={handleLoginSubmit}>
            <Box mb={5}>
              <Text fontSize="sm" fontWeight="600" color="fg" mb={2}>
                Email Address or Member Code
              </Text>
              <Box position="relative">
                <Box
                  position="absolute"
                  left={3.5}
                  top="50%"
                  transform="translateY(-50%)"
                  color="gold.500"
                  pointerEvents="none"
                  zIndex={1}
                >
                  <Mail size={16} />
                </Box>
                <Input
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setLoginError("");
                  }}
                  placeholder="alex@example.com"
                  h="48px"
                  pl={10}
                  bg="bg.panel"
                  borderColor={loginError ? "red.500" : "border"}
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
              <Flex justify="space-between" align="baseline" mb={2}>
                <Text fontSize="sm" fontWeight="600" color="fg">
                  Password (optional if using member code)
                </Text>
              </Flex>
              <Box position="relative">
                <Box
                  position="absolute"
                  left={3.5}
                  top="50%"
                  transform="translateY(-50%)"
                  color="gold.500"
                  pointerEvents="none"
                  zIndex={1}
                >
                  <Key size={16} />
                </Box>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setLoginError("");
                  }}
                  placeholder="Enter your password"
                  h="48px"
                  pl={10}
                  bg="bg.panel"
                  borderColor={loginError ? "red.500" : "border"}
                  borderRadius="lg"
                  _focusVisible={{
                    borderColor: "gold.500",
                    boxShadow: "0 0 0 1px {colors.gold.500}",
                    outline: "none",
                  }}
                />
              </Box>
              {loginError && (
                <Text color="#E88A82" fontSize="13px" mt={2}>
                  {loginError}
                </Text>
              )}
            </Box>

            <Button
              type="submit"
              w="full"
              h="48px"
              borderRadius="lg"
              fontWeight="600"
              fontSize="14px"
              letterSpacing="0.04em"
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
              Sign In to Member Portal
            </Button>
          </form>

          {/* Help & Contact */}
          <Box mt={6} pt={6} borderTopWidth="1px" borderColor="border" textAlign="center">
            <Text fontSize="12.5px" color="fg.subtle">
              Need assistance with your account or order status?
            </Text>
            <HStack justify="center" gap={4} mt={2} fontSize="13px" fontWeight="600" wrap="wrap">
              <Box as="a" href="mailto:Lifepacks44@gmail.com" color="gold.600" _hover={{ textDecoration: "underline" }}>
                ✉ Lifepacks44@gmail.com
              </Box>
              <Text color="fg.subtle">·</Text>
              <Box as="a" href="tel:+13512295271" color="fg" _hover={{ color: "gold.500" }}>
                ✆ +1 (351) 229-5271
              </Box>
            </HStack>
          </Box>
        </Box>
      </Box>
    );
  }

  // --- LOGGED IN CLIENT DASHBOARD ---
  const mine = orders.filter((o) => o.userId === clientUser.id || o.email === clientUser.email);
  const myCode = codes.find((c) => c.code === clientUser.code);
  const godchildren = users.filter((u) => u.sponsorId === clientUser.id);
  const productName = (id) => products.find((p) => p.id === id || p.slug === id)?.name ?? "Cannabis Product";

  return (
    <Box maxW="1100px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 10, md: 16 }}>
      {/* Profile Header */}
      <Flex justify="space-between" align="end" gap={6} wrap="wrap" mb={10}>
        <Box>
          <Text color="fg.muted" mb={2} fontSize="sm">
            Dispensary Member since {clientUser.joinedAt ? dateLong(clientUser.joinedAt) : "2026"}
          </Text>
          <Heading as="h1" fontFamily="heading" fontWeight="400" fontSize={{ base: "40px", md: "64px" }} lineHeight="1">
            Welcome, {clientUser.name ? clientUser.name.split(" ")[0] : "Member"}
          </Heading>
        </Box>
        <Btn look="quiet" onClick={logoutClient}>
          Sign Out
        </Btn>
      </Flex>

      {/* Tabs Navigation */}
      <TabBar
        value={tab}
        onChange={setTab}
        items={[
          { value: "orders", label: "My Orders", count: mine.length },
          { value: "profile", label: "Profile & Address" },
          { value: "referral", label: "Referral & Rewards" },
        ]}
      />

      {/* Tab Panels */}
      <Box pt={8}>
        {tab === "orders" &&
          (mine.length === 0 ? (
            <Box py={16} textAlign="center">
              <Text fontFamily="heading" fontSize="24px" mb={2}>
                No orders yet
              </Text>
              <Text color="fg.muted" mb={6}>
                Your order history and tracking updates will appear here.
              </Text>
              <Btn asChild>
                <a href="/boutique">Browse Dispensary Menu</a>
              </Btn>
            </Box>
          ) : (
            <Flex direction="column" gap={4}>
              {mine.map((o) => (
                <Box
                  key={o.id}
                  borderWidth="1px"
                  borderColor="border"
                  bg="bg.subtle"
                  p={{ base: 5, md: 6 }}
                  borderRadius="xl"
                >
                  <Flex justify="space-between" gap={4} wrap="wrap" mb={3}>
                    <Box>
                      <Text fontWeight="600" color="gold.500">
                        {o.orderNumber || o.id}
                      </Text>
                      <Text fontSize="sm" color="fg.muted">
                        {dateLong(o.date || o.createdAt)}
                      </Text>
                    </Box>
                    <Flex align="center" gap={4}>
                      <StatusTag status={o.status} />
                      <Text fontWeight="700">{price(o.total)}</Text>
                    </Flex>
                  </Flex>
                  <Text fontSize="sm" color="fg.muted">
                    {o.lines && o.lines.length > 0
                      ? o.lines.map((l) => `${productName(l.productId)} × ${l.qty}`).join(", ")
                      : o.items
                      ? o.items.map((it) => `${it.product?.name || "Product"} × ${it.qty}`).join(", ")
                      : "Discreet craft package"}
                  </Text>
                </Box>
              ))}
            </Flex>
          ))}

        {tab === "profile" && (
          <Box
            as="form"
            maxW="620px"
            onSubmit={(e) => {
              e.preventDefault();
              const updated = { ...clientUser, ...currentForm };
              updateUser(updated);
              loginClient(updated);
              setSaved(true);
            }}
          >
            <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={5} mb={6}>
              <TextField label="Full Name" value={currentForm.name} onChange={setFormKey("name")} />
              <TextField label="Email Address" type="email" value={currentForm.email} onChange={setFormKey("email")} />
              <TextField label="Phone Number" value={currentForm.phone} onChange={setFormKey("phone")} />
              <TextField label="City" value={currentForm.city} onChange={setFormKey("city")} />
            </Grid>
            <Flex align="center" gap={4}>
              <Btn type="submit">Save Changes</Btn>
              {saved && (
                <Text fontSize="sm" color="#86CFA2" role="status">
                  Information saved successfully.
                </Text>
              )}
            </Flex>
          </Box>
        )}

        {tab === "referral" && (
          <Box maxW="720px">
            <Text color="fg.muted" lineHeight="1.8" mb={8}>
              Share your personal invite code with friends. Each verified referral earns you exclusive store credits on future drops.
            </Text>
            <Flex
              borderWidth="1px"
              borderColor="gold.500"
              bg="bg.subtle"
              p={{ base: 5, md: 7 }}
              borderRadius="xl"
              justify="space-between"
              align="center"
              gap={4}
              wrap="wrap"
            >
              <Box>
                <Text fontSize="sm" color="fg.muted" mb={1}>
                  Your Exclusive Referral Code
                </Text>
                <Text fontFamily="heading" fontSize={{ base: "34px", md: "44px" }} letterSpacing="0.06em" color="gold.500">
                  {clientUser.code || "LIFE-2026"}
                </Text>
                {myCode && (
                  <Text fontSize="sm" color="fg.muted" mt={1}>
                    {myCode.uses} out of {myCode.limit} uses claimed
                  </Text>
                )}
              </Box>
              <Btn
                onClick={() => {
                  navigator.clipboard?.writeText(clientUser.code || "LIFE-2026");
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
              >
                {copied ? "Copied!" : "Copy Code"}
              </Btn>
            </Flex>

            <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="24px" mt={10} mb={4}>
              Referred Members ({godchildren.length})
            </Heading>
            <Flex direction="column">
              {godchildren.length === 0 ? (
                <Text color="fg.muted" fontSize="sm">
                  You haven&apos;t referred any members yet.
                </Text>
              ) : (
                godchildren.map((g) => (
                  <Flex key={g.id} justify="space-between" py={3} borderTopWidth="1px" borderColor="border" fontSize="sm">
                    <Text>{g.name}</Text>
                    <Text color="fg.muted">
                      {g.city}, joined {dateLong(g.joinedAt)}
                    </Text>
                  </Flex>
                ))
              )}
            </Flex>
          </Box>
        )}
      </Box>
    </Box>
  );
}
