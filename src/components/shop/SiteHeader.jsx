"use client";
import { Box, Flex, HStack, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, User } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Ic } from "@/components/ui/Ic";
import { useCart } from "@/store/CartProvider";
import { useStore } from "@/store/StoreProvider";

const nav = [
  { label: "Dispensary", href: "/boutique" },
  { label: "Deals & Offers", href: "/boutique#offres" },
  { label: "My Account", href: "/compte" },
  { label: "Contact", href: "mailto:Lifepacks44@gmail.com", external: true },
];

export function SiteHeader() {
  const { count, setOpen } = useCart();
  const { promotions } = useStore();
  const pathname = usePathname();
  const promo = promotions.find((p) => p.active);

  return (
    <>
      {promo && (
        <Box display="none" bg="red.800" color="white" fontSize="13px" fontWeight="600" textAlign="center" py={2} px={4}>
          {promo.label} with code{" "}
          <Text as="span" fontWeight="700" letterSpacing="0.08em">
            {promo.code}
          </Text>
        </Box>
      )}
      <Box
        as="header"
        position="sticky"
        top={0}
        zIndex={20}
        bg="bg.panel"
        borderBottomWidth="1px"
        borderColor="border"
        boxShadow="0 2px 10px rgba(0,0,0,0.03)"
      >
        <Flex maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} h="72px" align="center" justify="space-between" gap={6}>
          <Logo href="/boutique" size={26} />

          <HStack gap={8} display={{ base: "none", md: "flex" }}>
            {nav.map((n) => {
              const active = pathname === n.href;
              return (
                <Box
                  asChild
                  key={n.label}
                  fontSize="sm"
                  color={active ? "gold.300" : "fg.muted"}
                  _hover={{ color: "gold.300", textDecoration: "none" }}
                  transition="color .2s"
                >
                  {n.external ? <a href={n.href}>{n.label}</a> : <NextLink href={n.href}>{n.label}</NextLink>}
                </Box>
              );
            })}
          </HStack>

          <HStack gap={3}>
            <Box
              as="a"
              href="tel:+15303220312"
              display={{ base: "none", lg: "inline-flex" }}
              alignItems="center"
              gap={1.5}
              fontSize="12.5px"
              fontWeight="600"
              color="fg.muted"
              _hover={{ color: "gold.500" }}
              mr={2}
            >
              <Text as="span" color="fg.subtle">
                Direct:
              </Text>
              <Text as="span" color="fg">
                 +1 (530) 322-0312
              </Text>
            </Box>
            <Box
              asChild
              display="inline-flex"
              p={2}
              borderRadius="full"
              color="fg.muted"
              _hover={{ color: "gold.300", bg: "bg.subtle" }}
              transition="all .2s"
            >
              <NextLink href="/compte" aria-label="My Account">
                <Ic icon={User} size={20} />
              </NextLink>
            </Box>

            <Box
              as="button"
              type="button"
              onClick={() => setOpen(true)}
              aria-label={`Open cart, ${count} item${count !== 1 ? "s" : ""}`}
              display="inline-flex"
              alignItems="center"
              gap={2.5}
              h="40px"
              px={3.5}
              borderRadius="full"
              borderWidth="1px"
              borderColor="border.emphasized"
              bg="bg.panel"
              fontSize="13px"
              fontWeight="500"
              _hover={{ borderColor: "gold.500", color: "gold.300" }}
              transition="all .2s"
            >
              <Ic icon={ShoppingBag} size={16} />
              <Text as="span" display={{ base: "none", sm: "inline" }}>
                Cart
              </Text>
              <Box
                as="span"
                minW="20px"
                h="20px"
                px="5px"
                borderRadius="full"
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                bg={count ? "gold.500" : "bg.muted"}
                color={count ? "black" : "fg.muted"}
                fontSize="11px"
                fontWeight="700"
                fontFamily="num"
              >
                {count}
              </Box>
            </Box>
          </HStack>
        </Flex>
      </Box>
    </>
  );
}
