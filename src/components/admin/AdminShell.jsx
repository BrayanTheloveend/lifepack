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
    { label: "Accueil", href: "/admin", icon: LayoutDashboard },
    { label: "Commandes", href: "/admin/commandes", icon: Receipt },
    { label: "Produits", href: "/admin/produits", icon: Package },
    { label: "Utilisateurs", href: "/admin/utilisateurs", icon: Users },
    { label: "Promotions", href: "/admin/promotions", icon: Tag },
    { label: "Parrainage", href: "/admin/parrainage", icon: KeyRound },
];
function Nav({ onNavigate }) {
    const pathname = usePathname();
    const { orders } = useStore();
    const todo = orders.filter((o) => o.status === "À préparer").length;
    return (<Flex as="nav" direction="column" gap={1} aria-label="Navigation de l'administration">
      {items.map((it) => {
            const active = it.href === "/admin" ? pathname === "/admin" : pathname.startsWith(it.href);
            return (<Box asChild key={it.href}>
            <NextLink href={it.href} onClick={onNavigate} aria-current={active ? "page" : undefined}>
              <Flex align="center" gap={3} px={3} h="42px" fontSize="sm" bg={active ? "bg.muted" : "transparent"} color={active ? "gold.300" : "fg.muted"} _hover={{ bg: "bg.muted", color: active ? "gold.300" : "fg" }} transition="all .15s">
                <Ic icon={it.icon} size={18}/>
                <Text flex={1}>{it.label}</Text>
                {it.href === "/admin/commandes" && todo > 0 && (<Box minW="22px" h="20px" px={1.5} bg="gold.500" color="black" fontSize="12px" fontWeight="600" display="grid" placeItems="center">{todo}</Box>)}
              </Flex>
            </NextLink>
          </Box>);
        })}
    </Flex>);
}
export function AdminShell({ children }) {
    const [menu, setMenu] = useState(false);
    const { logoutAdmin } = useAdminAuth();
    return (<Flex minH="100vh">
      <Box as="aside" display={{ base: "none", lg: "block" }} w="248px" flexShrink={0} borderRightWidth="1px" borderColor="border" bg="bg.subtle" position="sticky" top={0} h="100vh" overflowY="auto" py={6} px={4}>
        <Box px={3} mb={8}>
          <Logo href="/admin" size={24}/>
          <Text fontSize="13px" color="fg.subtle" mt={2}>Administration</Text>
        </Box>
        <Nav />
      </Box>

      <Box flex={1} minW={0}>
        <Flex as="header" position="sticky" top={0} zIndex={10} h="64px" px={{ base: 4, md: 8 }} align="center" gap={4} bg="bg" borderBottomWidth="1px" borderColor="border">
          <IconButton aria-label="Ouvrir le menu" variant="plain" display={{ base: "inline-flex", lg: "none" }} color="fg.muted" onClick={() => setMenu(true)}>
            <Ic icon={Menu} size={20}/>
          </IconButton>
          <Box position="relative" flex={1} maxW="460px">
            <Box position="absolute" left={3} top="50%" transform="translateY(-50%)" color="fg.subtle" pointerEvents="none" zIndex={1}><Ic icon={Search} size={16}/></Box>
            <Input aria-label="Rechercher" placeholder="Rechercher une commande, un client, un produit" h="40px" pl={10} bg="bg.subtle" borderColor="border" _focusVisible={{ borderColor: "gold.500", boxShadow: "0 0 0 1px {colors.gold.500}", outline: "none" }}/>
          </Box>
          <Box flex={1}/>
          <Box asChild display={{ base: "none", md: "inline-flex" }} alignItems="center" gap={2} fontSize="sm" color="fg.muted" _hover={{ color: "gold.300", textDecoration: "none" }}>
            <NextLink href="/boutique"><Ic icon={Store} size={16}/>Voir la boutique</NextLink>
          </Box>
          <Flex align="center" gap={2}>
            <Box w="36px" h="36px" bg="gold.500" color="black" display="grid" placeItems="center" fontSize="13px" fontWeight="700" aria-label="Compte administrateur">AD</Box>
            <Button
              variant="ghost"
              size="sm"
              h="34px"
              px={2.5}
              fontSize="12px"
              color="fg.muted"
              _hover={{ color: "#E88A82", bg: "rgba(232, 138, 130, 0.08)" }}
              onClick={logoutAdmin}
              title="Déconnexion de l'administration"
            >
              <Ic icon={LogOut} size={15} />
              <Text as="span" display={{ base: "none", sm: "inline" }}>Déconnexion</Text>
            </Button>
          </Flex>
        </Flex>
        <Container>
          <Box as="main" px={{ base: 4, md: 8 }} py={{ base: 8, md: 10 }} maxW="1280px">{children}</Box>
        </Container>
      </Box>

      <SideDrawer open={menu} onClose={() => setMenu(false)} title="Menu" width="300px">
        <Nav onNavigate={() => setMenu(false)}/>
      </SideDrawer>
    </Flex>);
}
