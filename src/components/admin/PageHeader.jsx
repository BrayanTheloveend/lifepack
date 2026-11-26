"use client";
import { Box, Flex, Heading, Text } from "@chakra-ui/react";
export function PageHeader({ title, description, actions }) {
    return (<Flex justify="space-between" align={{ base: "start", md: "end" }} direction={{ base: "column", md: "row" }} gap={5} mb={8}>
      <Box>
        <Heading as="h1" fontFamily="heading" fontWeight="400" fontSize={{ base: "34px", md: "46px" }} lineHeight="1.05">{title}</Heading>
        {description && <Text color="fg.muted" mt={2} maxW="60ch">{description}</Text>}
      </Box>
      {actions && <Flex gap={3} wrap="wrap">{actions}</Flex>}
    </Flex>);
}
