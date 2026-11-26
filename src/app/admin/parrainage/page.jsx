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
    return "HERBA-" + Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
};
export default function ReferralPage() {
    const { codes, users, loading, error, refetch, addCode, setCodeStatus } = useStore();
    const [open, setOpen] = useState(false);
    const [code, setCode] = useState("");
    const [owner, setOwner] = useState("admin");
    const [limit, setLimit] = useState(5);
    const [errorMsg, setErrorMsg] = useState("");
    const start = () => { setCode(random()); setOwner("admin"); setLimit(5); setErrorMsg(""); setOpen(true); };
    const create = () => {
        const c = code.trim().toUpperCase();
        if (!c)
            return setErrorMsg("Saisissez un code ou générez-en un.");
        if (codes.some((x) => x.code === c))
            return setErrorMsg("Ce code existe déjà.");
        if (limit < 1)
            return setErrorMsg("La limite doit être d'au moins 1 accès.");
        addCode({ code: c, ownerId: owner === "admin" ? null : owner, uses: 0, limit, createdAt: new Date().toISOString().slice(0, 10), status: "Actif" });
        setOpen(false);
    };
    const active = codes.filter((c) => c.status === "Actif");
    const used = codes.reduce((a, c) => a + c.uses, 0);
    const remaining = active.reduce((a, c) => a + Math.max(0, c.limit - c.uses), 0);

    if (loading && !codes.length) {
      return (
        <>
          <PageHeader title="Parrainage" description="Chargement sécurisé des codes de parrainage..." />
          <ShimmerStatsGrid count={3} />
          <ShimmerTable rows={5} cols={6} />
        </>
      );
    }

    if (error && !codes.length) {
      return (
        <>
          <PageHeader title="Parrainage" description="Les codes qui ouvrent l'accès à la boutique. Sans code valide, personne n'entre." />
          <ReassuringError message={error} onRetry={refetch} />
        </>
      );
    }

    return (<>
      <PageHeader title="Parrainage" description="Les codes qui ouvrent l'accès à la boutique. Sans code valide, personne n'entre." actions={<Btn onClick={start}>Générer un code</Btn>}/>
      <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap={4} mb={8}>
        <StatCard label="Codes actifs" value={num(active.length)} note={`${codes.length} codes au total`}/>
        <StatCard label="Accès utilisés" value={num(used)} note="Depuis la création"/>
        <StatCard label="Accès encore disponibles" value={num(remaining)} note="Sur les codes actifs"/>
      </Grid>

      <DataTable rows={codes} rowKey={(c) => c.code} columns={[
            { key: "code", header: "Code", render: (c) => (
              <HStack gap={2}>
                <Text fontWeight="700" fontFamily="num" letterSpacing="0.08em">{c.code}</Text>
                <Btn
                  look="quiet"
                  h="28px"
                  px={2}
                  fontSize="11px"
                  onClick={() => navigator.clipboard?.writeText(c.code)}
                >
                  Copier
                </Btn>
              </HStack>
            ) },
            { key: "owner", header: "Propriétaire", render: (c) => (c.ownerId ? users.find((u) => u.id === c.ownerId)?.name ?? "Membre supprimé" : "Administration"), hideBelow: "md" },
            { key: "uses", header: "Utilisation", render: (c) => (<Flex align="center" gap={3}>
            <Box w="64px" h="4px" bg="border"><Box h="4px" bg={c.uses >= c.limit ? "#E88A82" : "gold.500"} w={`${Math.min(100, (c.uses / c.limit) * 100)}%`}/></Box>
            <Text fontSize="13px" color="fg.muted">{c.uses} / {c.limit}</Text>
          </Flex>) },
            { key: "date", header: "Créé le", render: (c) => dateShort(c.createdAt), hideBelow: "lg" },
            { key: "status", header: "Statut", render: (c) => <StatusTag status={c.status}/> },
            { key: "act", header: "Actions", align: "right", render: (c) => (<Btn look={c.status === "Actif" ? "danger" : "outline"} h="32px" px={3} fontSize="12px" onClick={() => setCodeStatus(c.code, c.status === "Actif" ? "Révoqué" : "Actif")}>
            {c.status === "Actif" ? "Révoquer" : "Réactiver"}
          </Btn>) },
        ]}/>

      <Modal open={open} onClose={() => setOpen(false)} maxW="520px" title="Nouveau code de parrainage" subtitle="Ce code permet à de nouveaux membres de franchir l'accès exclusif." footer={<Flex w="full" justify="flex-end" gap={2}><Btn look="outline" onClick={() => setOpen(false)}>Annuler</Btn><Btn onClick={create}>Créer le code</Btn></Flex>}>
        <Flex direction="column" gap={5}>
          <Flex gap={2} align="end">
            <Box flex={1}><TextField label="Code" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setErrorMsg(""); }} error={errorMsg}/></Box>
            <Btn look="outline" onClick={() => setCode(random())}>Régénérer</Btn>
          </Flex>
          <SelectField label="Propriétaire" value={owner} onChange={setOwner} options={[{ value: "admin", label: "Administration" }, ...users.map((u) => ({ value: u.id, label: u.name }))]}/>
          <TextField label="Nombre d'accès autorisés" type="number" min={1} value={limit} onChange={(e) => setLimit(Number(e.target.value))}/>
        </Flex>
      </Modal>
    </>);
}
