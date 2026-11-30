"use client";
import { useState } from "react";
import { Box, Flex, Input, Text, HStack } from "@chakra-ui/react";
import { Eye, UserX, UserCheck } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Btn } from "@/components/ui/Btn";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { StatusTag } from "@/components/ui/Tag";
import { ShimmerTable } from "@/components/ui/Shimmer";
import { ReassuringError } from "@/components/ui/ReassuringError";
import { dateLong, initials, price } from "@/lib/format";
import { useStore } from "@/store/StoreProvider";

export default function UsersPage() {
  const { users, orders, loading, error, refetch, updateUser } = useStore();
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);

  const stats = (u) => {
    const mine = orders.filter((o) => (o.userId === u.id || o.email === u.email) && o.status !== "Annulée" && o.status !== "Cancelled");
    return {
      n: mine.length,
      spent: mine.reduce((a, o) => a + o.total, 0),
      kids: users.filter((x) => x.sponsorId === u.id).length,
    };
  };

  const rows = users.filter(
    (u) =>
      !q.trim() ||
      `${u.name} ${u.email} ${u.city || ""}`.toLowerCase().includes(q.trim().toLowerCase())
  );
  const open = users.find((u) => u.id === openId);
  const sponsor = open?.sponsorId ? users.find((u) => u.id === open.sponsorId) : undefined;

  if (loading && !users.length) {
    return (
      <>
        <PageHeader title="Customers" description="Loading registered members..." />
        <ShimmerTable rows={6} cols={7} />
      </>
    );
  }

  if (error && !users.length) {
    return (
      <>
        <PageHeader title="Customers" description="Registered members, referral networks, and lifetime spending." />
        <ReassuringError message={error} onRetry={refetch} />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Customers" description="Registered members, referral networks, and lifetime purchases." />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by name, email, or city"
        aria-label="Filter customers"
        h="42px"
        maxW="320px"
        mb={5}
        bg="bg.subtle"
        borderColor="border.emphasized"
        _focusVisible={{
          borderColor: "gold.500",
          boxShadow: "0 0 0 1px {colors.gold.500}",
          outline: "none",
        }}
      />

      <DataTable
        rows={rows}
        rowKey={(u) => u.id}
        onRowClick={(u) => setOpenId(u.id)}
        columns={[
          {
            key: "name",
            header: "Member",
            render: (u) => (
              <Flex align="center" gap={3}>
                <Box
                  w="34px"
                  h="34px"
                  bg="bg.emphasized"
                  display="grid"
                  placeItems="center"
                  fontSize="12px"
                  fontWeight="600"
                  color="gold.500"
                  borderRadius="full"
                >
                  {initials(u.name)}
                </Box>
                <Box>
                  <Text fontWeight="600">{u.name}</Text>
                  <Text fontSize="13px" color="fg.subtle">
                    {u.email}
                  </Text>
                </Box>
              </Flex>
            ),
          },
          { key: "city", header: "City", render: (u) => u.city || "—", hideBelow: "md" },
          {
            key: "sponsor",
            header: "Referred By",
            render: (u) => users.find((x) => x.id === u.sponsorId)?.name ?? "Direct / Admin",
            hideBelow: "lg",
          },
          { key: "orders", header: "Orders", render: (u) => stats(u).n, hideBelow: "md" },
          { key: "status", header: "Status", render: (u) => <StatusTag status={u.status || "Actif"} /> },
          { key: "spent", header: "Spent", align: "right", render: (u) => price(stats(u).spent) },
          {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (u) => (
              <HStack gap={1.5} justify="flex-end" onClick={(e) => e.stopPropagation()}>
                <Btn
                  look="quiet"
                  h="32px"
                  px={2.5}
                  fontSize="12px"
                  onClick={() => setOpenId(u.id)}
                  title="View full profile"
                >
                  <Eye size={13} style={{ marginRight: 4 }} />
                  Details
                </Btn>
                <Btn
                  look={u.status === "Actif" || u.status === "Active" ? "danger" : "outline"}
                  h="32px"
                  px={2.5}
                  fontSize="11px"
                  onClick={() =>
                    updateUser({
                      ...u,
                      status: u.status === "Actif" || u.status === "Active" ? "Suspendu" : "Actif",
                    })
                  }
                  title={u.status === "Actif" || u.status === "Active" ? "Suspend member access" : "Reactivate member"}
                >
                  {u.status === "Actif" || u.status === "Active" ? <UserX size={13} /> : <UserCheck size={13} />}
                  <Text as="span" ml={1}>
                    {u.status === "Actif" || u.status === "Active" ? "Suspend" : "Activate"}
                  </Text>
                </Btn>
              </HStack>
            ),
          },
        ]}
      />

      {/* USER PROFILE MODAL */}
      <Modal
        open={!!open}
        onClose={() => setOpenId(null)}
        maxW="540px"
        title={open?.name ?? ""}
        subtitle={open ? `Member since ${dateLong(open.joinedAt || open.createdAt)}` : undefined}
        footer={
          open && (
            <Flex w="full" justify="space-between" align="center" gap={3}>
              <Btn look="outline" onClick={() => setOpenId(null)}>
                Close
              </Btn>
              <Btn
                look={open.status === "Actif" || open.status === "Active" ? "danger" : "primary"}
                onClick={() => {
                  updateUser({
                    ...open,
                    status: open.status === "Actif" || open.status === "Active" ? "Suspendu" : "Actif",
                  });
                  setOpenId(null);
                }}
              >
                {open.status === "Actif" || open.status === "Active" ? "Suspend Member" : "Reactivate Member"}
              </Btn>
            </Flex>
          )
        }
      >
        {open && (
          <Flex direction="column" gap={6}>
            <Flex gap={2} align="center">
              <StatusTag status={open.status || "Actif"} />
            </Flex>

            <Box p={4} borderRadius="lg" bg="bg.panel" borderWidth="1px" borderColor="border">
              <Text fontSize="12px" fontWeight="600" textTransform="uppercase" letterSpacing="0.08em" color="gold.500" mb={2}>
                Member Contact Info
              </Text>
              <Text fontWeight="600">{open.email}</Text>
              <Text fontSize="sm" color="fg.muted">
                {open.phone || "No phone on file"}
              </Text>
              <Text fontSize="sm" color="fg.muted">
                {open.address ? `${open.address}, ` : ""}
                {open.city || "No city on file"}
              </Text>
            </Box>

            <Flex gap={0} borderWidth="1px" borderColor="border" borderRadius="lg" overflow="hidden" textAlign="center">
              {[
                { l: "Orders", v: String(stats(open).n) },
                { l: "Total Spent", v: price(stats(open).spent) },
                { l: "Referred", v: String(stats(open).kids) },
              ].map((s, i) => (
                <Box key={s.l} flex={1} py={4} px={2} borderLeftWidth={i ? "1px" : 0} borderColor="border" bg="bg.panel">
                  <Text fontFamily="heading" fontSize="22px" color="gold.500" fontWeight="700">
                    {s.v}
                  </Text>
                  <Text fontSize="12px" color="fg.muted">
                    {s.l}
                  </Text>
                </Box>
              ))}
            </Flex>

            <Box p={4} borderRadius="lg" bg="bg.panel" borderWidth="1px" borderColor="border">
              <Text fontSize="12px" fontWeight="600" textTransform="uppercase" letterSpacing="0.08em" color="gold.500" mb={2}>
                Referral & Affiliate Network
              </Text>
              <Text fontSize="sm" color="fg.muted">
                Referred by: <strong style={{ color: "var(--chakra-colors-fg)" }}>{sponsor?.name ?? "Direct / Lifepack Admin"}</strong>
              </Text>
              <Text fontSize="sm" color="fg.muted" mt={1}>
                Personal referral code:{" "}
                <Text as="span" fontWeight="700" color="gold.500" letterSpacing="0.06em">
                  {open.code || "LIFE-2026"}
                </Text>
              </Text>
            </Box>
          </Flex>
        )}
      </Modal>
    </>
  );
}
