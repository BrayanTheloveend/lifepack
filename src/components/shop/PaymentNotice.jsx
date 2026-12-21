"use client";
import { useEffect, useState } from "react";
import { Badge, Box, Flex, HStack, Text } from "@chakra-ui/react";
import { Mail, ShieldCheck, Wallet } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Btn } from "@/components/ui/Btn";
import { Ic } from "@/components/ui/Ic";

const NOTICE_STORAGE_KEY = "lifepack_payment_notice_ack";

export function PaymentNoticeModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const ack = sessionStorage.getItem(NOTICE_STORAGE_KEY);
      if (!ack) {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, []);

  const handleClose = () => {
    try {
      sessionStorage.setItem(NOTICE_STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setOpen(false);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Payment Methods Notice"
      subtitle="Please review how payments are processed before entering the dispensary"
      maxW="560px"
      footer={
        <Flex w="full" justify="flex-end">
          <Btn onClick={handleClose} w={{ base: "full", sm: "auto" }} px={7}>
            I Understand — Enter Dispensary
          </Btn>
        </Flex>
      }
    >
      <Flex direction="column" gap={4}>
        {/* Digital Payment Box */}
        <Box
          p={4}
          borderWidth="1px"
          borderColor="rgba(229, 163, 16, 0.35)"
          bg="rgba(229, 163, 16, 0.06)"
          borderRadius="lg"
        >
          <HStack gap={2.5} mb={2}>
            <Ic icon={Wallet} size={18} color="gold.400" />
            <Text fontWeight="700" fontSize="15px" color="gold.400">
              Accepted Digital Payments
            </Text>
          </HStack>
          <Text fontSize="13.5px" color="fg.muted" lineHeight="1.65">
            We accept{" "}
            <Text as="span" color="fg" fontWeight="600">
              Chime, Venmo, Apple Pay, Zelle &amp; Cash App
            </Text>
            . Once you submit your order form, you will receive a confirmation email and be redirected directly to our team on Telegram.
          </Text>
        </Box>

        {/* Contact / Telegram Box */}
        <Box
          p={4}
          borderWidth="1px"
          borderColor="border.emphasized"
          bg="bg.subtle"
          borderRadius="lg"
        >
          <HStack gap={2.5} mb={2}>
            <Ic icon={Mail} size={18} color="fg" />
            <Text fontWeight="700" fontSize="15px" color="fg">
              24/7 Telegram Order Desk (@lifepacksca)
            </Text>
          </HStack>
          <Text fontSize="13.5px" color="fg.muted" lineHeight="1.65" mb={3}>
            For order inquiries or to finalize your payment, message us on Telegram or reach out by email:
          </Text>
          <Flex wrap="wrap" gap={3} align="center" fontSize="13px">
            <Box
              as="a"
              href="https://t.me/lifepacksca"
              target="_blank"
              rel="noopener noreferrer"
              color="gold.400"
              fontWeight="700"
              textDecoration="underline"
            >
              https://t.me/lifepacksca (@lifepacksca)
            </Box>
            <Text color="fg.subtle">·</Text>
            <Box
              as="a"
              href="mailto:Lifepacks44@gmail.com"
              color="fg"
              fontWeight="600"
              _hover={{ color: "gold.400" }}
            >
              Lifepacks44@gmail.com
            </Box>
          </Flex>
        </Box>
      </Flex>
    </Modal>
  );
}

export function PaymentNoticeBanner() {
  return (
    <Box
      bg="rgba(229, 163, 16, 0.08)"
      borderBottomWidth="1px"
      borderColor="rgba(229, 163, 16, 0.28)"
      py={3}
      px={{ base: 4, md: 12 }}
    >
      <Flex
        maxW="1440px"
        mx="auto"
        align={{ base: "flex-start", md: "center" }}
        justify="space-between"
        direction={{ base: "column", md: "row" }}
        gap={3}
      >
        <Flex align={{ base: "flex-start", sm: "center" }} gap={3}>
          <Box mt={{ base: 0.5, sm: 0 }} flexShrink={0} color="gold.400">
            <Ic icon={ShieldCheck} size={18} />
          </Box>
          <Text fontSize="13px" color="fg" lineHeight="1.5">
            <Badge
              bg="rgba(229, 163, 16, 0.18)"
              color="gold.400"
              px={2}
              py={0.5}
              borderRadius="sm"
              mr={2}
              fontSize="10px"
              fontWeight="700"
              textTransform="uppercase"
            >
              Payment Info
            </Badge>
            Digital payments accepted:{" "}
            <Text as="span" fontWeight="700">
              Chime, Venmo, Apple Pay, Zelle &amp; Cash App
            </Text>
            . After submitting your order, you will receive an email and be redirected to our Telegram team at{" "}
            <Box
              as="a"
              href="https://t.me/lifepacksca"
              target="_blank"
              rel="noopener noreferrer"
              color="gold.400"
              fontWeight="700"
              textDecoration="underline"
            >
              @lifepacksca
            </Box>
            .
          </Text>
        </Flex>
      </Flex>
    </Box>
  );
}
