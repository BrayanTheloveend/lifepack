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
import { Sparkles, Check, Play } from "lucide-react";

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

  const p = products.find((x) => x.slug === slug);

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
          Plante introuvable
        </Heading>
        <Text color="fg.muted" mb={8}>
          Cette fiche n'existe plus ou n'est pas encore publiée.
        </Text>
        <Btn look="outline" asChild>
          <NextLink href="/boutique">Retour à la boutique</NextLink>
        </Btn>
      </Box>
    );
  }

  const s = stockInfo(p.stock);
  const related = products.filter((x) => x.id !== p.id && x.status === "Actif" && x.category === p.category).slice(0, 4);
  const more = related.length >= 3 ? related : products.filter((x) => x.id !== p.id && x.status === "Actif").slice(0, 4);
  const mediaList = p.media && p.media.length > 0 ? p.media : [{ type: "image", url: p.image, label: p.name }];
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
            <NextLink href="/boutique">Boutique</NextLink>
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
        {/* Left Column: Media Gallery with Gold Accents & Thumbnails */}
        <Box position={{ lg: "sticky" }} top={{ lg: "112px" }}>
          <Box
            borderWidth="1px"
            borderColor="rgba(229, 163, 16, 0.45)"
            borderRadius="xl"
            bg="bg.subtle"
            p={3}
            boxShadow="0 14px 44px rgba(0,0,0,0.6), 0 0 25px rgba(229,163,16,0.08)"
          >
            {/* Active Media Main Viewport */}
            <Box
              borderWidth="1px"
              borderColor="border"
              borderRadius="lg"
              overflow="hidden"
              aspectRatio={4 / 5}
              position="relative"
              bg="#070807"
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
                    Vidéo de préparation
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

            {/* Botanist Details Sub-bar */}
            <Flex borderTopWidth="1px" borderColor="border" px={4} py={3} justify="space-between" align="center" mt={1}>
              <Box>
                <Text fontSize="13px" fontWeight="600" color="fg">{currentMedia.label || p.latin}</Text>
                <Text fontSize="11px" color="fg.muted">Récolte sauvage certifiée</Text>
              </Box>
              <HStack gap={1.5} fontSize="11px" color="gold.400">
                <Box w="6px" h="6px" borderRadius="full" className="gold-gradient-bg" boxShadow="0 0 6px #E5A310" />
                <Text fontWeight="600">Terroir d'Afrique</Text>
              </HStack>
            </Flex>

            {/* Thumbnails Row under image with Video support */}
            <Grid
              templateColumns={`repeat(${mediaList.length}, 1fr)`}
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
                    bg="#070807"
                  >
                    <Box
                      as="img"
                      src={isVideo ? m.poster : m.url}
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
                          boxShadow="0 2px 8px rgba(0,0,0,0.6)"
                        >
                          <Play size={11} fill="currentColor" style={{ marginLeft: "1.5px" }} />
                        </Box>
                        <Text fontSize="9px" fontWeight="700" color="gold.200" textTransform="uppercase" letterSpacing="0.05em">
                          Vidéo
                        </Text>
                      </Flex>
                    )}
                  </Box>
                );
              })}
            </Grid>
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
            <Text fontFamily="num" fontSize="36px" fontWeight="700" className="gold-gradient-text">
              {price(p.price)}
            </Text>
            {p.comparePrice && (
              <Text color="fg.subtle" fontSize="18px" textDecoration="line-through" fontFamily="num">
                {price(p.comparePrice)}
              </Text>
            )}
            <Text color="fg.subtle" fontSize="sm" fontFamily="num">· {p.weight}</Text>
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
                  Ajouté au panier !
                </>
              ) : p.stock <= 0 ? (
                "Épuisé"
              ) : (
                "Ajouter au panier"
              )}
            </Btn>
          </Flex>
          <Text mt={4} fontSize="sm" color="fg.subtle">
            Origine : {p.origin}. Expédition discrète offerte dès 49 €.
          </Text>

          <Box mt={10}>
            <Block title="Description de la récolte">
              <Text color="fg.muted" lineHeight="1.8">
                {p.description}
              </Text>
            </Block>

            <Block title="Usages traditionnels">
              <Flex as="ul" direction="column" gap={2} listStyleType="none">
                {p.uses.map((u) => (
                  <Flex as="li" key={u} gap={2.5} align="start" color="fg.muted" lineHeight="1.7">
                    <Text color="gold.500" fontWeight="bold">•</Text>
                    <Text>{u}</Text>
                  </Flex>
                ))}
              </Flex>
            </Block>

            <Block title="Préparation & Infusion">
              <Text color="fg.muted" lineHeight="1.8">
                {p.preparation}
              </Text>
            </Block>

            <Box borderWidth="1px" borderColor="border.emphasized" bg="bg.subtle" p={5} borderRadius="lg" mt={4}>
              <Text fontWeight="600" color="gold.300" mb={2}>
                Précautions d'emploi
              </Text>
              <Text fontSize="sm" color="fg.muted" lineHeight="1.8">
                {p.precautions}
              </Text>
            </Box>
          </Box>
        </Box>
      </Grid>

      {/* Associated Products */}
      {more.length > 0 && (
        <Box borderTopWidth="1px" borderColor="border" bg="bg.subtle">
          <Box maxW="1440px" mx="auto" px={{ base: 5, md: 12 }} py={{ base: 12, md: 18 }}>
            <Heading as="h2" fontFamily="heading" fontWeight="400" fontSize={{ base: "28px", md: "40px" }} mb={8}>
              À associer avec cette récolte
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
