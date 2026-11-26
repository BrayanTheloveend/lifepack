"use client";
import { Box, CloseButton, Drawer, Heading, Portal } from "@chakra-ui/react";
export function SideDrawer({ open, onClose, title, subtitle, footer, width = "480px", children, }) {
    return (<Drawer.Root open={open} onOpenChange={(e) => !e.open && onClose()} placement="end">
      <Portal>
        <Drawer.Backdrop bg="blackAlpha.800"/>
        <Drawer.Positioner>
          <Drawer.Content maxW={width} bg="bg" borderLeftWidth="1px" borderColor="border" color="fg">
            <Drawer.Header borderBottomWidth="1px" borderColor="border" py={5}>
              <Box>
                <Heading as="h2" fontFamily="heading" fontWeight="400" fontSize="26px">{title}</Heading>
                {subtitle && <Box color="fg.muted" fontSize="sm" mt={1}>{subtitle}</Box>}
              </Box>
            </Drawer.Header>
            <Drawer.Body py={6}>{children}</Drawer.Body>
            {footer && (<Drawer.Footer borderTopWidth="1px" borderColor="border" py={4} gap={3}>{footer}</Drawer.Footer>)}
            <Drawer.CloseTrigger asChild>
              <CloseButton position="absolute" top={4} right={4} color="fg.muted" _hover={{ color: "gold.300", bg: "bg.muted" }}/>
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>);
}
