"use client";
import { useState } from "react";
import { Box, Flex, Grid, Text, HStack } from "@chakra-ui/react";
import { Pencil, Trash2, Plus } from "lucide-react";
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
});

export default function ProductsPage() {
  const { products, loading, error, refetch, upsertProduct, deleteProduct } = useStore();
  const [draft, setDraft] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [errors, setErrors] = useState({});
  const [deletingProduct, setDeletingProduct] = useState(null);

  const edit = (p, fresh = false) => {
    setDraft({ ...p });
    setIsNew(fresh);
    setErrors({});
  };
  const close = () => setDraft(null);
  const set = (k, v) => setDraft((d) => (d ? { ...d, [k]: v } : d));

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
        maxW="640px"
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
          <Flex direction="column" gap={5}>
            <TextField label="Nom" value={draft.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
            <TextField label="Nom scientifique" value={draft.latin} onChange={(e) => set("latin", e.target.value)} />
            <Grid templateColumns="1fr 1fr" gap={4}>
              <SelectField
                label="Catégorie"
                value={draft.category}
                onChange={(v) => set("category", v)}
                options={categories.map((c) => ({ value: c, label: c }))}
              />
              <SelectField label="Illustration" value={draft.kind} onChange={(v) => set("kind", v)} options={kinds} />
            </Grid>
            <Grid templateColumns="1fr 1fr" gap={4}>
              <TextField
                label="Prix (€)"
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
                label="Stock"
                type="number"
                min={0}
                value={draft.stock}
                onChange={(e) => set("stock", Number(e.target.value))}
                error={errors.stock}
              />
              <TextField label="Conditionnement" value={draft.weight} onChange={(e) => set("weight", e.target.value)} />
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
                placeholder="Nouveau"
                onChange={(e) => set("badge", e.target.value || undefined)}
              />
            </Grid>
            <TextField label="Origine" value={draft.origin} onChange={(e) => set("origin", e.target.value)} />
            <TextField label="Phrase d'accroche" value={draft.tagline} onChange={(e) => set("tagline", e.target.value)} />
            <AreaField label="Description" value={draft.description} onChange={(e) => set("description", e.target.value)} />
            <AreaField label="Préparation" value={draft.preparation} onChange={(e) => set("preparation", e.target.value)} />
            <AreaField
              label="Précautions d'emploi"
              value={draft.precautions}
              onChange={(e) => set("precautions", e.target.value)}
              hint="Toujours renseigner une précaution : elle s'affiche sur la fiche produit."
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
