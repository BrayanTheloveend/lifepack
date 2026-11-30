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

const statusList = [
  { value: "À préparer", label: "Processing" },
  { value: "Expédiée", label: "Shipped" },
  { value: "Livrée", label: "Delivered" },
  { value: "Annulée", label: "Cancelled" },
];

export default function OrdersPage() {
  const { orders, users, products, loading, error, refetch, setOrderStatus } = useStore();
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);

  const userOf = (id) => users.find((u) => u.id === id);

  const rows = useMemo(
    () =>
      orders.filter((o) => {
        if (filter !== "all") {
          const matchDirect = o.status === filter;
          const matchFrench =
            (filter === "Processing" && o.status === "À préparer") ||
            (filter === "Shipped" && o.status === "Expédiée") ||
            (filter === "Delivered" && o.status === "Livrée") ||
            (filter === "Cancelled" && o.status === "Annulée") ||
            (filter === "À préparer" && o.status === "Processing") ||
            (filter === "Expédiée" && o.status === "Shipped") ||
            (filter === "Livrée" && o.status === "Delivered") ||
            (filter === "Annulée" && o.status === "Cancelled");
          if (!matchDirect && !matchFrench) return false;
        }
        if (!q.trim()) return true;
        const s = q.trim().toLowerCase();
        return (
          o.id.toLowerCase().includes(s) ||
          (o.name && o.name.toLowerCase().includes(s)) ||
          (users.find((u) => u.id === o.userId)?.name.toLowerCase().includes(s) ?? false)
        );
      }),
    [orders, filter, q, users]
  );

  const open = orders.find((o) => o.id === openId);
  const count = (st) => {
    if (st === "all") return orders.length;
    return orders.filter(
      (o) =>
        o.status === st ||
        (st === "À préparer" && o.status === "Processing") ||
        (st === "Processing" && o.status === "À préparer") ||
        (st === "Expédiée" && o.status === "Shipped") ||
        (st === "Shipped" && o.status === "Expédiée") ||
        (st === "Livrée" && o.status === "Delivered") ||
        (st === "Delivered" && o.status === "Livrée") ||
        (st === "Annulée" && o.status === "Cancelled") ||
        (st === "Cancelled" && o.status === "Annulée")
    ).length;
  };

  if (loading && !orders.length) {
    return (
      <>
        <PageHeader title="Orders" description="Loading orders..." />
        <ShimmerTable rows={6} cols={7} />
      </>
    );
  }

  if (error && !orders.length) {
    return (
      <>
        <PageHeader title="Orders" description="Track, fulfill, and ship customer orders." />
        <ReassuringError message={error} onRetry={refetch} />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Orders" description="Track, fulfill, and ship dispensary customer orders." />
      <Flex direction={{ base: "column", md: "row" }} gap={4} justify="space-between" align={{ md: "end" }} mb={5}>
        <Box flex={1} minW={0} overflowX="auto">
          <TabBar
            value={filter}
            onChange={setFilter}
            items={[
              { value: "all", label: "All Orders", count: count("all") },
              { value: "À préparer", label: "Processing", count: count("À préparer") },
              { value: "Expédiée", label: "Shipped", count: count("Expédiée") },
              { value: "Livrée", label: "Delivered", count: count("Livrée") },
              { value: "Annulée", label: "Cancelled", count: count("Annulée") },
            ]}
          />
        </Box>
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Order # or customer name"
          aria-label="Filter orders"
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
        empty="No orders match this filter."
        columns={[
          {
            key: "id",
            header: "Order #",
            render: (o) => (
              <Text fontWeight="600" color="gold.500">
                {o.orderNumber || o.id}
              </Text>
            ),
          },
          { key: "date", header: "Date", render: (o) => dateShort(o.date || o.createdAt), hideBelow: "md" },
          { key: "client", header: "Customer", render: (o) => userOf(o.userId)?.name ?? o.name ?? "Guest Customer" },
          {
            key: "pay",
            header: "Payment",
            render: (o) => (
              <Tag tone={o.paid ? "success" : "gold"}>{o.paid ? "Paid" : "Pending"}</Tag>
            ),
            hideBelow: "lg",
          },
          { key: "status", header: "Status", render: (o) => <StatusTag status={o.status} /> },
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
                  title="View order details"
                >
                  <Eye size={13} style={{ marginRight: 4 }} />
                  Details
                </Btn>
                {(o.status === "À préparer" || o.status === "Processing") && (
                  <Btn
                    look="outline"
                    h="32px"
                    px={2.5}
                    fontSize="11px"
                    onClick={() => setOrderStatus(o.id, "Expédiée")}
                    title="Mark as Shipped"
                  >
                    <Truck size={13} style={{ marginRight: 4 }} />
                    Ship
                  </Btn>
                )}
                {(o.status === "Expédiée" || o.status === "Shipped") && (
                  <Btn
                    look="outline"
                    h="32px"
                    px={2.5}
                    fontSize="11px"
                    onClick={() => setOrderStatus(o.id, "Livrée")}
                    title="Mark as Delivered"
                  >
                    <CheckCircle2 size={13} style={{ marginRight: 4 }} />
                    Deliver
                  </Btn>
                )}
              </HStack>
            ),
          },
        ]}
      />

      {/* ORDER DETAILS MODAL */}
      <Modal
        open={!!open}
        onClose={() => setOpenId(null)}
        maxW="600px"
        title={open ? `Order #${open.orderNumber || open.id}` : ""}
        subtitle={open ? dateLong(open.date || open.createdAt) : undefined}
        footer={
          open && (
            <Flex w="full" justify="space-between" align="center" gap={3}>
              <Btn look="outline" onClick={() => setOpenId(null)}>
                Close
              </Btn>
              {open.status === "À préparer" || open.status === "Processing" ? (
                <Btn
                  onClick={() => {
                    setOrderStatus(open.id, "Expédiée");
                    setOpenId(null);
                  }}
                >
                  <Truck size={15} style={{ marginRight: 6 }} />
                  Mark as Shipped
                </Btn>
              ) : open.status === "Expédiée" || open.status === "Shipped" ? (
                <Btn
                  onClick={() => {
                    setOrderStatus(open.id, "Livrée");
                    setOpenId(null);
                  }}
                >
                  <CheckCircle2 size={15} style={{ marginRight: 6 }} />
                  Mark as Delivered
                </Btn>
              ) : null}
            </Flex>
          )
        }
      >
        {open && (
          <Flex direction="column" gap={6}>
            <SelectField
              label="Order Status"
              value={open.status}
              onChange={(v) => setOrderStatus(open.id, v)}
              options={statusList.map((s) => ({ value: s.value, label: s.label }))}
            />

            <Box p={4} borderRadius="lg" bg="bg.panel" borderWidth="1px" borderColor="border">
              <Text fontSize="12px" fontWeight="600" textTransform="uppercase" letterSpacing="0.08em" color="gold.500" mb={2}>
                Shipping & Customer Details
              </Text>
              <Text fontWeight="600" fontSize="15px">
                {userOf(open.userId)?.name ?? open.name ?? "Customer"}
              </Text>
              <Text fontSize="sm" color="fg.muted">
                {userOf(open.userId)?.email ?? open.email}
              </Text>
              <Text fontSize="sm" color="fg.muted">
                {userOf(open.userId)?.phone ?? open.phone}
              </Text>
              <Text fontSize="sm" color="fg.muted">
                {open.address}, {open.city}
              </Text>
              {open.note && (
                <Text fontSize="xs" color="fg.subtle" mt={2} fontStyle="italic">
                  Note: {open.note}
                </Text>
              )}
            </Box>

            <Box>
              <Text fontSize="12px" fontWeight="600" textTransform="uppercase" letterSpacing="0.08em" color="gold.500" mb={3}>
                Ordered Items
              </Text>
              <Box borderWidth="1px" borderColor="border" borderRadius="lg" overflow="hidden">
                {open.lines && open.lines.length > 0
                  ? open.lines.map((l, i) => (
                      <Flex key={l.productId || i} justify="space-between" p={3} borderTopWidth={i ? "1px" : 0} borderColor="border" fontSize="sm">
                        <Text>
                          {products.find((p) => p.id === l.productId || p.slug === l.productId)?.name ?? "Product"} × {l.qty}
                        </Text>
                        <Text fontWeight="600">{price(l.price * l.qty)}</Text>
                      </Flex>
                    ))
                  : open.items
                  ? open.items.map((it, i) => (
                      <Flex key={it.id || i} justify="space-between" p={3} borderTopWidth={i ? "1px" : 0} borderColor="border" fontSize="sm">
                        <Text>
                          {it.product?.name ?? "Product"} × {it.qty}
                        </Text>
                        <Text fontWeight="600">{price(it.price * it.qty)}</Text>
                      </Flex>
                    ))
                  : null}
              </Box>
            </Box>

            <Flex direction="column" gap={2} fontSize="sm" pt={4} borderTopWidth="1px" borderColor="border">
              <Flex justify="space-between">
                <Text color="fg.muted">Subtotal</Text>
                <Text>{price(open.subtotal)}</Text>
              </Flex>
              {open.discount > 0 && (
                <Flex justify="space-between">
                  <Text color="fg.muted">Discount {open.promoCode ? `(${open.promoCode})` : ""}</Text>
                  <Text color="#86CFA2">− {price(open.discount)}</Text>
                </Flex>
              )}
              <Flex justify="space-between">
                <Text color="fg.muted">Shipping</Text>
                <Text>{open.shipping ? price(open.shipping) : "Free"}</Text>
              </Flex>
              <Flex justify="space-between" fontWeight="700" fontSize="16px" pt={2} borderTopWidth="1px" borderColor="border.subtle">
                <Text>Total</Text>
                <Text color="gold.500">{price(open.total)}</Text>
              </Flex>
              <Flex justify="space-between" pt={2}>
                <Text color="fg.muted">Payment Method</Text>
                <Text fontWeight="600">{open.payment}</Text>
              </Flex>
            </Flex>
          </Flex>
        )}
      </Modal>
    </>
  );
}
