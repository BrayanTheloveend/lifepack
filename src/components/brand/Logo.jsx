"use client";
import { Box, Heading, Image, Text } from "@chakra-ui/react";
import NextLink from "next/link";
export function Logo({ href = "/", size = 20 }) {
    return (<Box asChild display="inline-flex" alignItems="center" gap={2.5} _hover={{ textDecoration: "none" }}>
      <NextLink href={href} aria-label="Herbaria, accueil">
        <Image src="/assets/logo.png" alt="Logo" width={'46px'} height={'46px'} objectFit="contain" />
        <Heading fontFamily={'heading'} fontSize={{ base: 'lg', md: 'md' }} fontWeight="800" lineHeight="1" letterSpacing="-0.05em" textTransform={'uppercase'}>Life Pack</Heading>
      </NextLink>
    </Box>);
}
