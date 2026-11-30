"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import NextLink from "next/link";
import { Box, Flex, Grid, Heading, HStack, Text } from "@chakra-ui/react";
import { ProductCard } from "@/components/shop/ProductCard";
import { QuantityStepper } from "@/components/shop/QuantityStepper";
import { stockInfo } from "@/components/shop/stock";
import { Btn } from "@/components/ui/Btn";
import { Tag } from "@/components/ui/Tag";
import { price } from "@/lib/format";
import { useCart } from "@/store/CartProvider";
import { useStore } from "@/store/StoreProvider";
import { Shimmer } from "@/components/ui/Shimmer";
import { ReassuringError } from "@/components/ui/ReassuringError";
import { Check, Play } from "lucide-react";

function Block({ title, children }) {
  return (
    <Box py={7} borderTopWidth="1px" borderColor="border">
      <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="22px" mb={3} color="fg">
        {title}
      </Heading>
      {children}
    </Box>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const { products, loading, error, refetch } = useStore();
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  const p = products.find((x) => x.slug === slug || x.id === slug);

  if (loading && !p) {
    return (
      <Box maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} py={12}>
        <Shimmer w="200px" h="16px" mb={8} />
        <Grid templateColumns={{ base: "1fr", lg: "1.1fr 1fr" }} gap={{ base: 10, lg: 16 }}>
          <Box>
            <Shimmer w="full" pt="85%" borderRadius="2xl" mb={4} />
            <Flex gap={3}>
              <Shimmer w="72px" h="72px" borderRadius="lg" />
              <Shimmer w="72px" h="72px" borderRadius="lg" />
              <Shimmer w="72px" h="72px" borderRadius="lg" />
            </Flex>
          </Box>
          <Box>
            <Shimmer w="120px" h="20px" mb={3} />
            <Shimmer w="80%" h="42px" mb={3} />
            <Shimmer w="50%" h="20px" mb={6} />
            <Shimmer w="100px" h="36px" mb={8} />
            <Shimmer w="full" h="120px" mb={8} />
            <Shimmer w="full" h="52px" borderRadius="md" />
          </Box>
        </Grid>
      </Box>
    );
  }

  if (error && !p) {
    return (
      <Box maxW="700px" mx="auto" px={5} py={20}>
        <ReassuringError message={error} onRetry={refetch} />
      </Box>
    );
  }

  if (!p) {
    return (
      <Box maxW="700px" mx="auto" px={5} py={24} textAlign="center">
        <Heading as="h1" fontFamily="heading" fontWeight="400" fontSize="44px" mb={4}>
          Product Not Found
        </Heading>
        <Text color="fg.muted" mb={8}>
          This product is either out of rotation or not currently published.
        </Text>
        <Btn look="outline" asChild>
          <NextLink href="/boutique">Back to Dispensary</NextLink>
        </Btn>
      </Box>
    );
  }

  const s = stockInfo(p.stock);
  const related = products.filter(
    (x) => x.id !== p.id && (x.status === "Actif" || x.status === "Active") && x.category === p.category
  ).slice(0, 4);
  const more =
    related.length >= 3
      ? related
      : products.filter((x) => x.id !== p.id && (x.status === "Actif" || x.status === "Active")).slice(0, 4);

  const mediaList =
    p.media && p.media.length > 0 ? p.media : [{ type: "image", url: p.image, label: p.name }];
  const currentMedia = mediaList[activeMediaIndex] || mediaList[0];

  const handleAdd = () => {
    add(p.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <>
      <Box maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} pt={8}>
        <Flex gap={2} fontSize="sm" color="fg.subtle">
          <Box asChild _hover={{ color: "gold.300", textDecoration: "none" }}>
            <NextLink href="/boutique">Dispensary</NextLink>
          </Box>
          <Text>/</Text>
          <Text color="fg.subtle">{p.category}</Text>
          <Text>/</Text>
          <Text color="fg.muted">{p.name}</Text>
        </Flex>
      </Box>

      <Grid
        maxW="1440px"
        mx="auto"
        px={{ base: 5, md: 12 }}
        py={{ base: 8, md: 14 }}
        templateColumns={{ base: "1fr", lg: "minmax(0, 1fr) minmax(0, 1fr)" }}
        gap={{ base: 10, lg: 16 }}
        alignItems="start"
      >
        {/* Left Column: Media Gallery */}
        <Box position={{ lg: "sticky" }} top={{ lg: "112px" }}>
          <Box bg="bg.subtle" p={3} boxShadow="0 14px 44px rgba(0,0,0,0.06), 0 0 25px rgba(229,163,16,0.08)">
            {/* Main Visual */}
            <Box
              borderWidth="1px"
              borderColor="border"
              borderRadius="lg"
              overflow="hidden"
              aspectRatio={4 / 5}
              position="relative"
              bg="bg.subtle"
            >
              {currentMedia.type === "video" ? (
                <Box position="relative" w="full" h="full">
                  <Box
                    as="video"
                    src={currentMedia.url}
                    poster={currentMedia.poster}
                    controls
                    autoPlay
                    loop
                    muted
                    playsInline
                    position="absolute"
                    inset={0}
                    w="full"
                    h="full"
                    objectFit="cover"
                  />
                  <Box
                    position="absolute"
                    top={3}
                    left={3}
                    bg="rgba(5, 6, 5, 0.85)"
                    backdropFilter="blur(6px)"
                    borderWidth="1px"
                    borderColor="rgba(229, 163, 16, 0.5)"
                    px={3}
                    py={1}
                    borderRadius="full"
                    display="inline-flex"
                    alignItems="center"
                    gap={1.5}
                    fontSize="11px"
                    fontWeight="600"
                    color="gold.300"
                    boxShadow="0 4px 12px rgba(0,0,0,0.5)"
                  >
                    <Play size={11} fill="#F7CE55" />
                    Product Preview
                  </Box>
                </Box>
              ) : currentMedia.url ? (
                <Box
                  as="img"
                  src={currentMedia.url}
                  alt={currentMedia.label || p.name}
                  position="absolute"
                  inset={0}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 0.4s ease"
                  _hover={{ transform: "scale(1.03)" }}
                />
              ) : (
                <Box position="absolute" inset={0} bg="bg.subtle" />
              )}
            </Box>

            {/* Sub-bar */}
            <Flex borderTopWidth="1px" borderColor="border" px={4} py={3} justify="space-between" align="center" mt={1}>
              <Box>
                <Text fontSize="13px" fontWeight="600" color="fg">
                  {currentMedia.label || p.latin || p.name}
                </Text>
                <Text fontSize="11px" color="fg.muted">
                  Batch Verified & Lab Tested
                </Text>
              </Box>
              <HStack gap={1.5} fontSize="11px" color="gold.500">
                <Box w="6px" h="6px" borderRadius="full" bg="gold.500" boxShadow="0 0 6px #E5A310" />
                <Text fontWeight="600">{p.origin || "California, USA"}</Text>
              </HStack>
            </Flex>

            {/* Thumbnails Row */}
            {mediaList.length > 1 && (
              <Grid
                templateColumns={`repeat(${Math.min(mediaList.length, 6)}, 1fr)`}
                gap={2.5}
                mt={3}
                pt={3}
                borderTopWidth="1px"
                borderColor="border.subtle"
              >
                {mediaList.map((m, idx) => {
                  const isSelected = idx === activeMediaIndex;
                  const isVideo = m.type === "video";
                  return (
                    <Box
                      as="button"
                      key={idx}
                      type="button"
                      onClick={() => setActiveMediaIndex(idx)}
                      position="relative"
                      aspectRatio={1}
                      borderRadius="md"
                      overflow="hidden"
                      borderWidth="2px"
                      borderColor={isSelected ? "gold.400" : "border"}
                      boxShadow={isSelected ? "0 0 14px rgba(229, 163, 16, 0.45)" : "none"}
                      opacity={isSelected ? 1 : 0.6}
                      _hover={{ opacity: 1, borderColor: isSelected ? "gold.300" : "rgba(229, 163, 16, 0.45)" }}
                      transition="all 0.2s cubic-bezier(0.16, 1, 0.3, 1)"
                      bg="bg.subtle"
                    >
                      <Box
                        as="img"
                        src={isVideo ? m.poster || m.url : m.url}
                        alt={m.label}
                        w="full"
                        h="full"
                        objectFit="cover"
                      />
                      {isVideo && (
                        <Flex
                          position="absolute"
                          inset={0}
                          bg="rgba(5, 6, 5, 0.5)"
                          backdropFilter="blur(1px)"
                          align="center"
                          justify="center"
                          direction="column"
                          gap={0.5}
                        >
                          <Box
                            w="24px"
                            h="24px"
                            borderRadius="full"
                            bg="rgba(229, 163, 16, 0.95)"
                            display="grid"
                            placeItems="center"
                            color="black"
                          >
                            <Play size={11} fill="currentColor" style={{ marginLeft: "1.5px" }} />
                          </Box>
                        </Flex>
                      )}
                    </Box>
                  );
                })}
              </Grid>
            )}
          </Box>
        </Box>

        {/* Right Column: Details & Actions */}
        <Box>
          <Flex gap={2} mb={4} wrap="wrap" align="center">
            {p.badge && <Tag tone="gold">{p.badge}</Tag>}
            <Tag>{p.category}</Tag>
            <Tag tone={s.tone}>{s.text}</Tag>
          </Flex>

          <Heading
            as="h1"
            fontFamily="heading"
            fontWeight="400"
            fontSize={{ base: "42px", md: "64px" }}
            lineHeight="1.02"
            letterSpacing="-0.02em"
          >
            {p.name}
          </Heading>
          <Text fontFamily="body" fontStyle="italic" fontSize="20px" color="fg.muted" mt={1.5}>
            {p.latin}
          </Text>
          <Text mt={5} fontSize="lg" lineHeight="1.7" maxW="48ch" color="fg.muted">
            {p.tagline}
          </Text>

          <Flex align="baseline" gap={3} mt={8}>
            <Text fontFamily="heading" fontSize="36px" fontWeight="700" color="gold.500">
              {price(p.price)}
            </Text>
            {p.comparePrice && (
              <Text color="fg.subtle" fontSize="18px" textDecoration="line-through" fontFamily="num">
                {price(p.comparePrice)}
              </Text>
            )}
            <Text color="fg.subtle" fontSize="sm" fontFamily="num">
              · {p.weight}
            </Text>
          </Flex>

          <Flex gap={3} mt={8} wrap="wrap">
            <QuantityStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} max={Math.max(1, p.stock)} size={52} />
            <Btn
              h="54px"
              px={10}
              flex={1}
              minW="220px"
              disabled={p.stock <= 0}
              onClick={handleAdd}
              look={added ? "accent" : "primary"}
            >
              {added ? (
                <>
                  <Check size={18} style={{ marginRight: "6px" }} />
                  Added to Cart!
                </>
              ) : p.stock <= 0 ? (
                "Sold Out"
              ) : (
                "Add to Cart"
              )}
            </Btn>
          </Flex>
          <Text mt={4} fontSize="sm" color="fg.subtle">
            Cultivation: {p.origin || "California, USA"}. Free smell-proof shipping over $49.
          </Text>

          <Box mt={10}>
            <Block title="Strain & Cure Profile">
              <Text color="fg.muted" lineHeight="1.8">
                {p.description}
              </Text>
            </Block>

            {p.uses && p.uses.length > 0 && (
              <Block title="Reported Effects & Highlights">
                <Flex as="ul" direction="column" gap={2} listStyleType="none">
                  {p.uses.map((u) => (
                    <Flex as="li" key={u} gap={2.5} align="start" color="fg.muted" lineHeight="1.7">
                      <Text color="gold.500" fontWeight="bold">
                        •
                      </Text>
                      <Text>{u}</Text>
                    </Flex>
                  ))}
                </Flex>
              </Block>
            )}

            {p.preparation && (
              <Block title="Terpenes & Consumption Guide">
                <Text color="fg.muted" lineHeight="1.8">
                  {p.preparation}
                </Text>
              </Block>
            )}

            <Box borderWidth="1px" borderColor="border.emphasized" bg="bg.subtle" p={5} borderRadius="lg" mt={4}>
              <Text fontWeight="600" color="gold.500" mb={2}>
                Legal Disclaimer & Precautions
              </Text>
              <Text fontSize="sm" color="fg.muted" lineHeight="1.8">
                {p.precautions ||
                  "For adult use only (21+). Keep out of reach of children and pets. Do not operate machinery while under the influence."}
              </Text>
            </Box>
          </Box>
        </Box>
      </Grid>

      {/* Associated Products */}
      {more.length > 0 && (
        <Box borderTopWidth="1px" borderColor="border" bg="bg.subtle">
          <Box maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 12, md: 16 }}>
            <Heading as="h2" fontFamily="heading" fontWeight="400" fontSize={{ base: "28px", md: "40px" }} mb={10}>
              You May Also Like
            </Heading>
            <Grid templateColumns={{ base: "repeat(1, 1fr)", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={6}>
              {more.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </Grid>
          </Box>
        </Box>
      )}
    </>
  );
}
