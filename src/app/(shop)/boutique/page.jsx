"use client";
import { useMemo, useState } from "react";
import { Box, Flex, Grid, Heading, HStack, Input, Text } from "@chakra-ui/react";
import { Search, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import { PaymentNoticeBanner } from "@/components/shop/PaymentNotice";
import { Btn } from "@/components/ui/Btn";
import { Ic } from "@/components/ui/Ic";
import { SelectField } from "@/components/ui/Fields";
import { TabBar } from "@/components/ui/TabBar";
import { dateLong, price } from "@/lib/format";
import { ShimmerProductGrid } from "@/components/ui/Shimmer";
import { ReassuringError } from "@/components/ui/ReassuringError";
import { useStore } from "@/store/StoreProvider";

const defaultCategories = ["All"];

function OfferTicket({ code, label, min, until }) {
  const [copied, setCopied] = useState(false);
  return (
    <Flex
      direction="column"
      justify="space-between"
      gap={6}
      borderWidth="1px"
      borderColor="border"
      borderRadius="xl"
      bg="bg.panel"
      p={6}
      transition="all 0.2s"
      _hover={{ borderColor: "rgba(229, 163, 16, 0.4)" }}
    >
      <Box>
        <Text fontFamily="heading" fontSize="22px" fontWeight="600" lineHeight="1.2" color="fg" mb={2}>
          {label}
        </Text>
        <Text fontSize="13px" color="fg.muted">
          {min > 0 ? `Orders over ${price(min)}. ` : ""}Valid until {dateLong(until)}.
        </Text>
      </Box>
      <Flex
        align="center"
        justify="space-between"
        borderTopWidth="1px"
        borderStyle="dashed"
        borderColor="border.emphasized"
        pt={4}
      >
        <Text fontFamily="num" fontWeight="700" fontSize="16px" letterSpacing="0.08em" color="gold.400">
          {code}
        </Text>
        <Btn
          look="quiet"
          h="34px"
          px={3}
          onClick={() => {
            navigator.clipboard?.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
        >
          {copied ? "Copied!" : "Copy Code"}
        </Btn>
      </Flex>
    </Flex>
  );
}

export default function ShopPage() {
  const { products, promotions, loading, error, refetch } = useStore();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");

  // Dynamic categories combined with defaults
  const categoriesList = useMemo(() => {
    const presentCats = Array.from(new Set(products.map((p) => p.kind))).filter(Boolean);
    const combined = ["All", ...new Set([...defaultCategories.slice(1), ...presentCats])];
    return combined;
  }, [products]);

  const list = useMemo(() => {
    let l = products.filter((p) => p.status === "Actif" || p.status === "Active");
    if (cat !== "All" && cat !== "Tout") {
      l = l.filter((p) => p.kind === cat);
    }
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      l = l.filter(
        (p) =>
          p.name.toLowerCase().includes(s) ||
          (p.latin && p.latin.toLowerCase().includes(s)) ||
          (p.tagline && p.tagline.toLowerCase().includes(s)) ||
          (p.description && p.description.toLowerCase().includes(s))
      );
    }
    if (sort === "asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "desc") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "name") l = [...l].sort((a, b) => a.name.localeCompare(b.name, "en"));
    return l;
  }, [products, cat, q, sort]);

  const offers = promotions.filter((p) => p.active);
  const counts = (c) =>
    products.filter(
      (p) => (p.status === "Actif" || p.status === "Active") && (c === "All" || c === "Tout" || p.kind === c)
    ).length;

  return (
    <>
      <PaymentNoticeBanner />

      {/* Page Header */}
      <Box borderBottomWidth="1px" borderColor="border" bg="bg.subtle">
        <Box maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 12, md: 18 }}>
          <HStack gap={2} mb={2.5}>
            <Box w="6px" h="6px" borderRadius="full" bg="gold.500" boxShadow="0 0 8px #E5A310" />
            <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.14em" color="gold.500" fontWeight="700">
              Dispensary Menu
            </Text>
          </HStack>
          <Heading
            as="h1"
            fontFamily="heading"
            fontWeight="400"
            fontSize={{ base: "38px", md: "64px" }}
            lineHeight="1.05"
            letterSpacing="-0.02em"
          >
            Curated Craft Cannabis
          </Heading>
          <Text mt={4} maxW="54ch" color="fg.muted" fontSize="md" lineHeight="1.7">
            Hand-trimmed exotic strains, solventless live rosin, diamond-infused pre-rolls, and precision-dosed edibles. 100% smell-proof vacuum sealed delivery.
          </Text>
        </Box>
      </Box>

      {/* Main Filter & Products Area */}
      <Box maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 8, md: 12 }}>
        {/* Controls Row */}
        <Flex
          direction={{ base: "column", lg: "row" }}
          gap={5}
          justify="space-between"
          align={{ lg: "center" }}
          mb={8}
        >
          <Box flex={1} minW={0} overflowX="auto">
            <TabBar
              value={cat}
              onChange={setCat}
              items={categoriesList.map((c) => ({
                value: c,
                label: c === "All" ? "All Strains" : c.charAt(0).toUpperCase() + c.slice(1),
                count: counts(c),
              }))}
            />
          </Box>
          <Flex gap={3} direction={{ base: "column", sm: "row" }}>
            <Box position="relative" minW={{ sm: "240px" }}>
              <Box
                position="absolute"
                left={3.5}
                top="50%"
                transform="translateY(-50%)"
                color="fg.subtle"
                pointerEvents="none"
                zIndex={1}
              >
                <Ic icon={Search} size={16} />
              </Box>
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search strains, extracts, vapes..."
                aria-label="Search dispensary products"
                h="44px"
                pl={10}
                borderRadius="full"
                bg="bg.panel"
                borderColor="border"
                _focusVisible={{
                  borderColor: "gold.500",
                  boxShadow: "0 0 0 1px {colors.gold.500}",
                  outline: "none",
                }}
              />
            </Box>
            <Box minW="200px">
              <SelectField
                value={sort}
                onChange={setSort}
                options={[
                  { value: "featured", label: "Featured Drops" },
                  { value: "asc", label: "Price: Low to High" },
                  { value: "desc", label: "Price: High to Low" },
                  { value: "name", label: "Strain: A to Z" },
                ]}
              />
            </Box>
          </Flex>
        </Flex>

        {/* Products Grid */}
        {loading && !products.length ? (
          <ShimmerProductGrid count={8} />
        ) : error && !products.length ? (
          <ReassuringError message={error} onRetry={refetch} />
        ) : list.length === 0 ? (
          <Box py={20} textAlign="center">
            <Text fontFamily="heading" fontSize="28px" mb={2}>
              No products found.
            </Text>
            <Text color="fg.muted" mb={6}>
              Try another search term or choose another category.
            </Text>
            <Btn
              look="outline"
              onClick={() => {
                setQ("");
                setCat("All");
              }}
            >
              Reset Filters
            </Btn>
          </Box>
        ) : (
          <Grid
            templateColumns={{
              base: "repeat(2, 1fr)",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
              xl: "repeat(4, 1fr)",
            }}
            gap={{ md: 6, base: 2 }}
          >
            {list.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Grid>
        )}
      </Box>

      {/* Offers Section */}
      {offers.length > 0 && (
        <Box id="offres" borderTopWidth="1px" borderColor="border" bg="bg.subtle" scrollMarginTop="72px">
          <Box maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 12, md: 16 }}>
            <Flex align="center" gap={2} mb={2}>
              <Sparkles size={16} color="#E5A310" />
              <Text fontSize="12px" fontWeight="700" letterSpacing="0.1em" textTransform="uppercase" color="gold.400">
                Dispensary Perks
              </Text>
            </Flex>
            <Heading as="h2" fontFamily="heading" fontWeight="400" fontSize={{ base: "30px", md: "44px" }} mb={8}>
              Active Deals & Promotions
            </Heading>
            <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap={5}>
              {offers.map((o) => (
                <OfferTicket key={o.id} code={o.code} label={o.label} min={o.minSubtotal} until={o.expiresAt} />
              ))}
            </Grid>
          </Box>
        </Box>
      )}
    </>
  );
}
