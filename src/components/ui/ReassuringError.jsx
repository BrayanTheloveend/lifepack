"use client";
import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import { ShieldCheck, RefreshCw } from "lucide-react";
import { Btn } from "@/components/ui/Btn";

/**
 * Reassuring, secure error state component
 */
export function ReassuringError({
  title = "Peace of Mind & Data Protection",
  message = "Your information, orders, and cart are securely preserved. Re-establishing connection with the secure server.",
  onRetry,
}) {
  return (
    <Box
      borderWidth="1px"
      borderColor="rgba(229, 163, 16, 0.3)"
      bg="rgba(14, 17, 14, 0.85)"
      backdropFilter="blur(14px)"
      borderRadius="xl"
      p={{ base: 6, sm: 8 }}
      textAlign="center"
      maxW="560px"
      mx="auto"
      my={8}
      boxShadow="0 14px 40px rgba(0, 0, 0, 0.5), 0 0 25px rgba(229, 163, 16, 0.06)"
    >
      <Flex
        w="52px"
        h="52px"
        borderRadius="full"
        bg="rgba(229, 163, 16, 0.12)"
        borderWidth="1px"
        borderColor="rgba(229, 163, 16, 0.4)"
        mx="auto"
        mb={4}
        align="center"
        justify="center"
        boxShadow="0 0 16px rgba(229, 163, 16, 0.2)"
      >
        <ShieldCheck size={26} color="#F7CE55" />
      </Flex>

      <Heading as="h3" fontFamily="heading" fontSize="20px" fontWeight="600" color="fg" mb={2}>
        {title}
      </Heading>

      <Text fontSize="13.5px" color="fg.muted" lineHeight="1.6" mb={6}>
        {message}
      </Text>

      {onRetry && (
        <Btn onClick={onRetry} look="outline" h="40px" px={5} mx="auto">
          <RefreshCw size={15} style={{ marginRight: 8 }} />
          Retry Connection
        </Btn>
      )}
    </Box>
  );
}
