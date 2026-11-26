"use client";
import { Box, Heading, Image, Text } from "@chakra-ui/react";
import NextLink from "next/link";
export function Logo({ href = "/", size = 20 }) {
    return (<Box asChild display="inline-flex" alignItems="center" gap={2.5} _hover={{ textDecoration: "none" }}>
      <NextLink href={href} aria-label="Herbaria, accueil">
        <Image src="/assets/logo.png" alt="Logo" width={'50px'} />
        <Heading fontFamily={'heading'} fontSize={'lg'} textTransform={'uppercase'} letterSpacing={-0.5}>Life Pack</Heading>
      </NextLink>
    </Box>);
}
