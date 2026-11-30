"use client";
import { useState } from "react";
import { Box, Flex, Grid, Text, HStack } from "@chakra-ui/react";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { Btn } from "@/components/ui/Btn";
import { DataTable } from "@/components/ui/DataTable";
import { SelectField, TextField } from "@/components/ui/Fields";
import { Modal } from "@/components/ui/Modal";
import { StatusTag } from "@/components/ui/Tag";
import { ShimmerStatsGrid, ShimmerTable } from "@/components/ui/Shimmer";
import { ReassuringError } from "@/components/ui/ReassuringError";
import { dateShort, num } from "@/lib/format";
import { useStore } from "@/store/StoreProvider";

const random = () => {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "LIFE-" + Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
};

export default function ReferralPage() {
  const { codes, users, loading, error, refetch, addCode, setCodeStatus } = useStore();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [owner, setOwner] = useState("admin");
  const [limit, setLimit] = useState(5);
  const [errorMsg, setErrorMsg] = useState("");

  const start = () => {
    setCode(random());
    setOwner("admin");
    setLimit(5);
    setErrorMsg("");
    setOpen(true);
  };

  const create = () => {
    const c = code.trim().toUpperCase();
    if (!c) return setErrorMsg("Please enter or generate a code.");
    if (codes.some((x) => x.code === c)) return setErrorMsg("This code already exists.");
    if (limit < 1) return setErrorMsg("Limit must be at least 1 access slot.");
    addCode({
      code: c,
      ownerId: owner === "admin" ? null : owner,
      uses: 0,
      limit,
      createdAt: new Date().toISOString().slice(0, 10),
      status: "Actif",
    });
    setOpen(false);
  };

  const active = codes.filter((c) => c.status === "Actif" || c.status === "Active");
  const used = codes.reduce((a, c) => a + c.uses, 0);
  const remaining = active.reduce((a, c) => a + Math.max(0, c.limit - c.uses), 0);

  if (loading && !codes.length) {
    return (
      <>
        <PageHeader title="Referrals" description="Loading referral codes..." />
        <ShimmerStatsGrid count={3} />
        <ShimmerTable rows={5} cols={6} />
      </>
    );
  }

  if (error && !codes.length) {
    return (
      <>
        <PageHeader title="Referrals" description="Manage member referral and invite codes." />
        <ReassuringError message={error} onRetry={refetch} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Referrals & Invites"
        description="Member referral codes, VIP invites, and affiliate tracking."
        actions={<Btn onClick={start}>Generate Code</Btn>}
      />
      <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap={4} mb={8}>
        <StatCard label="Active Codes" value={num(active.length)} note={`${codes.length} total codes`} />
        <StatCard label="Claims Used" value={num(used)} note="Lifetime claims" />
        <StatCard label="Available Slots" value={num(remaining)} note="Across active codes" />
      </Grid>

      <DataTable
        rows={codes}
        rowKey={(c) => c.code}
        columns={[
          {
            key: "code",
            header: "Code",
            render: (c) => (
              <HStack gap={2}>
                <Text fontWeight="700" fontFamily="num" letterSpacing="0.08em" color="gold.500">
                  {c.code}
                </Text>
                <Btn
                  look="quiet"
                  h="28px"
                  px={2}
                  fontSize="11px"
                  onClick={() => navigator.clipboard?.writeText(c.code)}
                >
                  Copy
                </Btn>
              </HStack>
            ),
          },
          {
            key: "owner",
            header: "Owner",
            render: (c) =>
              c.ownerId ? users.find((u) => u.id === c.ownerId)?.name ?? "Archived Member" : "Lifepack Admin",
            hideBelow: "md",
          },
          {
            key: "uses",
            header: "Redemptions",
            render: (c) => (
              <Flex align="center" gap={3}>
                <Box w="64px" h="4px" bg="border">
                  <Box
                    h="4px"
                    bg={c.uses >= c.limit ? "#E88A82" : "gold.500"}
                    w={`${Math.min(100, (c.uses / c.limit) * 100)}%`}
                  />
                </Box>
                <Text fontSize="13px" color="fg.muted">
                  {c.uses} / {c.limit}
                </Text>
              </Flex>
            ),
          },
          { key: "date", header: "Created", render: (c) => dateShort(c.createdAt), hideBelow: "lg" },
          { key: "status", header: "Status", render: (c) => <StatusTag status={c.status} /> },
          {
            key: "act",
            header: "Actions",
            align: "right",
            render: (c) => (
              <Btn
                look={c.status === "Actif" || c.status === "Active" ? "danger" : "outline"}
                h="32px"
                px={3}
                fontSize="12px"
                onClick={() =>
                  setCodeStatus(
                    c.code,
                    c.status === "Actif" || c.status === "Active" ? "Révoqué" : "Actif"
                  )
                }
              >
                {c.status === "Actif" || c.status === "Active" ? "Revoke" : "Reactivate"}
              </Btn>
            ),
          },
        ]}
      />

      {/* CREATE REFERRAL CODE MODAL */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        maxW="520px"
        title="New Referral Code"
        subtitle="Generate an invite code with a dedicated usage limit."
        footer={
          <Flex w="full" justify="flex-end" gap={2}>
            <Btn look="outline" onClick={() => setOpen(false)}>
              Cancel
            </Btn>
            <Btn onClick={create}>Create Code</Btn>
          </Flex>
        }
      >
        <Flex direction="column" gap={5}>
          <Flex gap={2} align="end">
            <Box flex={1}>
              <TextField
                label="Referral Code"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  setErrorMsg("");
                }}
                error={errorMsg}
              />
            </Box>
            <Btn look="outline" onClick={() => setCode(random())}>
              Regenerate
            </Btn>
          </Flex>
          <SelectField
            label="Assigned Owner"
            value={owner}
            onChange={setOwner}
            options={[
              { value: "admin", label: "Dispensary Admin (General Code)" },
              ...users.map((u) => ({ value: u.id, label: `${u.name} (${u.email})` })),
            ]}
          />
          <TextField
            label="Usage Limit"
            type="number"
            min={1}
            max={100}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
          />
        </Flex>
      </Modal>
    </>
  );
}
