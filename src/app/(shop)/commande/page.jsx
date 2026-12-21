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

const payments = ["Zelle", "Chime", "Venmo", "Apple Pay", "Cash App"];
const TELEGRAM_URL = "https://t.me/lifepacksca";

function buildTelegramOrderText({ orderId, form, lines, shippingLabel, total, payment }) {
  const itemsBlock = lines
    .map(
      (l) =>
        `Quantity: ${l.qty}\nItem Name: ${l.product?.name || "Item"}\nListed Price: ${price((l.product?.price || l.price || 0) * l.qty)}`
    )
    .join("\n---\n");

  return [
    "HOW TO PLACE AN ORDER 💰",
    `Order ID: #${orderId}`,
    "━━━━━━━━━━━━━━",
    "📦 SHIPPING INFORMATION",
    `Name: ${form.name}`,
    `Shipping Address: ${form.address}, ${form.city}`,
    `Phone: ${form.phone}`,
    `Email: ${form.email}`,
    "",
    "🛒 ORDER INFORMATION",
    itemsBlock,
    `Shipping: ${shippingLabel}`,
    `Total: ${price(total)}`,
    "",
    "💳 PAYMENT METHOD",
    `Preferred Payment Type: ${payment}`,
  ].join("\n");
}

export default function CheckoutPage() {
  const { lines, totals, promo, clear } = useCart();
  const { currentUser, addOrder, orders, usePromo } = useStore();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    address: "",
    note: "",
  });
  const [payment, setPayment] = useState("Chime");
  const [shippingMethod, setShippingMethod] = useState("regular"); // "regular" | "overnight"
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placed, setPlaced] = useState(null);
  const [copiedOrder, setCopiedOrder] = useState(false);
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

    let finalOrderId = generatedId;
    const snapshotLines = [...lines];

    try {
      const res = await addOrder(order);
      if (promo) usePromo(promo.code);
      clear();
      if (res?.data) {
        finalOrderId = res.data.orderNumber || res.data.id || order.id;
        setPlaced({ ...order, ...res.data, id: finalOrderId, snapshotLines });
      } else {
        setPlaced({ ...order, snapshotLines });
      }
    } catch (err) {
      console.warn("Order placement fallback:", err);
      setPlaced({ ...order, snapshotLines });
    } finally {
      setIsSubmitting(false);
    }

    const telegramText = buildTelegramOrderText({
      orderId: finalOrderId,
      form,
      lines: snapshotLines,
      shippingLabel,
      total: finalTotal,
      payment,
    });
    const telegramRedirectUrl = `${TELEGRAM_URL}?text=${encodeURIComponent(telegramText)}`;
    setPlaced((prev) => (prev ? { ...prev, telegramRedirectUrl, telegramText } : prev));

    // Redirect directly from the site to Telegram
    setTimeout(() => {
      window.location.href = telegramRedirectUrl;
    }, 350);
  };

  if (placed) {
    const fallbackText =
      placed.telegramText ||
      `Order #${placed.id} — Total: ${price(placed.total)} — Preferred Payment Type: ${placed.payment}`;
    const telegramLink =
      placed.telegramRedirectUrl || `${TELEGRAM_URL}?text=${encodeURIComponent(fallbackText)}`;

    return (
      <Box maxW="760px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 14, md: 20 }}>
        <Flex justify="space-between" align="center" wrap="wrap" gap={3} mb={3}>
          <Text color="gold.500" fontWeight="700">
            Order #{placed.id}
          </Text>
          <Badge colorScheme="orange" px={3} py={1} borderRadius="full" fontSize="12px">
            Redirecting to Telegram...
          </Badge>
        </Flex>

        <Heading
          as="h1"
          fontFamily="heading"
          fontWeight="400"
          fontSize={{ base: "38px", md: "56px" }}
          lineHeight="1.1"
          mb={4}
        >
          Thank you! Your order is reserved.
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

        <Box
          mb={8}
          p={6}
          borderWidth="1px"
          borderColor="gold.500"
          borderRadius="lg"
          bg="rgba(200,162,74,0.05)"
        >
          <Text fontWeight="700" fontSize="md" mb={2}>
            Complete your payment on Telegram ({placed.payment})
          </Text>
          <Text color="fg.muted" fontSize="sm" lineHeight="1.7" mb={4}>
            You are being redirected to our Telegram team at{" "}
            <Box
              as="a"
              href={telegramLink}
              color="gold.500"
              fontWeight="700"
              textDecoration="underline"
            >
              @lifepacksca
            </Box>
            . If the redirect did not open automatically, click the button below:
          </Text>
          <Flex gap={3} wrap="wrap">
            <Btn asChild size="sm">
              <a href={telegramLink}>Open Telegram (@lifepacksca)</a>
            </Btn>
            <Btn
              type="button"
              look="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(fallbackText);
                setCopiedOrder(true);
                setTimeout(() => setCopiedOrder(false), 2000);
              }}
            >
              {copiedOrder ? "✓ Order Format Copied" : "Copy Order Details"}
            </Btn>
          </Flex>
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
        <Heading as="h1" fontFamily="heading" fontWeight="400" fontSize={{ base: "34px", md: "48px" }} mb={3}>
          HOW TO PLACE AN ORDER 💰
        </Heading>
        <Text color="fg.muted" fontSize="md" mb={6}>
          Please use the following format when submitting your order. After submitting, you will receive a confirmation email and be redirected to Telegram.
        </Text>
        <Box borderTopWidth="1px" borderColor="border.emphasized" mb={8} />

        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="22px" mb={5}>
          📦 SHIPPING INFORMATION
        </Heading>
        <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={5} mb={5}>
          <TextField
            label="Name"
            value={form.name}
            onChange={set("name")}
            error={errors.name}
            autoComplete="name"
          />
          <TextField
            label="Email Address (Order Confirmation)"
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
            label="Shipping Address"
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

        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="22px" mt={10} mb={3}>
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

        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="22px" mt={10} mb={4}>
          🛒 ORDER INFORMATION
        </Heading>
        <Box borderWidth="1px" borderColor="border" bg="bg.subtle" p={5} borderRadius="md" mb={8}>
          <Flex direction="column" gap={3}>
            {lines.map(({ product: p, qty }) => (
              <Flex
                key={p.id}
                justify="space-between"
                align="center"
                pb={3}
                borderBottomWidth="1px"
                borderColor="border"
                gap={4}
              >
                <Box>
                  <Text fontSize="sm" fontWeight="600">
                    Item Name: {p.name}
                  </Text>
                  <Text fontSize="xs" color="fg.muted">
                    Quantity: {qty} ({p.weight})
                  </Text>
                </Box>
                <Text fontSize="sm" fontWeight="600" color="gold.500">
                  Listed Price: {price(p.price * qty)}
                </Text>
              </Flex>
            ))}
            <Flex justify="space-between" fontSize="sm" pt={1}>
              <Text color="fg.muted">Total (incl. shipping):</Text>
              <Text fontWeight="700" color="gold.500">
                {price(finalTotal)}
              </Text>
            </Flex>
          </Flex>
        </Box>

        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="22px" mt={8} mb={2}>
          💳 PAYMENT METHOD
        </Heading>
        <Text color="fg.muted" mb={4} fontSize="sm">
          Preferred Payment Type:
        </Text>
        <Flex direction="column" gap={3} role="radiogroup" aria-label="Preferred Payment Type">
          {payments.map((m) => {
            const on = payment === m;
            return (
              <chakra.button
                type="button"
                key={m}
                role="radio"
                aria-checked={on}
                onClick={() => setPayment(m)}
                display="flex"
                alignItems="center"
                gap={4}
                p={4}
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
                  borderWidth="1px"
                  borderColor={on ? "gold.500" : "fg.subtle"}
                  display="grid"
                  placeItems="center"
                  flexShrink={0}
                >
                  {on && <Box w="8px" h="8px" bg="gold.500" />}
                </Box>
                <Box flex={1}>
                  <Text fontWeight="600">{m}</Text>
                  <Text fontSize="xs" color="fg.muted" mt={0.5}>
                    Processed directly with our team on Telegram (@lifepacksca) after submitting.
                  </Text>
                </Box>
              </chakra.button>
            );
          })}
        </Flex>

        {/* Payment Options & Contact Info Block */}
        <Box mt={8} p={5} borderWidth="1px" borderColor="border" bg="bg.subtle" borderRadius="md">
          <Text fontWeight="700" fontSize="sm" mb={1}>
            🔸 PAYMENT OPTIONS
          </Text>
          <Text fontSize="sm" color="fg.muted" mb={4}>
            Digital payments: Zelle, Chime, Venmo, Apple Pay, Cash App
          </Text>

          <Text fontWeight="700" fontSize="sm" mb={1}>
            📩 CONTACT
          </Text>
          <Text fontSize="sm" color="fg.muted" mb={2}>
            For order inquiries, message us on Telegram:{" "}
            <Box
              as="a"
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              color="gold.500"
              fontWeight="600"
              textDecoration="underline"
            >
              https://t.me/lifepacksca
            </Box>
          </Text>
          <Text fontSize="xs" color="fg.muted" lineHeight="1.6">
            We&apos;re available around the clock to answer general inquiries. Thank you for your interest! 🤝
          </Text>
        </Box>

        <Btn type="submit" h="56px" w="full" mt={8} disabled={isSubmitting}>
          {isSubmitting ? "Submitting & Redirecting to Telegram..." : `Submit Order & Continue to Telegram · ${price(finalTotal)}`}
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
              ✉ sales@lifepack.site
            </Box>
            <Box as="a" href="tel:+13512295271" color="fg" fontWeight="600" _hover={{ color: "gold.500" }}>
              ✆ +1 (530) 322-0312
            </Box>
          </Flex>
        </Box>
      </Box>
    </Grid>
  );
}
