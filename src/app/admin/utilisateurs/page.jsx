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
    const mine = orders.filter((o) => o.userId === u.id && o.status !== "Annulée");
    return {
      n: mine.length,
      spent: mine.reduce((a, o) => a + o.total, 0),
      kids: users.filter((x) => x.sponsorId === u.id).length,
    };
  };

  const rows = users.filter(
    (u) =>
      !q.trim() ||
      `${u.name} ${u.email} ${u.city}`.toLowerCase().includes(q.trim().toLowerCase())
  );
  const open = users.find((u) => u.id === openId);
  const sponsor = open?.sponsorId ? users.find((u) => u.id === open.sponsorId) : undefined;

  if (loading && !users.length) {
    return (
      <>
        <PageHeader title="Utilisateurs" description="Chargement sécurisé des membres de la communauté..." />
        <ShimmerTable rows={6} cols={7} />
      </>
    );
  }

  if (error && !users.length) {
    return (
      <>
        <PageHeader title="Utilisateurs" description="Les membres de la boutique, leur parrain et leur activité." />
        <ReassuringError message={error} onRetry={refetch} />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Utilisateurs" description="Les membres de la boutique, leur parrain et leur activité." />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Nom, e-mail ou ville"
        aria-label="Filtrer les utilisateurs"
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
            header: "Membre",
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
                  color="gold.300"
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
          { key: "city", header: "Ville", render: (u) => u.city, hideBelow: "md" },
          {
            key: "sponsor",
            header: "Parrain",
            render: (u) => users.find((x) => x.id === u.sponsorId)?.name ?? "Administration",
            hideBelow: "lg",
          },
          { key: "orders", header: "Commandes", render: (u) => stats(u).n, hideBelow: "md" },
          { key: "status", header: "Statut", render: (u) => <StatusTag status={u.status} /> },
          { key: "spent", header: "Dépensé", align: "right", render: (u) => price(stats(u).spent) },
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
                  title="Voir le profil complet"
                >
                  <Eye size={13} style={{ marginRight: 4 }} />
                  Détails
                </Btn>
                <Btn
                  look={u.status === "Actif" ? "danger" : "outline"}
                  h="32px"
                  px={2.5}
                  fontSize="11px"
                  onClick={() =>
                    updateUser({ ...u, status: u.status === "Actif" ? "Suspendu" : "Actif" })
                  }
                  title={u.status === "Actif" ? "Suspendre l'accès" : "Réactiver le membre"}
                >
                  {u.status === "Actif" ? <UserX size={13} /> : <UserCheck size={13} />}
                  <Text as="span" ml={1}>
                    {u.status === "Actif" ? "Suspendre" : "Activer"}
                  </Text>
                </Btn>
              </HStack>
            ),
          },
        ]}
      />

      {/* MODAL CLASSIQUE DE PROFIL UTILISATEUR */}
      <Modal
        open={!!open}
        onClose={() => setOpenId(null)}
        maxW="540px"
        title={open?.name ?? ""}
        subtitle={open ? `Membre depuis le ${dateLong(open.joinedAt)}` : undefined}
        footer={
          open && (
            <Flex w="full" justify="space-between" align="center" gap={3}>
              <Btn look="outline" onClick={() => setOpenId(null)}>
                Fermer
              </Btn>
              <Btn
                look={open.status === "Actif" ? "danger" : "primary"}
                onClick={() => {
                  updateUser({ ...open, status: open.status === "Actif" ? "Suspendu" : "Actif" });
                  setOpenId(null);
                }}
              >
                {open.status === "Actif" ? "Suspendre ce membre" : "Réactiver ce membre"}
              </Btn>
            </Flex>
          )
        }
      >
        {open && (
          <Flex direction="column" gap={6}>
            <Flex gap={2} align="center">
              <StatusTag status={open.status} />
            </Flex>

            <Box p={4} borderRadius="lg" bg="bg.panel" borderWidth="1px" borderColor="border">
              <Text fontSize="12px" fontWeight="600" textTransform="uppercase" letterSpacing="0.08em" color="gold.400" mb={2}>
                Coordonnées du membre
              </Text>
              <Text fontWeight="600">{open.email}</Text>
              <Text fontSize="sm" color="fg.muted">{open.phone || "Téléphone non renseigné"}</Text>
              <Text fontSize="sm" color="fg.muted">{open.city || "Ville non renseignée"}</Text>
            </Box>

            <Flex gap={0} borderWidth="1px" borderColor="border" borderRadius="lg" overflow="hidden" textAlign="center">
              {[
                { l: "Commandes", v: String(stats(open).n) },
                { l: "Dépensé", v: price(stats(open).spent) },
                { l: "Filleuls", v: String(stats(open).kids) },
              ].map((s, i) => (
                <Box key={s.l} flex={1} py={4} px={2} borderLeftWidth={i ? "1px" : 0} borderColor="border" bg="bg.panel">
                  <Text fontFamily="heading" fontSize="22px" color="gold.300">
                    {s.v}
                  </Text>
                  <Text fontSize="12px" color="fg.muted">
                    {s.l}
                  </Text>
                </Box>
              ))}
            </Flex>

            <Box p={4} borderRadius="lg" bg="bg.panel" borderWidth="1px" borderColor="border">
              <Text fontSize="12px" fontWeight="600" textTransform="uppercase" letterSpacing="0.08em" color="gold.400" mb={2}>
                Parrainage & Réseau
              </Text>
              <Text fontSize="sm" color="fg.muted">
                Parrain référent : <strong style={{ color: "#ffffff" }}>{sponsor?.name ?? "Administration"}</strong>
              </Text>
              <Text fontSize="sm" color="fg.muted" mt={1}>
                Code personnel :{" "}
                <Text as="span" fontWeight="700" color="gold.300" letterSpacing="0.06em">
                  {open.code || "HERBA-2026"}
                </Text>
              </Text>
            </Box>
          </Flex>
        )}
      </Modal>
    </>
  );
}
