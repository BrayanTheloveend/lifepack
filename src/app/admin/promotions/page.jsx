"use client";
import { useState } from "react";
import { Flex, Grid, Text, HStack } from "@chakra-ui/react";
import { Pencil, Trash2, Plus } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Btn } from "@/components/ui/Btn";
import { DataTable } from "@/components/ui/DataTable";
import { SelectField, TextField } from "@/components/ui/Fields";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { Tag } from "@/components/ui/Tag";
import { Toggle } from "@/components/ui/Toggle";
import { ShimmerTable } from "@/components/ui/Shimmer";
import { ReassuringError } from "@/components/ui/ReassuringError";
import { dateLong, price } from "@/lib/format";
import { useStore } from "@/store/StoreProvider";

const blank = () => ({
  id: `pr${Date.now()}`,
  code: "",
  label: "",
  type: "percent",
  value: 10,
  minSubtotal: 0,
  uses: 0,
  expiresAt: "2027-03-31",
  active: false,
});

const valueText = (p) =>
  p.type === "percent" ? `${p.value} %` : p.type === "fixed" ? price(p.value) : "Livraison offerte";

export default function PromotionsPage() {
  const { promotions, loading, error, refetch, upsertPromotion, deletePromotion } = useStore();
  const [draft, setDraft] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [errors, setErrors] = useState({});
  const [deletingPromo, setDeletingPromo] = useState(null);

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
    const code = draft.code.trim().toUpperCase();
    if (!code) err.code = "Saisissez un code, par exemple BIENVENUE10.";
    else if (promotions.some((p) => p.code === code && p.id !== draft.id))
      err.code = "Ce code existe déjà.";
    if (!draft.label.trim()) err.label = "Décrivez l'offre telle que le client la verra.";
    if (draft.type === "percent" && (draft.value <= 0 || draft.value > 100))
      err.value = "Indiquez un pourcentage entre 1 et 100.";
    if (draft.type === "fixed" && draft.value <= 0)
      err.value = "Indiquez un montant supérieur à 0.";
    setErrors(err);
    if (Object.keys(err).length) return;
    upsertPromotion({ ...draft, code });
    close();
  };

  const confirmDelete = () => {
    if (deletingPromo) {
      deletePromotion(deletingPromo.id);
      setDeletingPromo(null);
    }
  };

  const expired = (p) => new Date(p.expiresAt).getTime() < Date.UTC(2026, 10, 24);

  if (loading && !promotions.length) {
    return (
      <>
        <PageHeader title="Promotions" description="Chargement sécurisé des offres..." />
        <ShimmerTable rows={5} cols={7} />
      </>
    );
  }

  if (error && !promotions.length) {
    return (
      <>
        <PageHeader title="Promotions" description="Créez des codes promotionnels et suivez leur utilisation." />
        <ReassuringError message={error} onRetry={refetch} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Promotions"
        description="Créez des codes promotionnels et suivez leur utilisation."
        actions={
          <Btn onClick={() => edit(blank(), true)}>
            <Plus size={16} style={{ marginRight: 6 }} />
            Créer une promotion
          </Btn>
        }
      />

      <DataTable
        rows={promotions}
        rowKey={(p) => p.id}
        onRowClick={(p) => edit(p)}
        columns={[
          {
            key: "code",
            header: "Code",
            render: (p) => (
              <>
                <Text fontWeight="600" letterSpacing="0.08em" color="gold.300">
                  {p.code}
                </Text>
                <Text fontSize="13px" color="fg.subtle">
                  {p.label}
                </Text>
              </>
            ),
          },
          { key: "value", header: "Avantage", render: valueText, hideBelow: "md" },
          {
            key: "min",
            header: "Minimum",
            render: (p) => (p.minSubtotal ? price(p.minSubtotal) : "Aucun"),
            hideBelow: "lg",
          },
          {
            key: "uses",
            header: "Utilisations",
            render: (p) => `${p.uses}${p.limit ? ` / ${p.limit}` : ""}`,
            hideBelow: "md",
          },
          {
            key: "exp",
            header: "Expire le",
            render: (p) => (expired(p) ? <Tag tone="danger">Expirée</Tag> : dateLong(p.expiresAt)),
            hideBelow: "lg",
          },
          {
            key: "active",
            header: "Active",
            render: (p) => (
              <Toggle
                on={p.active}
                label={`Activer ${p.code}`}
                onChange={(v) => upsertPromotion({ ...p, active: v })}
              />
            ),
          },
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
                  title="Modifier l'offre"
                >
                  <Pencil size={13} style={{ marginRight: 4 }} />
                  Modifier
                </Btn>
                <Btn
                  look="danger"
                  h="32px"
                  px={2.5}
                  fontSize="12px"
                  onClick={() => setDeletingPromo(p)}
                  title="Supprimer la promotion"
                >
                  <Trash2 size={13} />
                </Btn>
              </HStack>
            ),
          },
        ]}
      />

      {/* MODAL CLASSIQUE DE PROMOTION */}
      <Modal
        open={!!draft}
        onClose={close}
        maxW="580px"
        title={isNew ? "Nouvelle promotion" : draft?.code || "Modifier la promotion"}
        footer={
          draft && (
            <Flex w="full" justify="space-between" gap={3}>
              {!isNew ? (
                <Btn
                  look="danger"
                  onClick={() => {
                    const target = draft;
                    close();
                    setDeletingPromo(target);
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
            <TextField
              label="Code promo"
              value={draft.code}
              placeholder="BIENVENUE10"
              onChange={(e) => set("code", e.target.value.toUpperCase())}
              error={errors.code}
            />
            <TextField
              label="Description visible par le client"
              value={draft.label}
              placeholder="10 % sur votre première commande"
              onChange={(e) => set("label", e.target.value)}
              error={errors.label}
            />
            <Grid templateColumns="1fr 1fr" gap={4}>
              <SelectField
                label="Type"
                value={draft.type}
                onChange={(v) => set("type", v)}
                options={[
                  { value: "percent", label: "Pourcentage" },
                  { value: "fixed", label: "Montant fixe" },
                  { value: "shipping", label: "Livraison offerte" },
                ]}
              />
              {draft.type !== "shipping" && (
                <TextField
                  label={draft.type === "percent" ? "Réduction (%)" : "Montant ($)"}
                  type="number"
                  min={0}
                  value={draft.value || ""}
                  onChange={(e) => set("value", Number(e.target.value))}
                  error={errors.value}
                />
              )}
            </Grid>
            <Grid templateColumns="1fr 1fr" gap={4}>
              <TextField
                label="Montant minimum d'achat ($)"
                type="number"
                min={0}
                value={draft.minSubtotal || ""}
                onChange={(e) => set("minSubtotal", Number(e.target.value))}
              />
              <TextField
                label="Date d'expiration"
                type="date"
                value={draft.expiresAt}
                onChange={(e) => set("expiresAt", e.target.value)}
              />
            </Grid>

            <Flex
              justify="space-between"
              align="center"
              p={4}
              borderWidth="1px"
              borderColor={draft.active ? "gold.500/40" : "border"}
              borderRadius="sm"
              bg={draft.active ? "rgba(200, 162, 74, 0.05)" : "bg.subtle"}
              transition="all .2s"
            >
              <Box>
                <Text fontWeight="600" fontSize="sm">
                  {draft.active ? "Promotion activée" : "Promotion désactivée"}
                </Text>
                <Text fontSize="xs" color="fg.muted">
                  {draft.active
                    ? "Les clients peuvent actuellement utiliser ce code au panier et au checkout."
                    : "Ce code est inactif et ne peut pas être utilisé par les clients."}
                </Text>
              </Box>
              <Toggle
                on={Boolean(draft.active)}
                label="Statut d'activation"
                onChange={(v) => set("active", v)}
              />
            </Flex>
          </Flex>
        )}
      </Modal>

      {/* DIALOG DE CONFIRMATION DE SUPPRESSION */}
      <ConfirmModal
        open={!!deletingPromo}
        onClose={() => setDeletingPromo(null)}
        onConfirm={confirmDelete}
        title="Supprimer la promotion"
        message={`Voulez-vous vraiment supprimer l'offre promotionnelle "${deletingPromo?.code}" ?`}
        confirmLabel="Confirmer la suppression"
      />
    </>
  );
}
