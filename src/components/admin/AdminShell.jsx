"use client";
import { useState } from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { Box, Container, Flex, IconButton, Input, Text, Button } from "@chakra-ui/react";
import { LayoutDashboard, Receipt, Package, Users, Tag, KeyRound, Menu, Search, Store, LogOut } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Ic } from "@/components/ui/Ic";
import { SideDrawer } from "@/components/ui/SideDrawer";
import { useStore } from "@/store/StoreProvider";
import { useAdminAuth } from "@/components/admin/AdminGate";

const items = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Orders", href: "/admin/commandes", icon: Receipt },
  { label: "Products", href: "/admin/produits", icon: Package },
  { label: "Customers", href: "/admin/utilisateurs", icon: Users },
  { label: "Promotions", href: "/admin/promotions", icon: Tag },
  { label: "Referrals", href: "/admin/parrainage", icon: KeyRound },
];

function Nav({ onNavigate }) {
  const pathname = usePathname();
  const { orders } = useStore();
  const todo = orders.filter((o) => o.status === "À préparer" || o.status === "Processing" || o.status === "Pending").length;

  return (
    <Flex as="nav" direction="column" gap={1.5} aria-label="Admin Navigation">
      {items.map((it) => {
        const active = it.href === "/admin" ? pathname === "/admin" : pathname.startsWith(it.href);
        return (
          <Box asChild key={it.href}>
            <NextLink href={it.href} onClick={onNavigate} aria-current={active ? "page" : undefined}>
              <Flex
                align="center"
                gap={3}
                px={3.5}
                h="44px"
                fontSize="13.5px"
                fontWeight={active ? "600" : "500"}
                borderRadius="md"
                bg={active ? "rgba(229, 163, 16, 0.18)" : "transparent"}
                color={active ? "#F7CE55" : "rgba(255, 255, 255, 0.75)"}
                _hover={{ bg: active ? "rgba(229, 163, 16, 0.22)" : "rgba(255, 255, 255, 0.08)", color: "#FFFFFF" }}
                transition="all .18s"
              >
                <Ic icon={it.icon} size={18} color={active ? "#F7CE55" : "rgba(255, 255, 255, 0.65)"} />
                <Text flex={1}>{it.label}</Text>
                {it.href === "/admin/commandes" && todo > 0 && (
                  <Box
                    minW="22px"
                    h="20px"
                    px={1.5}
                    borderRadius="full"
                    bg="#E5A310"
                    color="#000000"
                    fontSize="11.5px"
                    fontWeight="700"
                    display="grid"
                    placeItems="center"
                  >
                    {todo}
                  </Box>
                )}
              </Flex>
            </NextLink>
          </Box>
        );
      })}
    </Flex>
  );
}

export function AdminShell({ children }) {
  const [menu, setMenu] = useState(false);
  const { logoutAdmin } = useAdminAuth();

  return (
    <Flex minH="100vh" bg="bg">
      {/* Luxury Dark Sidebar */}
      <Box
        as="aside"
        display={{ base: "none", lg: "block" }}
        w="256px"
        flexShrink={0}
        borderRightWidth="1px"
        borderColor="rgba(255, 255, 255, 0.08)"
        bg="#0F130F"
        position="sticky"
        top={0}
        h="100vh"
        overflowY="auto"
        py={6}
        px={4}
      >
        <Box px={2} mb={8}>
          <Logo href="/admin" size={24} />
          <Text fontSize="11px" textTransform="uppercase" letterSpacing="0.1em" fontWeight="600" color="gold.400" mt={2}>
            Lifepack Management
          </Text>
        </Box>
        <Nav />
      </Box>

      <Box flex={1} minW={0} bg="bg">
        {/* Top Header */}
        <Flex
          as="header"
          position="sticky"
          top={0}
          zIndex={10}
          h="64px"
          px={{ base: 4, md: 8 }}
          align="center"
          gap={4}
          bg="bg.panel"
          borderBottomWidth="1px"
          borderColor="border"
          boxShadow="0 1px 8px rgba(0,0,0,0.03)"
        >
          <IconButton
            aria-label="Open menu"
            variant="plain"
            display={{ base: "inline-flex", lg: "none" }}
            color="fg.muted"
            onClick={() => setMenu(true)}
          >
            <Ic icon={Menu} size={20} />
          </IconButton>
          <Box position="relative" flex={1} maxW="460px">
            <Box position="absolute" left={3} top="50%" transform="translateY(-50%)" color="fg.subtle" pointerEvents="none" zIndex={1}>
              <Ic icon={Search} size={16} />
            </Box>
            <Input
              aria-label="Search"
              placeholder="Search orders, customers, strains..."
              h="40px"
              pl={10}
              bg="bg"
              borderColor="border"
              color="fg"
              _placeholder={{ color: "fg.subtle" }}
              _focusVisible={{ borderColor: "gold.500", boxShadow: "0 0 0 1px {colors.gold.500}", outline: "none" }}
            />
          </Box>
          <Box flex={1} />
          <Box
            asChild
            display={{ base: "none", md: "inline-flex" }}
            alignItems="center"
            gap={2}
            fontSize="sm"
            fontWeight="500"
            color="fg.muted"
            _hover={{ color: "gold.500", textDecoration: "none" }}
          >
            <NextLink href="/boutique">
              <Ic icon={Store} size={16} />
              View Dispensary
            </NextLink>
          </Box>
          <Flex align="center" gap={2}>
            <Box
              w="36px"
              h="36px"
              borderRadius="full"
              bg="#E5A310"
              color="#000000"
              display="grid"
              placeItems="center"
              fontSize="13px"
              fontWeight="700"
              aria-label="Administrator profile"
            >
              AD
            </Box>
            <Button
              variant="ghost"
              size="sm"
              h="34px"
              px={2.5}
              fontSize="12px"
              color="fg.muted"
              _hover={{ color: "#B91C1C", bg: "#FEF2F2" }}
              onClick={logoutAdmin}
              title="Sign out of admin"
            >
              <Ic icon={LogOut} size={15} />
              <Text as="span" display={{ base: "none", sm: "inline" }}>
                Sign Out
              </Text>
            </Button>
          </Flex>
        </Flex>
        <Container>
          <Box as="main" px={{ base: 4, md: 8 }} py={{ base: 8, md: 10 }} maxW="1280px">
            {children}
          </Box>
        </Container>
      </Box>

      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Admin Menu" width="300px">
        <Box bg="#0F130F" p={4} m={-6} minH="100vh">
          <Nav onNavigate={() => setMenu(false)} />
        </Box>
      </SideDrawer>
    </Flex>
  );
}
