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
  active: true,
});

const valueText = (p) =>
  p.type === "percent" ? `${p.value}%` : p.type === "fixed" ? price(p.value) : "Free Shipping";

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
    if (!code) err.code = "Please enter a code, e.g. WELCOME10.";
    else if (promotions.some((p) => p.code === code && p.id !== draft.id))
      err.code = "This promo code already exists.";
    if (!draft.label.trim()) err.label = "Please enter a customer-facing description.";
    if (draft.type === "percent" && (draft.value <= 0 || draft.value > 100))
      err.value = "Enter a percentage between 1 and 100.";
    if (draft.type === "fixed" && draft.value <= 0)
      err.value = "Enter an amount greater than 0.";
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

  const expired = (p) => new Date(p.expiresAt).getTime() < Date.now();

  if (loading && !promotions.length) {
    return (
      <>
        <PageHeader title="Promotions" description="Loading promotions..." />
        <ShimmerTable rows={5} cols={7} />
      </>
    );
  }

  if (error && !promotions.length) {
    return (
      <>
        <PageHeader title="Promotions" description="Create promo codes and track customer redemptions." />
        <ReassuringError message={error} onRetry={refetch} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Promotions"
        description="Create discount codes and monitor customer redemptions."
        actions={
          <Btn onClick={() => edit(blank(), true)}>
            <Plus size={16} style={{ marginRight: 6 }} />
            Create Promo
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
                <Text fontWeight="600" letterSpacing="0.08em" color="gold.500">
                  {p.code}
                </Text>
                <Text fontSize="13px" color="fg.subtle">
                  {p.label}
                </Text>
              </>
            ),
          },
          { key: "value", header: "Benefit", render: valueText, hideBelow: "md" },
          {
            key: "min",
            header: "Minimum",
            render: (p) => (p.minSubtotal ? price(p.minSubtotal) : "None"),
            hideBelow: "lg",
          },
          {
            key: "uses",
            header: "Uses",
            render: (p) => `${p.uses}${p.limit ? ` / ${p.limit}` : ""}`,
            hideBelow: "md",
          },
          {
            key: "exp",
            header: "Expires",
            render: (p) => (expired(p) ? <Tag tone="danger">Expired</Tag> : dateLong(p.expiresAt)),
            hideBelow: "lg",
          },
          {
            key: "active",
            header: "Active",
            render: (p) => (
              <Toggle
                on={p.active}
                label={`Activate ${p.code}`}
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
                  title="Edit promo"
                >
                  <Pencil size={13} style={{ marginRight: 4 }} />
                  Edit
                </Btn>
                <Btn
                  look="danger"
                  h="32px"
                  px={2.5}
                  fontSize="12px"
                  onClick={() => setDeletingPromo(p)}
                  title="Delete promo"
                >
                  <Trash2 size={13} />
                </Btn>
              </HStack>
            ),
          },
        ]}
      />

      {/* PROMO EDIT / CREATE MODAL */}
      <Modal
        open={!!draft}
        onClose={close}
        maxW="580px"
        title={isNew ? "New Promotion" : draft?.code || "Edit Promotion"}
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
                  Delete
                </Btn>
              ) : (
                <span />
              )}
              <Flex gap={2}>
                <Btn look="outline" onClick={close}>
                  Cancel
                </Btn>
                <Btn onClick={save}>Save Promotion</Btn>
              </Flex>
            </Flex>
          )
        }
      >
        {draft && (
          <Flex direction="column" gap={5}>
            <TextField
              label="Promo Code"
              value={draft.code}
              placeholder="e.g. CANNABIS20"
              onChange={(e) => set("code", e.target.value.toUpperCase())}
              error={errors.code}
            />
            <TextField
              label="Customer-Facing Description"
              value={draft.label}
              placeholder="20% off all craft flowers"
              onChange={(e) => set("label", e.target.value)}
              error={errors.label}
            />
            <Grid templateColumns="1fr 1fr" gap={4}>
              <SelectField
                label="Type"
                value={draft.type}
                onChange={(v) => set("type", v)}
                options={[
                  { value: "percent", label: "Percentage (%)" },
                  { value: "fixed", label: "Fixed Amount ($)" },
                  { value: "shipping", label: "Free Shipping" },
                ]}
              />
              {draft.type !== "shipping" && (
                <TextField
                  label={draft.type === "percent" ? "Discount Percentage (%)" : "Discount Amount ($)"}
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
                label="Minimum Purchase ($)"
                type="number"
                min={0}
                value={draft.minSubtotal || ""}
                onChange={(e) => set("minSubtotal", Number(e.target.value))}
              />
              <TextField
                label="Expiration Date"
                type="date"
                value={draft.expiresAt ? draft.expiresAt.split("T")[0] : ""}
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
                  {draft.active ? "Promotion Active" : "Promotion Inactive"}
                </Text>
                <Text fontSize="xs" color="fg.muted">
                  {draft.active
                    ? "Customers can currently redeem this code during checkout."
                    : "This promo is currently paused and cannot be redeemed."}
                </Text>
              </Box>
              <Toggle
                on={Boolean(draft.active)}
                label="Activation status"
                onChange={(v) => set("active", v)}
              />
            </Flex>
          </Flex>
        )}
      </Modal>

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        open={!!deletingPromo}
        onClose={() => setDeletingPromo(null)}
        onConfirm={confirmDelete}
        title="Delete Promotion"
        message={`Are you sure you want to delete promo code "${deletingPromo?.code}"?`}
        confirmLabel="Confirm Delete"
      />
    </>
  );
}
