"use client";
import { useState, useRef } from "react";
import { Box, Flex, Grid, Text, HStack, Button, Progress } from "@chakra-ui/react";
import { Pencil, Trash2, Plus, Upload, Video, Image as ImageIcon, Star, Check } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Btn } from "@/components/ui/Btn";
import { DataTable } from "@/components/ui/DataTable";
import { AreaField, SelectField, TextField } from "@/components/ui/Fields";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { StatusTag, Tag } from "@/components/ui/Tag";
import { ShimmerTable } from "@/components/ui/Shimmer";
import { ReassuringError } from "@/components/ui/ReassuringError";
import { price } from "@/lib/format";
import { useStore } from "@/store/StoreProvider";
import { uploadMediaToSupabase, isSupabaseConfigured } from "@/lib/supabase";

const categories = ["Infusions", "Poudres", "Racines", "Feuilles"];
const kinds = [
  { value: "pinnate", label: "Feuilles composées" },
  { value: "lance", label: "Grandes feuilles" },
  { value: "flower", label: "Fleur" },
  { value: "blades", label: "Longues lames" },
  { value: "round", label: "Feuilles rondes" },
];
const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const blank = () => ({
  id: `p${Date.now()}`,
  slug: "",
  name: "",
  latin: "",
  category: "Infusions",
  kind: "pinnate",
  seed: Math.floor(Math.random() * 90) + 1,
  price: 0,
  weight: "100 g",
  stock: 0,
  status: "Brouillon",
  origin: "",
  tagline: "",
  description: "",
  uses: [],
  preparation: "",
  precautions: "Ne remplace pas un avis médical.",
  image: "",
  media: [],
});

