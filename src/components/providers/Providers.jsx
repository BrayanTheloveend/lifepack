"use client";
import { ChakraProvider } from "@chakra-ui/react";
import { system } from "@/theme";
import { StoreProvider } from "@/store/StoreProvider";
import { CartProvider } from "@/store/CartProvider";
export function Providers({ children }) {
    return (<ChakraProvider value={system}>
      <StoreProvider>
        <CartProvider>{children}</CartProvider>
      </StoreProvider>
    </ChakraProvider>);
}
