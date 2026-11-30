"use client";
import { useState } from "react";
import NextLink from "next/link";
import { Box, chakra, Flex, Grid, Heading, Image, Text, Badge } from "@chakra-ui/react";
import { PromoField } from "@/components/shop/CartDrawer";
import { Btn } from "@/components/ui/Btn";
import { TextField } from "@/components/ui/Fields";
import { price } from "@/lib/format";
import { computeShipping } from "@/lib/pricing";
import { useCart } from "@/store/CartProvider";
import { useStore } from "@/store/StoreProvider";
import { DirectCryptoPayment } from "@/components/shop/DirectCryptoPayment";

const payments = ["Direct Crypto (USDT & BTC)"];
const USDT_ADDRESS = process.env.NEXT_PUBLIC_CRYPTO_USDT_ADDRESS || "";
const BTC_ADDRESS = process.env.NEXT_PUBLIC_CRYPTO_BTC_ADDRESS || "";

export default function CheckoutPage() {
  const { lines, totals, promo, clear } = useCart();
  const { currentUser, addOrder, orders, usePromo } = useStore();
  const [form, setForm] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
    city: currentUser?.city || "",
    address: currentUser?.address || "",
    note: "",
  });
  const [payment, setPayment] = useState("Crypto (USDT & BTC)");
  const [shippingMethod, setShippingMethod] = useState("regular"); // "regular" | "overnight"
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placed, setPlaced] = useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const regularCost = computeShipping("regular", totals.subtotal, promo);
  const overnightCost = computeShipping("overnight", totals.subtotal, promo);
  const finalShipping = computeShipping(shippingMethod, totals.subtotal, promo);
  const finalTotal = Math.max(0, totals.subtotal - totals.discount + finalShipping);

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Please enter recipient full name.";
    if (!form.email.trim() || !form.email.includes("@")) {
      err.email = "Please enter a valid email address for confirmation.";
    }
    if (!form.phone.trim()) err.phone = "Phone number is required for delivery coordination.";
    if (!form.city.trim()) err.city = "Please enter your city.";
    if (!form.address.trim()) err.address = "Please enter your street address / apt.";
    setErrors(err);
    if (Object.keys(err).length) return;

    setIsSubmitting(true);
    const shippingLabel =
      shippingMethod === "overnight"
        ? "Overnight Priority (Next Day Guaranteed · $55)"
        : `Regular Delivery (USPS/UPS · 2-3 Days · ${price(finalShipping)})`;
    const fullNote = form.note.trim() ? `[Delivery: ${shippingLabel}] ${form.note.trim()}` : `[Delivery: ${shippingLabel}]`;

    const generatedId = `LP-${Math.max(1000, ...orders.map((o) => { const n = Number(o.id.replace(/\D/g, "")); return isNaN(n) ? 0 : n; })) + 1}`;
    const order = {
      id: generatedId,
      date: new Date().toISOString(),
      userId: currentUser?.id || "guest",
      name: form.name,
      email: form.email,
      phone: form.phone,
      lines: lines.map((l) => ({ productId: l.product.id, qty: l.qty, price: l.product.price })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: finalShipping,
      total: finalTotal,
      shippingMethod,
      promoCode: promo?.code,
      status: "À préparer",
      payment,
      paid: false,
      city: form.city,
      address: form.address,
      note: fullNote,
    };

    try {
      const res = await addOrder(order);
      if (promo) usePromo(promo.code);
      clear();
      if (res?.data) {
        setPlaced({ ...order, ...res.data, id: res.data.orderNumber || res.data.id || order.id });
      } else {
        setPlaced(order);
      }
    } catch (err) {
      console.warn("Order placement fallback:", err);
      setPlaced(order);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (placed) {
    return (
      <Box maxW="760px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 14, md: 20 }}>
        <Flex justify="space-between" align="center" wrap="wrap" gap={3} mb={3}>
          <Text color="gold.500" fontWeight="700">
            Order #{placed.id}
          </Text>
          {placed.paid ? (
            <Badge colorScheme="green" px={3} py={1} borderRadius="full" fontSize="12px">
              ✓ Verified On-Chain & Paid
            </Badge>
          ) : (
            <Badge colorScheme="orange" px={3} py={1} borderRadius="full" fontSize="12px">
              Awaiting On-Chain Payment
            </Badge>
          )}
        </Flex>

        <Heading
          as="h1"
          fontFamily="heading"
          fontWeight="400"
          fontSize={{ base: "38px", md: "56px" }}
          lineHeight="1.1"
          mb={4}
        >
          {placed.paid ? "Payment Verified! Order Confirmed." : "Thank you! Your order is reserved."}
        </Heading>

        <Text color="fg.muted" fontSize="md" lineHeight="1.7" mb={2}>
          Total Amount:{" "}
          <Text as="span" color="fg" fontWeight="700" fontSize="lg">
            {price(placed.total)}
          </Text>{" "}
          ({placed.payment}).
        </Text>

        <Text color="gold.500" fontSize="sm" mb={6}>
          A confirmation email with your order summary has been dispatched to {placed.email}.
        </Text>

        {/* Interactive Direct Peer-to-Peer Crypto Payment with QR Code */}
        <Box mb={8}>
          <DirectCryptoPayment
            orderTotal={placed.total}
            orderId={placed.id || placed.orderNumber}
            onPaymentSuccess={() => {
              setPlaced((prev) => ({ ...prev, paid: true }));
            }}
          />
        </Box>

        <Flex gap={3} mt={6} wrap="wrap">
          <Btn asChild>
            <NextLink href="/compte">Track My Orders</NextLink>
          </Btn>
          <Btn look="outline" asChild>
            <NextLink href="/boutique">Continue Shopping</NextLink>
          </Btn>
        </Flex>
      </Box>
    );
  }

  if (lines.length === 0) {
    return (
      <Box maxW="640px" mx="auto" px={5} py={28} textAlign="center">
        <Heading as="h1" fontFamily="heading" fontWeight="400" fontSize="44px" mb={4}>
          Your cart is empty
        </Heading>
        <Text color="fg.muted" mb={8}>
          Add items from our dispensary menu before proceeding to checkout.
        </Text>
        <Btn asChild>
          <NextLink href="/boutique">View Dispensary Menu</NextLink>
        </Btn>
      </Box>
    );
  }

  return (
    <Grid
      maxW="1440px"
      mx="auto"
      px={{ base: 5, md: 12 }}
      py={{ base: 10, md: 16 }}
      templateColumns={{ base: "1fr", lg: "minmax(0,3fr) minmax(0,2fr)" }}
      gap={{ base: 12, lg: 20 }}
      alignItems="start"
    >
      <chakra.form onSubmit={submit} noValidate>
        <Heading as="h1" fontFamily="heading" fontWeight="400" fontSize={{ base: "40px", md: "56px" }} mb={10}>
          Checkout
        </Heading>

        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="24px" mb={5}>
          Shipping Address
        </Heading>
        <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={5} mb={5}>
          <TextField
            label="Recipient Full Name"
            value={form.name}
            onChange={set("name")}
            error={errors.name}
            autoComplete="name"
          />
          <TextField
            label="Email Address (Confirmation)"
            type="email"
            value={form.email}
            onChange={set("email")}
            error={errors.email}
            autoComplete="email"
          />
          <TextField
            label="Phone Number"
            value={form.phone}
            onChange={set("phone")}
            error={errors.phone}
            autoComplete="tel"
          />
          <TextField
            label="City"
            value={form.city}
            onChange={set("city")}
            error={errors.city}
            autoComplete="address-level2"
          />
          <TextField
            label="Street Address / Apt / Suite"
            value={form.address}
            onChange={set("address")}
            error={errors.address}
            autoComplete="street-address"
          />
        </Grid>
        <TextField
          label="Delivery Instructions / Gate Code (optional)"
          value={form.note}
          onChange={set("note")}
        />

        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="24px" mt={10} mb={3}>
          Shipping Method
        </Heading>

        <Box p={4} mb={5} borderWidth="1px" borderColor="gold.500/40" bg="rgba(200, 162, 74, 0.05)" borderRadius="sm">
          <Text fontSize="13.5px" color="gold.500" lineHeight="1.6" fontWeight="500">
            Regular Delivery takes 2-3 days via USPS or UPS ($25); you get a tracking number to monitor the movement of your package. We also offer overnight priority shipping for $55.
          </Text>
        </Box>

        <Flex direction="column" gap={3} role="radiogroup" aria-label="Shipping method" mb={4}>
          {/* Regular Delivery */}
          <chakra.button
            type="button"
            role="radio"
            aria-checked={shippingMethod === "regular"}
            onClick={() => setShippingMethod("regular")}
            display="flex"
            alignItems="center"
            gap={4}
            p={5}
            textAlign="left"
            borderWidth="1px"
            borderColor={shippingMethod === "regular" ? "gold.500" : "border.emphasized"}
            bg={shippingMethod === "regular" ? "rgba(200,162,74,0.06)" : "transparent"}
            _hover={{ borderColor: "gold.500" }}
            transition="all .2s"
          >
            <Box
              w="18px"
              h="18px"
              borderWidth="1px"
              borderColor={shippingMethod === "regular" ? "gold.500" : "fg.subtle"}
              display="grid"
              placeItems="center"
            >
              {shippingMethod === "regular" && <Box w="8px" h="8px" bg="gold.500" />}
            </Box>
            <Box flex={1}>
              <Flex justify="space-between" align="center" wrap="wrap" gap={2}>
                <Text fontWeight="600">Regular Delivery (USPS / UPS · 2-3 business days)</Text>
                <Text fontWeight="600" color="fg">
                  {price(regularCost)}
                </Text>
              </Flex>
              <Text fontSize="xs" color="fg.muted" mt={1}>
                Standard smell-proof vacuum sealed delivery in 2-3 business days with live tracking number.
              </Text>
            </Box>
          </chakra.button>

          {/* Overnight Shipping */}
          <chakra.button
            type="button"
            role="radio"
            aria-checked={shippingMethod === "overnight"}
            onClick={() => setShippingMethod("overnight")}
            display="flex"
            alignItems="center"
            gap={4}
            p={5}
            textAlign="left"
            borderWidth="1px"
            borderColor={shippingMethod === "overnight" ? "gold.500" : "border.emphasized"}
            bg={shippingMethod === "overnight" ? "rgba(200,162,74,0.06)" : "transparent"}
            _hover={{ borderColor: "gold.500" }}
            transition="all .2s"
          >
            <Box
              w="18px"
              h="18px"
              borderWidth="1px"
              borderColor={shippingMethod === "overnight" ? "gold.500" : "fg.subtle"}
              display="grid"
              placeItems="center"
            >
              {shippingMethod === "overnight" && <Box w="8px" h="8px" bg="gold.500" />}
            </Box>
            <Box flex={1}>
              <Flex justify="space-between" align="center" wrap="wrap" gap={2}>
                <Text fontWeight="600">Overnight Priority Shipping (Next Day Guaranteed)</Text>
                <Text fontWeight="600" color="gold.500">
                  {price(overnightCost)}
                </Text>
              </Flex>
              <Text fontSize="xs" color="fg.muted" mt={1}>
                Guaranteed next-day delivery (within 24 hours) via USPS Priority Mail Express / UPS Next Day Air.
              </Text>
            </Box>
          </chakra.button>
        </Flex>

        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="24px" mt={12}>
          Payment Method
        </Heading>
        <Text color="fg.muted" mb={5}>
          Direct, peer-to-peer cryptocurrency checkout (0% intermediary fees, instant verification via scannable QR code).
        </Text>
        <Flex direction="column" gap={3} role="radiogroup" aria-label="Payment method">
          {payments.map((m) => {
            const on = payment === m;
            const isAll = m.includes("USDT & BTC");
            const isTron = m.includes("TRC-20");
            return (
              <chakra.button
                type="button"
                key={m}
                role="radio"
                aria-checked={on}
                onClick={() => setPayment(m)}
                display="flex"
                alignItems="flex-start"
                gap={4}
                p={5}
                textAlign="left"
                borderWidth="1px"
                borderColor={on ? "gold.500" : "border.emphasized"}
                bg={on ? "rgba(200,162,74,0.06)" : "transparent"}
                _hover={{ borderColor: "gold.500" }}
                transition="all .2s"
              >
                <Box
                  w="18px"
                  h="18px"
                  mt={1}
                  borderWidth="1px"
                  borderColor={on ? "gold.500" : "fg.subtle"}
                  display="grid"
                  placeItems="center"
                  flexShrink={0}
                >
                  {on && <Box w="8px" h="8px" bg="gold.500" />}
                </Box>
                <Box position="relative" w="full" pr={10}>
                  <Flex align="center" gap={2} wrap="wrap">
                    <Text fontWeight="600">{m}</Text>
                  </Flex>
                  <Text fontSize="13px" color="fg.muted" wordBreak="break-all" mt={1}>
                    {isAll
                      ? "Zero intermediary: scan the QR code with your wallet (Trust Wallet, Binance, Exodus, Cash App) to pay directly."
                      : isTron
                      ? (USDT_ADDRESS || "Dispensary direct USDT TRC-20 address configured in environment")
                      : (BTC_ADDRESS || "Dispensary direct Bitcoin address configured in environment")}
                  </Text>
       
                    <Image
                      src="/assets/USDT_Logo.png"
                      alt="USDT"
                      w="28px"
                      position="absolute"
                      top="24px"
                      right="0%"
                    />
             
                    <Image
                      src="/assets/Bitcoin.webp"
                      alt="BTC"
                      w="28px"
                      position="absolute"
                      top="24px"
                      right="3%"
                    />
                </Box>
              </chakra.button>
            );
          })}
        </Flex>

        <Btn type="submit" h="56px" w="full" mt={10} disabled={isSubmitting}>
          {isSubmitting ? "Processing..." : `Confirm & Place Order · ${price(finalTotal)}`}
        </Btn>
      </chakra.form>

      {/* Order Summary Side Card */}
      <Box
        borderWidth="1px"
        borderColor="border"
        bg="bg.subtle"
        p={{ base: 5, md: 7 }}
        position={{ lg: "sticky" }}
        top={{ lg: "104px" }}
      >
        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="24px" mb={6}>
          Order Summary
        </Heading>
        <Flex direction="column" gap={5} mb={6}>
          {lines.map(({ product: p, qty }) => (
            <Flex key={p.id} gap={4} align="center">
              <Box
                w="56px"
                h="70px"
                flexShrink={0}
                borderWidth="1px"
                borderColor="border"
                overflow="hidden"
                position="relative"
                bg="bg.subtle"
              >
                {p.image ? (
                  <Box as="img" src={p.image} alt={p.name} w="full" h="full" objectFit="cover" />
                ) : (
                  <Box w="full" h="full" bg="bg.subtle" />
                )}
              </Box>
              <Box flex={1} minW={0}>
                <Text fontFamily="heading" fontSize="19px" lineHeight="1.1">
                  {p.name}
                </Text>
                <Text fontSize="13px" color="fg.subtle">
                  {p.weight}, Qty {qty}
                </Text>
              </Box>
              <Text fontSize="sm" fontWeight="600">
                {price(p.price * qty)}
              </Text>
            </Flex>
          ))}
        </Flex>
        <Box mb={6}>
          <PromoField />
        </Box>
        <Flex direction="column" gap={2} fontSize="sm" pt={5} borderTopWidth="1px" borderColor="border">
          <Flex justify="space-between">
            <Text color="fg.muted">Subtotal</Text>
            <Text>{price(totals.subtotal)}</Text>
          </Flex>
          {totals.discount > 0 && (
            <Flex justify="space-between">
              <Text color="fg.muted">Discount</Text>
              <Text color="gold.500">− {price(totals.discount)}</Text>
            </Flex>
          )}
          <Flex justify="space-between" align="center">
            <Box>
              <Text color="fg.muted">Shipping</Text>
              <Text fontSize="xs" color="fg.subtle">
                {shippingMethod === "overnight" ? "Overnight Priority (+$55)" : "Regular Delivery (+$25)"}
              </Text>
            </Box>
            <Text>{price(finalShipping)}</Text>
          </Flex>
          <Flex
            justify="space-between"
            fontSize="xl"
            fontWeight="600"
            pt={3}
            mt={2}
            borderTopWidth="1px"
            borderColor="border"
          >
            <Text>Total</Text>
            <Text fontWeight="700">{price(finalTotal)}</Text>
          </Flex>
        </Flex>

        {/* Support Section */}
        <Box mt={6} pt={5} borderTopWidth="1px" borderColor="border">
          <Text fontSize="12.5px" fontWeight="700" color="fg" mb={1}>
            Need assistance with your payment?
          </Text>
          <Text fontSize="12px" color="fg.muted" mb={3} lineHeight="1.5">
            Our team is available 24/7 to assist with crypto transactions and tracking verification.
          </Text>
          <Flex direction="column" gap={1.5} fontSize="12.5px">
            <Box
              as="a"
              href="mailto:Lifepacks44@gmail.com"
              color="gold.600"
              fontWeight="600"
              _hover={{ textDecoration: "underline" }}
            >
              ✉ Lifepacks44@gmail.com
            </Box>
            <Box as="a" href="tel:+13512295271" color="fg" fontWeight="600" _hover={{ color: "gold.500" }}>
              ✆ +1 (351) 229-5271
            </Box>
          </Flex>
        </Box>
      </Box>
    </Grid>
  );
}
