"use client";
import { useMemo, useState } from "react";
import { Box, Flex, Input, Text, HStack } from "@chakra-ui/react";
import { Eye, Truck, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Btn } from "@/components/ui/Btn";
import { DataTable } from "@/components/ui/DataTable";
import { SelectField } from "@/components/ui/Fields";
import { Modal } from "@/components/ui/Modal";
import { TabBar } from "@/components/ui/TabBar";
import { StatusTag, Tag } from "@/components/ui/Tag";
import { ShimmerTable } from "@/components/ui/Shimmer";
import { ReassuringError } from "@/components/ui/ReassuringError";
import { dateLong, dateShort, price } from "@/lib/format";
import { useStore } from "@/store/StoreProvider";

const statuses = ["À préparer", "Expédiée", "Livrée", "Annulée"];

export default function OrdersPage() {
  const { orders, users, products, loading, error, refetch, setOrderStatus } = useStore();
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);

  const userOf = (id) => users.find((u) => u.id === id);

  const rows = useMemo(
    () =>
      orders.filter((o) => {
        if (filter !== "all" && o.status !== filter) return false;
        if (!q.trim()) return true;
        const s = q.trim().toLowerCase();
        return (
          o.id.toLowerCase().includes(s) ||
          (users.find((u) => u.id === o.userId)?.name.toLowerCase().includes(s) ?? false)
        );
      }),
    [orders, filter, q, users]
  );

  const open = orders.find((o) => o.id === openId);
  const count = (st) => (st === "all" ? orders.length : orders.filter((o) => o.status === st).length);

  if (loading && !orders.length) {
    return (
      <>
        <PageHeader title="Commandes" description="Chargement sécurisé des commandes..." />
        <ShimmerTable rows={6} cols={7} />
      </>
    );
  }

  if (error && !orders.length) {
    return (
      <>
        <PageHeader title="Commandes" description="Suivez, préparez et expédiez les commandes des membres." />
        <ReassuringError message={error} onRetry={refetch} />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Commandes" description="Suivez, préparez et expédiez les commandes des membres." />
      <Flex direction={{ base: "column", md: "row" }} gap={4} justify="space-between" align={{ md: "end" }} mb={5}>
        <Box flex={1} minW={0}>
          <TabBar
            value={filter}
            onChange={setFilter}
            items={[
              { value: "all", label: "Toutes", count: count("all") },
              ...statuses.map((s) => ({ value: s, label: s, count: count(s) })),
            ]}
          />
        </Box>
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="N° de commande ou client"
          aria-label="Filtrer les commandes"
          h="42px"
          maxW={{ md: "280px" }}
          bg="bg.subtle"
          borderColor="border.emphasized"
          _focusVisible={{
            borderColor: "gold.500",
            boxShadow: "0 0 0 1px {colors.gold.500}",
            outline: "none",
          }}
        />
      </Flex>

      <DataTable
        rows={rows}
        rowKey={(o) => o.id}
        onRowClick={(o) => setOpenId(o.id)}
        empty="Aucune commande ne correspond à ce filtre."
        columns={[
          {
            key: "id",
            header: "Commande",
            render: (o) => (
              <Text fontWeight="600" color="gold.300">
                {o.orderNumber || o.id}
              </Text>
            ),
          },
          { key: "date", header: "Date", render: (o) => dateShort(o.date || o.createdAt), hideBelow: "md" },
          { key: "client", header: "Client", render: (o) => userOf(o.userId)?.name ?? o.name ?? "Client invité" },
          {
            key: "pay",
            header: "Paiement",
            render: (o) => (
              <Tag tone={o.paid ? "success" : "gold"}>{o.paid ? "Payée" : "À encaisser"}</Tag>
            ),
            hideBelow: "lg",
          },
          { key: "status", header: "Statut", render: (o) => <StatusTag status={o.status} /> },
          { key: "total", header: "Total", align: "right", render: (o) => price(o.total) },
          {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (o) => (
              <HStack gap={1.5} justify="flex-end" onClick={(e) => e.stopPropagation()}>
                <Btn
                  look="quiet"
                  h="32px"
                  px={2.5}
                  fontSize="12px"
                  onClick={() => setOpenId(o.id)}
                  title="Consulter les détails"
                >
                  <Eye size={13} style={{ marginRight: 4 }} />
                  Détails
                </Btn>
                {o.status === "À préparer" && (
                  <Btn
                    look="outline"
                    h="32px"
                    px={2.5}
                    fontSize="11px"
                    onClick={() => setOrderStatus(o.id, "Expédiée")}
                    title="Marquer comme expédiée"
                  >
                    <Truck size={13} style={{ marginRight: 4 }} />
                    Expédier
                  </Btn>
                )}
                {o.status === "Expédiée" && (
                  <Btn
                    look="outline"
                    h="32px"
                    px={2.5}
                    fontSize="11px"
                    onClick={() => setOrderStatus(o.id, "Livrée")}
                    title="Marquer comme livrée"
                  >
                    <CheckCircle2 size={13} style={{ marginRight: 4 }} />
                    Livrer
                  </Btn>
                )}
              </HStack>
            ),
          },
        ]}
      />

      {/* MODAL CLASSIQUE DE GESTION DE COMMANDE */}
      <Modal
        open={!!open}
        onClose={() => setOpenId(null)}
        maxW="600px"
        title={open ? `Commande ${open.orderNumber || open.id}` : ""}
        subtitle={open ? dateLong(open.date || open.createdAt) : undefined}
        footer={
          open && (
            <Flex w="full" justify="space-between" align="center" gap={3}>
              <Btn look="outline" onClick={() => setOpenId(null)}>
                Fermer
              </Btn>
              {open.status === "À préparer" ? (
                <Btn
                  onClick={() => {
                    setOrderStatus(open.id, "Expédiée");
                    setOpenId(null);
                  }}
                >
                  <Truck size={15} style={{ marginRight: 6 }} />
                  Marquer comme expédiée
                </Btn>
              ) : open.status === "Expédiée" ? (
                <Btn
                  onClick={() => {
                    setOrderStatus(open.id, "Livrée");
                    setOpenId(null);
                  }}
                >
                  <CheckCircle2 size={15} style={{ marginRight: 6 }} />
                  Marquer comme livrée
                </Btn>
              ) : null}
            </Flex>
          )
        }
      >
        {open && (
          <Flex direction="column" gap={6}>
            <SelectField
              label="Statut de la commande"
              value={open.status}
              onChange={(v) => setOrderStatus(open.id, v)}
              options={statuses.map((s) => ({ value: s, label: s }))}
            />

            <Box p={4} borderRadius="lg" bg="bg.panel" borderWidth="1px" borderColor="border">
              <Text fontSize="12px" fontWeight="600" textTransform="uppercase" letterSpacing="0.08em" color="gold.400" mb={2}>
                Coordonnées de livraison
              </Text>
              <Text fontWeight="600" fontSize="15px">{userOf(open.userId)?.name ?? open.name ?? "Client"}</Text>
              <Text fontSize="sm" color="fg.muted">{userOf(open.userId)?.phone ?? open.phone}</Text>
              <Text fontSize="sm" color="fg.muted">{open.address}, {open.city}</Text>
            </Box>

            <Box>
              <Text fontSize="12px" fontWeight="600" textTransform="uppercase" letterSpacing="0.08em" color="gold.400" mb={3}>
                Articles commandés
              </Text>
              <Box borderWidth="1px" borderColor="border" borderRadius="lg" overflow="hidden">
                {open.lines && open.lines.length > 0
                  ? open.lines.map((l, i) => (
                      <Flex key={l.productId || i} justify="space-between" p={3} borderTopWidth={i ? "1px" : 0} borderColor="border" fontSize="sm">
                        <Text>
                          {products.find((p) => p.id === l.productId)?.name ?? "Plante médicinale"} × {l.qty}
                        </Text>
                        <Text fontWeight="600">{price(l.price * l.qty)}</Text>
                      </Flex>
                    ))
                  : open.items
                  ? open.items.map((it, i) => (
                      <Flex key={it.id || i} justify="space-between" p={3} borderTopWidth={i ? "1px" : 0} borderColor="border" fontSize="sm">
                        <Text>
                          {it.product?.name ?? "Plante médicinale"} × {it.qty}
                        </Text>
                        <Text fontWeight="600">{price(it.price * it.qty)}</Text>
                      </Flex>
                    ))
                  : null}
              </Box>
            </Box>

            <Flex direction="column" gap={2} fontSize="sm" pt={4} borderTopWidth="1px" borderColor="border">
              <Flex justify="space-between">
                <Text color="fg.muted">Sous-total</Text>
                <Text>{price(open.subtotal)}</Text>
              </Flex>
              {open.discount > 0 && (
                <Flex justify="space-between">
                  <Text color="fg.muted">Remise {open.promoCode ? `(${open.promoCode})` : ""}</Text>
                  <Text color="#86CFA2">− {price(open.discount)}</Text>
                </Flex>
              )}
              <Flex justify="space-between">
                <Text color="fg.muted">Livraison</Text>
                <Text>{open.shipping ? price(open.shipping) : "Offerte"}</Text>
              </Flex>
              <Flex justify="space-between" fontWeight="700" fontSize="16px" pt={2} borderTopWidth="1px" borderColor="border.subtle">
                <Text>Total</Text>
                <Text color="gold.300">{price(open.total)}</Text>
              </Flex>
              <Flex justify="space-between" pt={2}>
                <Text color="fg.muted">Mode de paiement</Text>
                <Text>{open.payment}</Text>
              </Flex>
            </Flex>
          </Flex>
        )}
      </Modal>
    </>
  );
}
