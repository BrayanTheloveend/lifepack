"use client";
import { useState, useRef } from "react";
import { Box, Flex, Grid, Text, HStack, Button } from "@chakra-ui/react";
import { Pencil, Trash2, Plus, Upload, Star } from "lucide-react";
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
import { uploadMediaToSupabase } from "@/lib/supabase";

const categories = ["Flowers", "Concentrates", "Pre-Rolls", "Vapes", "Edibles"];
const kinds = [
  { value: "indica", label: "Indica" },
  { value: "sativa", label: "Sativa" },
  { value: "hybrid", label: "Hybrid" },
  { value: "pinnate", label: "Classic Bud" },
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
  latin: "Cannabis Sativa / Indica",
  category: "Flowers",
  kind: "indica",
  seed: Math.floor(Math.random() * 90) + 1,
  price: 0,
  weight: "3.5 g",
  stock: 25,
  status: "Actif",
  origin: "California, USA",
  tagline: "",
  description: "",
  uses: ["Adult Use (21+)", "Relaxation"],
  preparation: "",
  precautions: "For adult use only (21+). Keep out of reach of children and pets. Do not operate machinery.",
  image: "",
  media: [],
});

export default function ProductsPage() {
  const { products, loading, error, refetch, upsertProduct, deleteProduct } = useStore();
  const [draft, setDraft] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [errors, setErrors] = useState({});
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  // Supabase Storage upload states
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  const edit = (p, fresh = false) => {
    setDraft({
      ...p,
      media:
        p.media && Array.isArray(p.media)
          ? [...p.media]
          : p.image
          ? [{ type: "image", url: p.image, label: p.name }]
          : [],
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
          const newMainImage = !d.image && result.type === "image" ? result.url : d.image || result.url;
          return {
            ...d,
            image: newMainImage,
            media: [...currentMedia, newMediaItem],
          };
        });
      }
    } catch (err) {
      console.error("Supabase upload error:", err);
      setUploadError("Upload to Supabase Storage failed: " + (err.message || "Network error"));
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

  const save = async () => {
    if (!draft) return;
    const err = {};
    if (!draft.name.trim()) err.name = "Product name is required.";
    if (!(draft.price > 0)) err.price = "Enter a price greater than 0.";
    if (draft.stock < 0) err.stock = "Stock cannot be negative.";
    setErrors(err);
    if (Object.keys(err).length) return;

    setSaving(true);
    try {
      await upsertProduct({
        ...draft,
        isNew,
        slug: draft.slug || slugify(draft.name),
        uses: draft.uses && draft.uses.length ? draft.uses : ["Adult Use (21+)", "Relaxation"],
        media: draft.media || [],
      });
      close();
    } catch (e) {
      console.error("Save error:", e);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (deletingProduct) {
      await deleteProduct(deletingProduct.id || deletingProduct.slug);
      setDeletingProduct(null);
    }
  };

  if (loading && !products.length) {
    return (
      <>
        <PageHeader title="Products" description="Loading catalog..." />
        <ShimmerTable rows={6} cols={6} />
      </>
    );
  }

  if (error && !products.length) {
    return (
      <>
        <PageHeader title="Products" description="Manage dispensary products, prices, and inventory." />
        <ReassuringError message={error} onRetry={refetch} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Products"
        description="Create and manage premium cannabis products in your dispensary."
        actions={
          <Btn onClick={() => edit(blank(), true)}>
            <Plus size={16} style={{ marginRight: 6 }} />
            Add Product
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
            header: "Product",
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
                    {p.latin || p.tagline}
                  </Text>
                </Box>
              </Flex>
            ),
          },
          { key: "cat", header: "Category", render: (p) => p.category, hideBelow: "md" },
          {
            key: "stock",
            header: "Stock",
            render: (p) =>
              p.stock === 0 ? (
                <Tag tone="danger">Out of stock</Tag>
              ) : p.stock <= 10 ? (
                <Tag tone="gold">{p.stock} left</Tag>
              ) : (
                `${p.stock}`
              ),
            hideBelow: "md",
          },
          { key: "status", header: "Status", render: (p) => <StatusTag status={p.status} /> },
          { key: "price", header: "Price", align: "right", render: (p) => price(p.price) },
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
                  title="Edit this product"
                >
                  <Pencil size={13} style={{ marginRight: 4 }} />
                  Edit
                </Btn>
                <Btn
                  look="danger"
                  h="32px"
                  px={2.5}
                  fontSize="12px"
                  onClick={() => setDeletingProduct(p)}
                  title="Delete this product"
                >
                  <Trash2 size={13} />
                </Btn>
              </HStack>
            ),
          },
        ]}
      />

      {/* PRODUCT EDIT / CREATE MODAL */}
      <Modal
        open={!!draft}
        onClose={close}
        maxW="680px"
        title={isNew ? "New Product" : draft?.name || "Edit Product"}
        subtitle={isNew ? "Draft products will not be visible in the dispensary until set to Active." : undefined}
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
                  Delete
                </Btn>
              ) : (
                <span />
              )}
              <Flex gap={2}>
                <Btn look="outline" onClick={close}>
                  Cancel
                </Btn>
                <Btn onClick={save} disabled={saving}>
                  {saving ? "Saving..." : "Save Product"}
                </Btn>
              </Flex>
            </Flex>
          )
        }
      >
        {draft && (
          <Flex direction="column" gap={6}>
            {/* MEDIA UPLOAD (SUPABASE STORAGE) */}
            <Box
              p={4}
              borderRadius="xl"
              borderWidth="1px"
              borderColor="rgba(229, 163, 16, 0.3)"
              bg="gray.800"
            >
              <Flex justify="space-between" align="center" mb={3} wrap="wrap" gap={2}>
                <Box>
                  <Text fontSize="13px" fontWeight="600" color="white" textTransform="uppercase" letterSpacing="0.06em">
                    Visuals & Media
                  </Text>
                  <Text fontSize="12px" color="white">
                    Upload product photos and videos directly to Supabase Storage.
                  </Text>
                </Box>
              </Flex>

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
                {uploading ? `Uploading (${uploadProgress}%)...` : "Upload Photos / Videos"}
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

              {/* Uploaded media gallery */}
              {draft.media && draft.media.length > 0 && (
                <Box mt={4}>
                  <Text fontSize="12px" color="fg.muted" mb={2}>
                    Attached Media ({draft.media.length}):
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
                              <Box as="img" src={m.url} alt={m.label || "Media"} w="full" h="full" objectFit="cover" />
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
                              {m.type === "video" ? "Video" : "Image"}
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
                                Main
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
                                title="Set as primary image"
                              >
                                <Star size={11} style={{ marginRight: 3 }} />
                                Set Main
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
                              title="Remove media"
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

            {/* PRODUCT CORE INFO */}
            <TextField
              label="Product Name"
              value={draft.name}
              onChange={(e) => set("name", e.target.value)}
              error={errors.name}
              placeholder="e.g. Gelato #41, Wedding Cake"
            />
            <TextField
              label="Strain / Genetics (or Scientific / Sub-label)"
              value={draft.latin}
              onChange={(e) => set("latin", e.target.value)}
              placeholder="e.g. Sunset Sherbet x Thin Mint GSC"
            />

            <Grid templateColumns="1fr 1fr" gap={4}>
              <SelectField
                label="Category"
                value={draft.category}
                onChange={(v) => set("category", v)}
                options={categories.map((c) => ({ value: c, label: c }))}
              />
              <SelectField label="Strain Type" value={draft.kind} onChange={(v) => set("kind", v)} options={kinds} />
            </Grid>

            <Grid templateColumns="1fr 1fr" gap={4}>
              <TextField
                label="Price ($)"
                type="number"
                min={0}
                value={draft.price || ""}
                onChange={(e) => set("price", Number(e.target.value))}
                error={errors.price}
              />
              <TextField
                label="Original Price ($ - optional)"
                type="number"
                min={0}
                value={draft.comparePrice ?? ""}
                onChange={(e) => set("comparePrice", e.target.value ? Number(e.target.value) : undefined)}
              />
              <TextField
                label="Available Stock"
                type="number"
                min={0}
                value={draft.stock}
                onChange={(e) => set("stock", Number(e.target.value))}
                error={errors.stock}
              />
              <TextField
                label="Unit / Weight (e.g. 3.5 g, 1 g, 100 mg)"
                value={draft.weight}
                onChange={(e) => set("weight", e.target.value)}
              />
            </Grid>

            <Grid templateColumns="1fr 1fr" gap={4}>
              <SelectField
                label="Status"
                value={draft.status}
                onChange={(v) => set("status", v)}
                options={[
                  { value: "Actif", label: "Active (Visible in store)" },
                  { value: "Brouillon", label: "Draft (Hidden)" },
                ]}
              />
              <TextField
                label="Badge (optional)"
                value={draft.badge ?? ""}
                placeholder="Top Shelf, Staff Pick, New Drop..."
                onChange={(e) => set("badge", e.target.value || undefined)}
              />
            </Grid>

            <TextField
              label="Primary Image URL (or upload above)"
              value={draft.image || ""}
              placeholder="https://..."
              onChange={(e) => set("image", e.target.value)}
            />

            <TextField
              label="Origin / Cultivation Region"
              value={draft.origin}
              onChange={(e) => set("origin", e.target.value)}
              placeholder="e.g. Humboldt County, California"
            />
            <TextField
              label="Tagline / Short Hook"
              value={draft.tagline}
              onChange={(e) => set("tagline", e.target.value)}
              placeholder="e.g. Creamy berry terpenes with a powerful euphoric body buzz"
            />
            <AreaField
              label="Detailed Description"
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Aroma profile, cannabinoid percentage, effects, and cure details..."
            />
            <AreaField
              label="Effects & Terpene Profile"
              value={draft.preparation}
              onChange={(e) => set("preparation", e.target.value)}
              placeholder="Limonene, Caryophyllene, Myrcene | Euphoric, Relaxed, Creative"
            />
            <AreaField
              label="Legal Warning & Precautions"
              value={draft.precautions}
              onChange={(e) => set("precautions", e.target.value)}
              hint="Mandatory compliance warning displayed on the product page."
            />
          </Flex>
        )}
      </Modal>

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        open={!!deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirm={confirmDelete}
        title="Delete Product"
        message={`Are you sure you want to permanently delete "${deletingProduct?.name}" from your dispensary?`}
        confirmLabel="Confirm Delete"
      />
    </>
  );
}
