"use client";
import { useState } from "react";
import { Box, Flex, IconButton, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { X } from "lucide-react";
import { Btn } from "@/components/ui/Btn";
import { Ic } from "@/components/ui/Ic";
import { SideDrawer } from "@/components/ui/SideDrawer";
import { QuantityStepper } from "./QuantityStepper";
import { FREE_SHIPPING_FROM } from "@/lib/pricing";
import { price } from "@/lib/format";
import { useCart } from "@/store/CartProvider";
import { TextField } from "@/components/ui/Fields";

export function PromoField() {
  const { applyPromo, promo, clearPromo } = useCart();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState(null);

  if (promo) {
    return (
      <Flex
        justify="space-between"
        align="center"
        borderWidth="1px"
        borderColor="gold.800"
        bg="rgba(200,162,74,0.06)"
        px={4}
        py={3}
      >
        <Box>
          <Text fontSize="sm" fontWeight="600" letterSpacing="0.06em">
            {promo.code}
          </Text>
          <Text fontSize="13px" color="fg.muted">
            {promo.label}
          </Text>
        </Box>
        <Btn
          look="quiet"
          h="36px"
          px={3}
          onClick={() => {
            clearPromo();
            setMsg(null);
          }}
        >
          Remove
        </Btn>
      </Flex>
    );
  }

  return (
    <Box>
      <Flex gap={2} align="end">
        <Box flex={1}>
          <TextField
            label="Promo Code"
            value={code}
            placeholder="e.g. WELCOME10"
            onChange={(e) => {
              setCode(e.target.value);
              setMsg(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const r = applyPromo(code);
                setMsg({ ok: r.ok, text: r.message });
                if (r.ok) setCode("");
              }
            }}
          />
        </Box>
        <Btn
          look="outline"
          onClick={() => {
            const r = applyPromo(code);
            setMsg({ ok: r.ok, text: r.message });
            if (r.ok) setCode("");
          }}
        >
          Apply
        </Btn>
      </Flex>
      {msg && (
        <Text mt={2} fontSize="13px" color={msg.ok ? "#86CFA2" : "red.400"} role="status">
          {msg.text}
        </Text>
      )}
    </Box>
  );
}

export function CartDrawer() {
  const { open, setOpen, lines, totals, promo, setQty, remove, count } = useCart();
  const missing = Math.max(0, FREE_SHIPPING_FROM - totals.subtotal);

  return (
    <SideDrawer
      open={open}
      onClose={() => setOpen(false)}
      width="460px"
      title="Your Cart"
      subtitle={count ? `${count} item${count !== 1 ? "s" : ""}` : undefined}
      footer={
        lines.length > 0 ? (
          <Box w="full">
            <Flex direction="column" gap={2} fontSize="sm" mb={4}>
              <Flex justify="space-between">
                <Text color="fg.muted">Subtotal</Text>
                <Text fontFamily="num" fontWeight="600">
                  {price(totals.subtotal)}
                </Text>
              </Flex>
              {totals.discount > 0 && (
                <Flex justify="space-between">
                  <Text color="fg.muted">Discount {promo ? `(${promo.code})` : ""}</Text>
                  <Text color="gold.300" fontFamily="num" fontWeight="600">
                    − {price(totals.discount)}
                  </Text>
                </Flex>
              )}
              {/* <Flex justify="space-between">
                <Text color="fg.muted">Shipping</Text>
                <Text fontFamily="num">
                  {totals.shipping === 0 ? "Free" : price(totals.shipping)}
                </Text>
              </Flex> */}
              <Flex justify="space-between" fontSize="lg" fontWeight="600" pt={3} borderTopWidth="1px" borderColor="border">
                <Text>Total</Text>
                <Text fontFamily="num" fontWeight="700" color="gold.400">
                  {price(totals.total)}
                </Text>
              </Flex>
            </Flex>
            <Btn asChild w="full" h="52px" onClick={() => setOpen(false)}>
              <NextLink href="/commande">Proceed to Checkout</NextLink>
            </Btn>
            <Box pt={3} mt={2} textAlign="center">
              <Text fontSize="11.5px" color="fg.subtle">
                Questions about your order?
              </Text>
              <Flex justify="center" gap={3} mt={1} fontSize="12px" fontWeight="600">
                <Box as="a" href="mailto:Lifepacks44@gmail.com" color="gold.600" _hover={{ textDecoration: "underline" }}>
                  Lifepacks44@gmail.com
                </Box>
                <Text color="fg.subtle">·</Text>
                <Box as="a" href="tel:+13512295271" color="fg" _hover={{ color: "gold.500" }}>
                  +1 (351) 229-5271
                </Box>
              </Flex>
            </Box>
          </Box>
        ) : undefined
      }
    >
      {lines.length === 0 ? (
        <Flex direction="column" gap={5} align="start" pt={4}>
          <Text color="fg.muted" lineHeight="1.7">
            Your cart is currently empty. Explore our dispensary menu to add premium products.
          </Text>
          <Btn look="outline" asChild onClick={() => setOpen(false)}>
            <NextLink href="/boutique">View Dispensary Menu</NextLink>
          </Btn>
        </Flex>
      ) : (
        <Flex direction="column" gap={6}>
          {lines.map(({ product: p, qty }) => (
            <Flex key={p.id} gap={4}>
              <Box
                w="84px"
                h="104px"
                flexShrink={0}
                bg="bg.subtle"
                borderWidth="1px"
                borderColor="border"
                overflow="hidden"
                position="relative"
              >
                {p.image ? (
                  <Box as="img" src={p.image} alt={p.name} w="full" h="full" objectFit="cover" />
                ) : (
                  <Box w="full" h="full" bg="bg.subtle" />
                )}
              </Box>
              <Flex flex={1} direction="column" justify="space-between" minW={0}>
                <Flex justify="space-between" gap={2}>
                  <Box minW={0}>
                    <Text fontFamily="heading" fontSize="20px" lineHeight="1.1">
                      {p.name}
                    </Text>
                    <Text fontSize="13px" color="fg.subtle">
                      {p.weight}
                    </Text>
                  </Box>
                  <IconButton
                    aria-label={`Remove ${p.name}`}
                    variant="plain"
                    size="xs"
                    color="fg.subtle"
                    _hover={{ color: "red.400" }}
                    onClick={() => remove(p.id)}
                  >
                    <Ic icon={X} size={16} />
                  </IconButton>
                </Flex>
                <Flex justify="space-between" align="center">
                  <QuantityStepper value={qty} max={p.stock} size={34} onChange={(n) => setQty(p.id, n)} />
                  <Text fontWeight="600" fontSize="sm">
                    {price(p.price * qty)}
                  </Text>
                </Flex>
              </Flex>
            </Flex>
          ))}
          <PromoField />
        </Flex>
      )}
    </SideDrawer>
  );
}
