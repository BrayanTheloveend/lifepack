"use client";
import { useState } from "react";
import NextLink from "next/link";
import { Box, chakra, Flex, Grid, Heading, Image, Text } from "@chakra-ui/react";
import { PromoField } from "@/components/shop/CartDrawer";
import { Btn } from "@/components/ui/Btn";
import { TextField } from "@/components/ui/Fields";
import { price } from "@/lib/format";
import { useCart } from "@/store/CartProvider";
import { useStore } from "@/store/StoreProvider";

const payments = ["USDT", "BTC"];
const USDT_ADDRESS = process.env.NEXT_PUBLIC_CRYPTO_USDT_ADDRESS || "TRON 20 TGXwLv8rV3N9BDdZcWB6rjcdgang3Qpfuv";
const BTC_ADDRESS = process.env.NEXT_PUBLIC_CRYPTO_BTC_ADDRESS || "3M6erz1hNoPY881vY3voUVpUrKRn6mMSKm";

export default function CheckoutPage() {
    const { lines, totals, promo, clear } = useCart();
    const { currentUser, addOrder, orders, usePromo } = useStore();
    const [form, setForm] = useState({
        name: currentUser?.name || "", email: currentUser?.email || "", phone: currentUser?.phone || "", city: currentUser?.city || "", address: "", note: "",
    });
    const [payment, setPayment] = useState("USDT");
    const [shippingMethod, setShippingMethod] = useState("regular"); // "regular" | "overnight"
    const [errors, setErrors] = useState({});
    const [placed, setPlaced] = useState(null);
    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    const extraShipping = shippingMethod === "overnight" ? 55 : 0;
    const finalShipping = totals.shipping + extraShipping;
    const finalTotal = Math.max(0, totals.subtotal - totals.discount + finalShipping);

    const submit = (e) => {
        e.preventDefault();
        const err = {};
        if (!form.name.trim())
            err.name = "Indiquez le nom du destinataire.";
        if (!form.email.trim() || !form.email.includes("@"))
            err.email = "Indiquez une adresse e-mail pour recevoir votre confirmation.";
        if (!form.phone.trim())
            err.phone = "Un numéro est nécessaire pour la livraison.";
        if (!form.city.trim())
            err.city = "Indiquez la ville.";
        if (!form.address.trim())
            err.address = "Précisez le quartier ou l'adresse.";
        setErrors(err);
        if (Object.keys(err).length)
            return;
        const shippingLabel = shippingMethod === "overnight" ? "Overnight Shipping (+$55)" : "Regular Delivery (USPS/UPS)";
        const fullNote = form.note.trim() ? `[Livraison : ${shippingLabel}] ${form.note.trim()}` : `[Livraison : ${shippingLabel}]`;
        const order = {
            id: `HB-${Math.max(1000, ...orders.map((o) => { const n = Number(o.id.replace(/\D/g, "")); return isNaN(n) ? 0 : n; })) + 1}`,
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
            paid: payment === "USDT",
            city: form.city,
            address: form.address,
            note: fullNote,
        };
        addOrder(order);
        if (promo)
            usePromo(promo.code);
        clear();
        setPlaced(order);
    };
    if (placed) {
        return (<Box maxW="720px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 16, md: 28 }}>
        <Text color="gold.300" mb={4}>Commande {placed.id}</Text>
        <Heading as="h1" fontFamily="heading" fontWeight="400" fontSize={{ base: "44px", md: "68px" }} lineHeight="1" mb={6}>
          Merci, votre commande est enregistrée.
        </Heading>
        <Text color="fg.muted" fontSize="lg" lineHeight="1.7" mb={3}>
          Nous préparons votre colis. Total : <Text as="span" color="fg" fontWeight="600">{price(placed.total)}</Text>,{" "}
          {placed.payment === "USDT" ? "réglé par USDT." : "à régler à la livraison."}
        </Text>
        <Text color="gold.300" fontSize="sm" mb={4}>
          Un e-mail récapitulatif de confirmation a été envoyé à {placed.email}.
        </Text>
        <Flex gap={3} mt={10} wrap="wrap">
          <Btn asChild><NextLink href="/compte">Suivre mes commandes</NextLink></Btn>
          <Btn look="outline" asChild><NextLink href="/boutique">Continuer mes achats</NextLink></Btn>
        </Flex>
      </Box>);
    }
    if (lines.length === 0) {
        return (<Box maxW="640px" mx="auto" px={5} py={28} textAlign="center">
        <Heading as="h1" fontFamily="heading" fontWeight="400" fontSize="44px" mb={4}>Votre panier est vide</Heading>
        <Text color="fg.muted" mb={8}>Ajoutez des plantes depuis la boutique pour passer commande.</Text>
        <Btn asChild><NextLink href="/boutique">Voir la boutique</NextLink></Btn>
      </Box>);
    }
    return (<Grid maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 10, md: 16 }} templateColumns={{ base: "1fr", lg: "minmax(0,3fr) minmax(0,2fr)" }} gap={{ base: 12, lg: 20 }} alignItems="start">
      <chakra.form onSubmit={submit} noValidate>
        <Heading as="h1" fontFamily="heading" fontWeight="400" fontSize={{ base: "40px", md: "56px" }} mb={10}>Commande</Heading>

        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="24px" mb={5}>Livraison</Heading>
        <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={5} mb={5}>
          <TextField label="Nom du destinataire" value={form.name} onChange={set("name")} error={errors.name} autoComplete="name"/>
          <TextField label="Adresse e-mail (confirmation)" type="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email"/>
          <TextField label="Téléphone" value={form.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel"/>
          <TextField label="Ville" value={form.city} onChange={set("city")} error={errors.city} autoComplete="address-level2"/>
          <TextField label="Quartier ou adresse" value={form.address} onChange={set("address")} error={errors.address} autoComplete="street-address"/>
        </Grid>
        <TextField label="Précision pour le livreur (facultatif)" value={form.note} onChange={set("note")}/>

        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="24px" mt={10} mb={3}>Options d'expédition</Heading>

        {/* Notice exigée par le client */}
        <Box p={4} mb={5} borderWidth="1px" borderColor="gold.500/40" bg="rgba(200, 162, 74, 0.05)" borderRadius="sm">
          <Text fontSize="13.5px" color="gold.300" lineHeight="1.6" fontWeight="500">
            Regular Delivery takes 2-3 days via USPS or UPS you get a tracking number which will help you monitor the movement of your package we also offer overnight shipping for extra $55
          </Text>
        </Box>

        <Flex direction="column" gap={3} role="radiogroup" aria-label="Mode d'expédition" mb={4}>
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
            <Box w="18px" h="18px" borderWidth="1px" borderColor={shippingMethod === "regular" ? "gold.500" : "fg.subtle"} display="grid" placeItems="center">
              {shippingMethod === "regular" && <Box w="8px" h="8px" bg="gold.500"/>}
            </Box>
            <Box flex={1}>
              <Flex justify="space-between" align="center" wrap="wrap" gap={2}>
                <Text fontWeight="600">Regular Delivery (USPS or UPS · 2-3 days)</Text>
                <Text fontWeight="600" color={totals.shipping === 0 ? "gold.300" : "fg"}>
                  {totals.shipping === 0 ? "Offerte ($0)" : price(totals.shipping)}
                </Text>
              </Flex>
              <Text fontSize="xs" color="fg.muted" mt={1}>
                Livraison standard sous 2 à 3 jours avec numéro de suivi (tracking number) pour suivre votre colis.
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
            <Box w="18px" h="18px" borderWidth="1px" borderColor={shippingMethod === "overnight" ? "gold.500" : "fg.subtle"} display="grid" placeItems="center">
              {shippingMethod === "overnight" && <Box w="8px" h="8px" bg="gold.500"/>}
            </Box>
            <Box flex={1}>
              <Flex justify="space-between" align="center" wrap="wrap" gap={2}>
                <Text fontWeight="600">Overnight Shipping (Next Day Priority)</Text>
                <Text fontWeight="600" color="gold.300">
                  + {price(55)}
                </Text>
              </Flex>
              <Text fontSize="xs" color="fg.muted" mt={1}>
                Expédition prioritaire le lendemain via USPS/UPS avec suivi haute priorité (tracking number).
              </Text>
            </Box>
          </chakra.button>
        </Flex>

        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="24px" mt={12}>Paiement </Heading>
        <Text color="fg.muted" mb={5}>Nous acceptons uniquemenet le paiement par crypto-monnaie</Text>
        <Flex direction="column" gap={3} role="radiogroup" aria-label="Mode de paiement">
          {payments.map((m) => {
            const on = payment === m;
            return (<chakra.button type="button" key={m} role="radio" aria-checked={on} onClick={() => setPayment(m)} display="flex" alignItems="center" gap={4} p={5} textAlign="left" borderWidth="1px" borderColor={on ? "gold.500" : "border.emphasized"} bg={on ? "rgba(200,162,74,0.06)" : "transparent"} _hover={{ borderColor: "gold.500" }} transition="all .2s">
                <Box w="18px" h="18px" borderWidth="1px" borderColor={on ? "gold.500" : "fg.subtle"} display="grid" placeItems="center">
                  {on && <Box w="8px" h="8px" bg="gold.500"/>}
                </Box>
                <Box position={'relative'} w={'full'} pr={10}>
                  <Text fontWeight="600">{m}</Text>
                  <Text fontSize="13px" color="fg.muted" fontFamily="mono" wordBreak="break-all" mt={1}>
                    {m === "USDT" ? USDT_ADDRESS : BTC_ADDRESS}
                  </Text>
                  {m === "USDT" ? (
                    <Image src="/assets/USDT_Logo.png" alt="USDT" w={'28px'} position={'absolute'} top={'50%'} right={'0%'} transform="translateY(-50%)"/>
                  ) : (
                    <Image src="/assets/Bitcoin.webp" alt="BTC" w={'28px'} position={'absolute'} top={'50%'} right={'0%'} transform="translateY(-50%)"/>
                  )}
                </Box>
              </chakra.button>);
        })}
        </Flex>

        <Btn type="submit" h="56px" w="full" mt={10}>Confirmer la commande, {price(finalTotal)}</Btn>
      </chakra.form>

      <Box borderWidth="1px" borderColor="border" bg="bg.subtle" p={{ base: 5, md: 7 }} position={{ lg: "sticky" }} top={{ lg: "104px" }}>
        <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="24px" mb={6}>Récapitulatif</Heading>
        <Flex direction="column" gap={5} mb={6}>
          {lines.map(({ product: p, qty }) => (<Flex key={p.id} gap={4} align="center">
              <Box w="56px" h="70px" flexShrink={0} borderWidth="1px" borderColor="border" overflow="hidden" position="relative" bg="bg.subtle">
                {p.image ? (
                  <Box as="img" src={p.image} alt={p.name} w="full" h="full" objectFit="cover" />
                ) : (
                  <Box w="full" h="full" bg="bg.subtle" />
                )}
              </Box>
              <Box flex={1} minW={0}>
                <Text fontFamily="heading" fontSize="19px" lineHeight="1.1">{p.name}</Text>
                <Text fontSize="13px" color="fg.subtle">{p.weight}, quantité {qty}</Text>
              </Box>
              <Text fontSize="sm" fontWeight="600">{price(p.price * qty)}</Text>
            </Flex>))}
        </Flex>
        <Box mb={6}><PromoField /></Box>
        <Flex direction="column" gap={2} fontSize="sm" pt={5} borderTopWidth="1px" borderColor="border">
          <Flex justify="space-between"><Text color="fg.muted">Sous-total</Text><Text>{price(totals.subtotal)}</Text></Flex>
          {totals.discount > 0 && <Flex justify="space-between"><Text color="fg.muted">Remise</Text><Text color="gold.300">− {price(totals.discount)}</Text></Flex>}
          <Flex justify="space-between" align="center">
            <Box>
              <Text color="fg.muted">Livraison</Text>
              <Text fontSize="xs" color="fg.subtle">
                {shippingMethod === "overnight" ? "Overnight Shipping (+ $55)" : "Regular Delivery (USPS/UPS)"}
              </Text>
            </Box>
            <Text>{finalShipping === 0 ? "Offerte" : price(finalShipping)}</Text>
          </Flex>
          <Flex justify="space-between" fontSize="xl" fontWeight="600" pt={3} mt={2} borderTopWidth="1px" borderColor="border">
            <Text>Total</Text><Text>{price(finalTotal)}</Text>
          </Flex>
        </Flex>

        {/* Reassurance & Direct Contact */}
        <Box mt={6} pt={5} borderTopWidth="1px" borderColor="border">
          <Text fontSize="12.5px" fontWeight="700" color="fg" mb={1}>
            Besoin d'aide pour votre commande ?
          </Text>
          <Text fontSize="12px" color="fg.muted" mb={3} lineHeight="1.5">
            Notre équipe vous assiste dans le règlement ou le suivi de votre expédition.
          </Text>
          <Flex direction="column" gap={1.5} fontSize="12.5px">
            <Box as="a" href="mailto:Lifepacks44@gmail.com" color="gold.600" fontWeight="600" _hover={{ textDecoration: "underline" }}>
              ✉ Lifepacks44@gmail.com
            </Box>
            <Box as="a" href="tel:+13512295271" color="fg" fontWeight="600" _hover={{ color: "gold.500" }}>
              ✆ +1 (351) 229-5271
            </Box>
          </Flex>
        </Box>
      </Box>
    </Grid>);
}
