"use client";
import { useMemo } from "react";
import NextLink from "next/link";
import { Box, Flex, Grid, Heading, Text } from "@chakra-ui/react";
import { PageHeader } from "@/components/admin/PageHeader";
import { SalesChart } from "@/components/admin/SalesChart";
import { StatCard } from "@/components/admin/StatCard";
import { DataTable } from "@/components/ui/DataTable";
import { StatusTag } from "@/components/ui/Tag";
import { ShimmerStatsGrid, ShimmerTable } from "@/components/ui/Shimmer";
import { ReassuringError } from "@/components/ui/ReassuringError";
import { DAY_MS, DEMO_NOW, dateShort, num, price } from "@/lib/format";
import { useStore } from "@/store/StoreProvider";

const pct = (cur, prev) => (prev === 0 ? (cur > 0 ? 100 : 0) : ((cur - prev) / prev) * 100);

export default function AdminHome() {
  const { orders, users, products, loading, error, refetch } = useStore();

  const s = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "Annulée" && o.status !== "Cancelled");
    const inRange = (l, from, to) =>
      l.filter((o) => {
        const t = new Date(o.date || o.createdAt).getTime();
        return t > DEMO_NOW - to * DAY_MS && t <= DEMO_NOW - from * DAY_MS;
      });
    const cur = inRange(valid, 0, 15);
    const prev = inRange(valid, 15, 30);
    const sum = (l) => l.reduce((a, o) => a + o.total, 0);
    const members = (from, to) =>
      users.filter((u) => {
        const t = new Date(u.joinedAt || u.createdAt).getTime();
        return t > DEMO_NOW - to * DAY_MS && t <= DEMO_NOW - from * DAY_MS;
      }).length;

    const chart = Array.from({ length: 14 }, (_, i) => {
      const day = 13 - i;
      const start = DEMO_NOW - (day + 1) * DAY_MS;
      const end = DEMO_NOW - day * DAY_MS;
      const value = valid
        .filter((o) => {
          const t = new Date(o.date || o.createdAt).getTime();
          return t > start && t <= end;
        })
        .reduce((a, o) => a + o.total, 0);
      return { label: dateShort(new Date(end).toISOString()), value };
    });

    const sold = new Map();
    valid.forEach((o) => {
      if (o.lines) {
        o.lines.forEach((l) => sold.set(l.productId, (sold.get(l.productId) ?? 0) + l.qty));
      } else if (o.items) {
        o.items.forEach((it) => sold.set(it.productId, (sold.get(it.productId) ?? 0) + it.qty));
      }
    });

    const top = [...sold.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, qty]) => ({
        product: products.find((p) => p.id === id || p.slug === id),
        qty,
      }))
      .filter((x) => x.product);

    return {
      revenue: sum(cur) || sum(valid),
      revenueDelta: pct(sum(cur), sum(prev)),
      count: cur.length || valid.length,
      countDelta: pct(cur.length, prev.length),
      avg: valid.length ? sum(valid) / valid.length : 0,
      members: members(0, 15) || users.length,
      membersDelta: pct(members(0, 15), members(15, 30)),
      chart,
      top,
      todo: orders.filter((o) => o.status === "À préparer" || o.status === "Processing" || o.status === "Pending").length,
      low: products.filter((p) => (p.status === "Actif" || p.status === "Active") && p.stock <= 10),
    };
  }, [orders, users, products]);

  const recent = orders.slice(0, 6);
  const userName = (id, fallback) => users.find((u) => u.id === id)?.name ?? fallback ?? "Guest Customer";

  if (loading && !products.length && !orders.length) {
    return (
      <>
        <PageHeader title="Dashboard" description="Syncing dispensary metrics..." />
        <ShimmerStatsGrid count={4} />
        <Grid templateColumns={{ base: "1fr", xl: "minmax(0,2fr) minmax(0,1fr)" }} gap={6} mb={8}>
          <ShimmerTable rows={5} cols={4} />
          <ShimmerTable rows={5} cols={2} />
        </Grid>
      </>
    );
  }

  if (error && !products.length && !orders.length) {
    return (
      <>
        <PageHeader title="Dashboard" description="Dispensary performance overview." />
        <ReassuringError message={error} onRetry={refetch} />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Dashboard" description="Dispensary performance overview and live sales metrics." />

      <Grid templateColumns={{ base: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" }} gap={4} mb={8}>
        <StatCard label="Total Revenue" value={price(s.revenue)} delta={s.revenueDelta} />
        <StatCard label="Orders" value={num(s.count)} delta={s.countDelta} />
        <StatCard label="Average Order Value" value={price(s.avg)} note="Completed orders" />
        <StatCard label="Registered Members" value={num(s.members)} delta={s.membersDelta} />
      </Grid>

      <Grid templateColumns={{ base: "1fr", xl: "minmax(0,2fr) minmax(0,1fr)" }} gap={4} mb={8}>
        <Box borderWidth="1px" borderColor="border" bg="bg.panel" borderRadius="lg" p={6} boxShadow="0 2px 10px rgba(0,0,0,0.03)">
          <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="22px" mb={4} color="fg">
            Sales (Past 14 Days)
          </Heading>
          <SalesChart data={s.chart} />
        </Box>
        <Box borderWidth="1px" borderColor="border" bg="bg.panel" borderRadius="lg" p={6} boxShadow="0 2px 10px rgba(0,0,0,0.03)">
          <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="22px" mb={4} color="fg">
            Action Required
          </Heading>
          <Flex direction="column" gap={3} fontSize="sm">
            <Flex justify="space-between">
              <Text color="fg.muted">Orders to fulfill</Text>
              <Text fontWeight="700" color="fg">
                {s.todo}
              </Text>
            </Flex>
            <Flex justify="space-between">
              <Text color="fg.muted">Low stock alerts</Text>
              <Text fontWeight="700" color="fg">
                {s.low.length}
              </Text>
            </Flex>
          </Flex>
          {s.low.length > 0 && (
            <Box mt={4} pt={4} borderTopWidth="1px" borderColor="border">
              {s.low.slice(0, 4).map((p) => (
                <Flex key={p.id} justify="space-between" fontSize="sm" py={1.5}>
                  <Text color="fg" fontWeight="500">
                    {p.name}
                  </Text>
                  <Text color={p.stock === 0 ? "#DC2626" : "#B87A04"} fontWeight="700">
                    {p.stock === 0 ? "Out of Stock" : `${p.stock} left`}
                  </Text>
                </Flex>
              ))}
            </Box>
          )}
        </Box>
      </Grid>

      <Grid templateColumns={{ base: "1fr", xl: "minmax(0,2fr) minmax(0,1fr)" }} gap={4}>
        <Box>
          <Flex justify="space-between" align="baseline" mb={3}>
            <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="22px" color="fg">
              Recent Orders
            </Heading>
            <Box asChild fontSize="sm" color="gold.600" fontWeight="600" _hover={{ color: "gold.500" }}>
              <NextLink href="/admin/commandes">View All Orders</NextLink>
            </Box>
          </Flex>
          <DataTable
            rows={recent}
            rowKey={(o) => o.id}
            columns={[
              { key: "id", header: "Order #", render: (o) => <Text fontWeight="600">{o.id}</Text> },
              { key: "date", header: "Date", render: (o) => dateShort(o.date || o.createdAt), hideBelow: "md" },
              { key: "client", header: "Customer", render: (o) => o.name || userName(o.userId) },
              { key: "status", header: "Status", render: (o) => <StatusTag status={o.status} /> },
              { key: "total", header: "Total", align: "right", render: (o) => price(o.total) },
            ]}
          />
        </Box>
        <Box>
          <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="22px" mb={3} color="fg">
            Top Selling Strains
          </Heading>
          <Box borderWidth="1px" borderColor="border" bg="bg.panel" borderRadius="lg" overflow="hidden" boxShadow="0 2px 10px rgba(0,0,0,0.03)">
            {s.top.length === 0 ? (
              <Box p={6} textAlign="center" color="fg.muted" fontSize="sm">
                No sales recorded yet
              </Box>
            ) : (
              s.top.map(({ product: p, qty }, i) => (
                <Flex
                  key={p.id}
                  align="center"
                  gap={4}
                  p={4}
                  borderTopWidth={i ? "1px" : 0}
                  borderColor="border"
                  _hover={{ bg: "bg.muted" }}
                >
                  <Box
                    w="40px"
                    h="50px"
                    borderWidth="1px"
                    borderColor="border"
                    borderRadius="md"
                    overflow="hidden"
                    position="relative"
                    bg="bg.subtle"
                    flexShrink={0}
                  >
                    {p.image ? (
                      <Box as="img" src={p.image} alt={p.name} w="full" h="full" objectFit="cover" />
                    ) : (
                      <Box w="full" h="full" bg="bg.subtle" />
                    )}
                  </Box>
                  <Text flex={1} fontFamily="heading" fontSize="17px" fontWeight="600" color="fg">
                    {p.name}
                  </Text>
                  <Text fontSize="sm" color="fg.muted" fontWeight="600">
                    {qty} sold
                  </Text>
                </Flex>
              ))
            )}
          </Box>
        </Box>
      </Grid>
    </>
  );
}
