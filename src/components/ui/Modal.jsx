"use client";
import { Box, Button, CloseButton, Dialog, Heading, Portal, Text } from "@chakra-ui/react";

/**
 * Modal / Dialog classique centré à l'écran avec thème sombre Lifepack
 */
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  footer,
  maxW = "580px",
  children,
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(e) => !e.open && onClose()} placement="center">
      <Portal>
        <Dialog.Backdrop bg="rgba(0, 0, 0, 0.78)" backdropFilter="blur(8px)" />
        <Dialog.Positioner>
          <Dialog.Content
            maxW={maxW}
            w="92vw"
            maxH="88vh"
            overflowY="auto"
            bg="bg.panel"
            borderWidth="1px"
            borderColor="rgba(229, 163, 16, 0.3)"
            boxShadow="0 25px 60px rgba(0, 0, 0, 0.75), 0 0 35px rgba(229, 163, 16, 0.08)"
            borderRadius="2xl"
            color="fg"
            p={0}
            position="relative"
          >
            {title && (
              <Dialog.Header borderBottomWidth="1px" borderColor="border" px={{ base: 5, md: 6 }} py={5} bg="bg.subtle">
                <Box pr={8}>
                  <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="24px" color="fg">
                    {title}
                  </Heading>
                  {subtitle && (
                    <Box color="fg.muted" fontSize="sm" mt={1}>
                      {subtitle}
                    </Box>
                  )}
                </Box>
              </Dialog.Header>
            )}

            <Dialog.Body px={{ base: 5, md: 6 }} py={6}>
              {children}
            </Dialog.Body>

            {footer && (
              <Dialog.Footer borderTopWidth="1px" borderColor="border" px={{ base: 5, md: 6 }} py={4} bg="bg.subtle" gap={3}>
                {footer}
              </Dialog.Footer>
            )}

            <Dialog.CloseTrigger asChild>
              <CloseButton
                position="absolute"
                top={4}
                right={4}
                color="fg.muted"
                _hover={{ color: "gold.300", bg: "bg.muted" }}
              />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

/**
 * Boîte de dialogue de confirmation classique (ex: suppression)
 */
export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  isLoading,
  title = "Confirmer la suppression",
  message = "Êtes-vous certain de vouloir supprimer cet élément ? Cette action est irréversible.",
  confirmLabel = "Supprimer",
  cancelLabel = "Annuler",
  children,
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(e) => !e.open && onClose()} placement="center">
      <Portal>
        <Dialog.Backdrop bg="rgba(0, 0, 0, 0.8)" backdropFilter="blur(8px)" />
        <Dialog.Positioner>
          <Dialog.Content
            maxW="460px"
            w="90vw"
            bg="#0f140f"
            borderWidth="1px"
            borderColor="rgba(232, 138, 130, 0.4)"
            boxShadow="0 25px 60px rgba(0, 0, 0, 0.8)"
            borderRadius="xl"
            color="fg"
            p={6}
          >
            <Dialog.Header p={0} mb={3}>
              <Heading as="h3" fontFamily="heading" fontSize="20px" fontWeight="600" color="#E88A82">
                {title}
              </Heading>
            </Dialog.Header>
            <Dialog.Body p={0} mb={6}>
              {children || (
                <Text fontSize="14px" color="fg.muted" lineHeight="1.6">
                  {message}
                </Text>
              )}
            </Dialog.Body>
            <Dialog.Footer p={0} display="flex" justifyContent="flex-end" gap={3}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  height: "38px",
                  padding: "0 16px",
                  borderRadius: "8px",
                  border: "1px solid #2f3c2f",
                  background: "transparent",
                  color: "#d0d8d0",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                {cancelLabel}
              </button>
              <Button
                type="button"
                isLoading={isLoading}
                onClick={onConfirm}
                style={{
                  height: "38px",
                  padding: "0 18px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#C54F46",
                  color: "#ffffff",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                {confirmLabel}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