export default function ProductsPage() {
  const { products, loading, error, refetch, upsertProduct, deleteProduct } = useStore();
  const [draft, setDraft] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [errors, setErrors] = useState({});
  const [deletingProduct, setDeletingProduct] = useState(null);

  // États pour l'upload Firebase
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  const edit = (p, fresh = false) => {
    setDraft({
      ...p,
      media: p.media && Array.isArray(p.media) ? [...p.media] : p.image ? [{ type: "image", url: p.image, label: p.name }] : [],
    });
    setIsNew(fresh);
    setErrors({});
    setUploadError("");
    setUploadProgress(0);
  };
  const close = () => setDraft(null);
  const set = (k, v) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploading(true);
    setUploadProgress(0);
    setUploadError("");

    try {
      for (const file of files) {
        const result = await uploadMediaToSupabase(file, "products", (pct) => {
          setUploadProgress(pct);
        });

        const newMediaItem = {
          type: result.type,
          url: result.url,
          label: file.name.replace(/\.[^/.]+$/, ""),
        };

        setDraft((d) => {
          if (!d) return d;
          const currentMedia = d.media || [];
          // Si aucune image principale n'est définie et qu'on upload une image, on la choisit
          const newMainImage = !d.image && result.type === "image" ? result.url : d.image || result.url;
          return {
            ...d,
            image: newMainImage,
            media: [...currentMedia, newMediaItem],
          };
        });
      }
    } catch (err) {
      console.error("Erreur upload Supabase:", err);
      setUploadError("Échec du téléversement vers Supabase Storage : " + (err.message || "Erreur réseau"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeMedia = (index) => {
    setDraft((d) => {
      if (!d) return d;
      const filtered = d.media.filter((_, i) => i !== index);
      const stillHasMain = filtered.some((m) => m.url === d.image);
      return {
        ...d,
        image: stillHasMain ? d.image : filtered[0]?.url || "",
        media: filtered,
      };
    });
  };

  const setAsMainImage = (url) => {
    setDraft((d) => (d ? { ...d, image: url } : d));
  };

  const save = () => {
    if (!draft) return;
    const err = {};
    if (!draft.name.trim()) err.name = "Donnez un nom au produit.";
    if (!(draft.price > 0)) err.price = "Indiquez un prix supérieur à 0.";
    if (draft.stock < 0) err.stock = "Le stock ne peut pas être négatif.";
    setErrors(err);
    if (Object.keys(err).length) return;

    upsertProduct({
      ...draft,
      slug: draft.slug || slugify(draft.name),
      uses: draft.uses && draft.uses.length ? draft.uses : ["Usage alimentaire"],
      media: draft.media || [],
    });
    close();
  };

  const confirmDelete = () => {
    if (deletingProduct) {
      deleteProduct(deletingProduct.id);
      setDeletingProduct(null);
    }
  };

  if (loading && !products.length) {
    return (
      <>
        <PageHeader title="Produits" description="Chargement sécurisé des plantes médicinales..." />
        <ShimmerTable rows={6} cols={6} />
      </>
    );
  }

  if (error && !products.length) {
    return (
      <>
        <PageHeader title="Produits" description="Créez et gérez les plantes proposées dans la boutique." />
        <ReassuringError message={error} onRetry={refetch} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Produits"
        description="Créez et gérez les plantes proposées dans la boutique."
        actions={
          <Btn onClick={() => edit(blank(), true)}>
            <Plus size={16} style={{ marginRight: 6 }} />
            Ajouter un produit
          </Btn>
        }
      />

      <DataTable
        rows={products}
        rowKey={(p) => p.id}
        onRowClick={(p) => edit(p)}
        columns={[
          {
            key: "name",
            header: "Produit",
            render: (p) => (
              <Flex align="center" gap={3}>
                <Box
                  w="38px"
                  h="48px"
                  borderWidth="1px"
                  borderColor="border"
                  overflow="hidden"
                  position="relative"
                  flexShrink={0}
                  bg="bg.subtle"
                  borderRadius="sm"
                >
                  {p.image ? (
                    <Box as="img" src={p.image} alt={p.name} w="full" h="full" objectFit="cover" />
                  ) : (
                    <Box w="full" h="full" bg="bg.subtle" />
                  )}
                </Box>
                <Box>
                  <Text fontWeight="600">{p.name}</Text>
                  <Text fontSize="13px" color="fg.subtle">
                    {p.latin}
                  </Text>
                </Box>
              </Flex>
            ),
          },
          { key: "cat", header: "Catégorie", render: (p) => p.category, hideBelow: "md" },
          {
            key: "stock",
            header: "Stock",
            render: (p) =>
              p.stock === 0 ? (
                <Tag tone="danger">Épuisé</Tag>
              ) : p.stock <= 10 ? (
                <Tag tone="gold">{p.stock} restants</Tag>
              ) : (
                `${p.stock}`
              ),
            hideBelow: "md",
          },
          { key: "status", header: "Statut", render: (p) => <StatusTag status={p.status} /> },
          { key: "price", header: "Prix", align: "right", render: (p) => price(p.price) },
          {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (p) => (
              <HStack gap={1.5} justify="flex-end" onClick={(e) => e.stopPropagation()}>
                <Btn
                  look="quiet"
                  h="32px"
                  px={2.5}
                  fontSize="12px"
                  onClick={() => edit(p)}
                  title="Modifier ce produit"
                >
                  <Pencil size={13} style={{ marginRight: 4 }} />
                  Modifier
                </Btn>
                <Btn
                  look="danger"
                  h="32px"
                  px={2.5}
                  fontSize="12px"
                  onClick={() => setDeletingProduct(p)}
                  title="Supprimer ce produit"
                >
                  <Trash2 size={13} />
                </Btn>
              </HStack>
            ),
          },
        ]}
      />

      {/* MODAL CLASSIQUE D'ÉDITION / CRÉATION PRODUIT */}
      <Modal
        open={!!draft}
        onClose={close}
        maxW="680px"
        title={isNew ? "Nouveau produit" : draft?.name || "Modifier le produit"}
        subtitle={isNew ? "Il sera enregistré en brouillon tant que vous ne le publiez pas." : undefined}
        footer={
          draft && (
            <Flex w="full" justify="space-between" gap={3}>
              {!isNew ? (
                <Btn
                  look="danger"
                  onClick={() => {
                    const target = draft;
                    close();
                    setDeletingProduct(target);
                  }}
                >
                  Supprimer
                </Btn>
              ) : (
                <span />
              )}
              <Flex gap={2}>
                <Btn look="outline" onClick={close}>
                  Annuler
                </Btn>
                <Btn onClick={save}>Enregistrer</Btn>
              </Flex>
            </Flex>
          )
        }
      >
        {draft && (
          <Flex direction="column" gap={6}>
            {/* SECTION UPLOAD MÉDIAS (FIREBASE STORAGE) */}
            <Box
              p={4}
              borderRadius="xl"
              borderWidth="1px"
              borderColor="rgba(229, 163, 16, 0.3)"
              bg="rgba(12, 16, 12, 0.7)"
            >
              <Flex justify="space-between" align="center" mb={3} wrap="wrap" gap={2}>
                <Box>
                  <Text fontSize="13px" fontWeight="600" color="fg" textTransform="uppercase" letterSpacing="0.06em">
                    Visuels & Vidéos (Supabase Storage)
                  </Text>
                  <Text fontSize="12px" color="fg.muted">
                    Téléversez vos photos et vidéos de récoltes directement sur votre serveur Supabase.
                  </Text>
                </Box>
                <Tag tone={isSupabaseConfigured() ? "gold" : "muted"}>
                  {isSupabaseConfigured() ? "Supabase Storage actif" : "Prévisualisation locale"}
                </Tag>
              </Flex>

              {/* Bouton de sélection de fichier */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileUpload}
                style={{ display: "none" }}
              />

              <Button
                type="button"
                w="full"
                h="44px"
                borderRadius="lg"
                variant="outline"
                borderColor="rgba(229, 163, 16, 0.4)"
                color="gold.300"
                _hover={{ bg: "rgba(229, 163, 16, 0.1)", borderColor: "gold.400" }}
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <Upload size={16} style={{ marginRight: 8 }} />
                {uploading ? `Téléversement en cours (${uploadProgress} %)...` : "Téléverser des photos / vidéos"}
              </Button>

              {uploading && (
                <Box mt={3}>
                  <Box w="full" h="6px" bg="bg.panel" borderRadius="full" overflow="hidden">
                    <Box
                      h="full"
                      bg="linear-gradient(90deg, #F7CE55, #E5A310)"
                      w={`${uploadProgress}%`}
                      transition="width 0.2s"
                    />
                  </Box>
                </Box>
              )}

              {uploadError && (
                <Text color="#E88A82" fontSize="12px" mt={2}>
                  {uploadError}
                </Text>
              )}

              {/* Galerie des médias uploadés */}
              {draft.media && draft.media.length > 0 && (
                <Box mt={4}>
                  <Text fontSize="12px" color="fg.muted" mb={2}>
                    Médias enregistrés ({draft.media.length}) :
                  </Text>
                  <Grid templateColumns="repeat(auto-fill, minmax(130px, 1fr))" gap={3}>
                    {draft.media.map((m, idx) => {
                      const isMain = draft.image === m.url;
                      return (
                        <Box
                          key={idx}
                          borderWidth="1px"
                          borderColor={isMain ? "gold.400" : "border"}
                          borderRadius="lg"
                          overflow="hidden"
                          bg="bg.panel"
                          position="relative"
                        >
                          <Box h="95px" w="full" position="relative" bg="bg.subtle">
                            {m.type === "video" ? (
                              <Box as="video" src={m.url} w="full" h="full" objectFit="cover" muted />
                            ) : (
                              <Box as="img" src={m.url} alt={m.label || "Média"} w="full" h="full" objectFit="cover" />
                            )}
                            <Box
                              position="absolute"
                              top={1.5}
                              left={1.5}
                              bg="rgba(0,0,0,0.75)"
                              px={1.5}
                              py={0.5}
                              borderRadius="sm"
                              fontSize="10px"
                              fontWeight="600"
                              color={m.type === "video" ? "#F7CE55" : "#ffffff"}
                            >
                              {m.type === "video" ? "Vidéo" : "Image"}
                            </Box>
                            {isMain && (
                              <Box
                                position="absolute"
                                top={1.5}
                                right={1.5}
                                bg="gold.500"
                                color="black"
                                px={1.5}
                                py={0.5}
                                borderRadius="sm"
                                fontSize="9px"
                                fontWeight="700"
                              >
                                Principale
                              </Box>
                            )}
                          </Box>

                          <Flex p={1.5} justify="space-between" align="center" bg="bg.subtle" gap={1}>
                            {!isMain && m.type === "image" ? (
                              <Button
                                size="xs"
                                variant="ghost"
                                fontSize="10px"
                                color="gold.300"
                                px={1}
                                h="22px"
                                onClick={() => setAsMainImage(m.url)}
                                title="Définir comme photo principale"
                              >
                                <Star size={11} style={{ marginRight: 3 }} />
                                Choisir
                              </Button>
                            ) : (
                              <span />
                            )}
                            <Button
                              size="xs"
                              variant="ghost"
                              color="#E88A82"
                              px={1}
                              h="22px"
                              onClick={() => removeMedia(idx)}
                              title="Retirer ce média"
                            >
                              <Trash2 size={12} />
                            </Button>
                          </Flex>
                        </Box>
                      );
                    })}
                  </Grid>
                </Box>
              )}
            </Box>

            {/* INFORMATIONS PRINCIPALES */}
            <TextField label="Nom du produit" value={draft.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
            <TextField label="Nom scientifique" value={draft.latin} onChange={(e) => set("latin", e.target.value)} />

            <Grid templateColumns="1fr 1fr" gap={4}>
              <SelectField
                label="Catégorie"
                value={draft.category}
                onChange={(v) => set("category", v)}
                options={categories.map((c) => ({ value: c, label: c }))}
              />
              <SelectField label="Illustration de base" value={draft.kind} onChange={(v) => set("kind", v)} options={kinds} />
            </Grid>

            <Grid templateColumns="1fr 1fr" gap={4}>
              <TextField
                label="Prix ($)"
                type="number"
                min={0}
                value={draft.price || ""}
                onChange={(e) => set("price", Number(e.target.value))}
                error={errors.price}
              />
              <TextField
                label="Ancien prix (facultatif)"
                type="number"
                min={0}
                value={draft.comparePrice ?? ""}
                onChange={(e) => set("comparePrice", e.target.value ? Number(e.target.value) : undefined)}
              />
              <TextField
                label="Stock disponible"
                type="number"
                min={0}
                value={draft.stock}
                onChange={(e) => set("stock", Number(e.target.value))}
                error={errors.stock}
              />
              <TextField label="Conditionnement (ex: 100 g)" value={draft.weight} onChange={(e) => set("weight", e.target.value)} />
            </Grid>

            <Grid templateColumns="1fr 1fr" gap={4}>
              <SelectField
                label="Statut"
                value={draft.status}
                onChange={(v) => set("status", v)}
                options={[
                  { value: "Actif", label: "Actif, visible en boutique" },
                  { value: "Brouillon", label: "Brouillon, masqué" },
                ]}
              />
              <TextField
                label="Pastille (facultatif)"
                value={draft.badge ?? ""}
                placeholder="Nouveau, Récolte 2026..."
                onChange={(e) => set("badge", e.target.value || undefined)}
              />
            </Grid>

            <TextField
              label="URL Image Principale (ou téléversez ci-dessus)"
              value={draft.image || ""}
              placeholder="https://..."
              onChange={(e) => set("image", e.target.value)}
            />

            <TextField label="Origine (terroir)" value={draft.origin} onChange={(e) => set("origin", e.target.value)} />
            <TextField label="Phrase d'accroche" value={draft.tagline} onChange={(e) => set("tagline", e.target.value)} />
            <AreaField label="Description détaillée" value={draft.description} onChange={(e) => set("description", e.target.value)} />
            <AreaField label="Conseils de préparation / infusion" value={draft.preparation} onChange={(e) => set("preparation", e.target.value)} />
            <AreaField
              label="Précautions d'emploi"
              value={draft.precautions}
              onChange={(e) => set("precautions", e.target.value)}
              hint="Mention légale affichée sur la fiche de la plante."
            />
          </Flex>
        )}
      </Modal>

      {/* DIALOG DE CONFIRMATION DE SUPPRESSION */}
      <ConfirmModal
        open={!!deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirm={confirmDelete}
        title="Supprimer la plante médicinale"
        message={`Êtes-vous certain de vouloir supprimer définitivement "${deletingProduct?.name}" de la boutique ?`}
        confirmLabel="Confirmer la suppression"
      />
    </>
  );
}
