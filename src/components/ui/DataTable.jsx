"use client";
import { Box, Table, Text } from "@chakra-ui/react";
export function DataTable({ rows, columns, rowKey, onRowClick, empty = "Aucun résultat.", }) {
    return (<Box borderWidth="1px" borderColor="border" bg="bg.panel" borderRadius="lg" overflow="hidden" boxShadow="0 2px 12px rgba(0,0,0,0.03)" overflowX="auto">
      <Table.Root size="md" css={{ "& th, & td": { borderColor: "var(--chakra-colors-border-muted)" } }}>
        <Table.Header>
          <Table.Row bg="bg.subtle">
            {columns.map((c) => (<Table.ColumnHeader key={c.key} textAlign={c.align ?? "left"} w={c.width} color="fg" fontWeight="700" fontSize="12.5px" textTransform="uppercase" letterSpacing="0.05em" py={3.5} display={c.hideBelow ? { base: "none", [c.hideBelow]: "table-cell" } : undefined} borderBottomWidth="1px" borderColor="border">
                {c.header}
              </Table.ColumnHeader>))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row, idx) => (<Table.Row key={rowKey(row)} bg={idx % 2 === 0 ? "bg.panel" : "rgba(244, 239, 230, 0.45)"} onClick={onRowClick ? () => onRowClick(row) : undefined} cursor={onRowClick ? "pointer" : "default"} _hover={onRowClick ? { bg: "bg.muted" } : undefined} transition="background .15s">
              {columns.map((c) => (<Table.Cell key={c.key} textAlign={c.align ?? "left"} py={3.5} fontSize="sm" color="fg" fontWeight="500" display={c.hideBelow ? { base: "none", [c.hideBelow]: "table-cell" } : undefined}>
                  {c.render(row)}
                </Table.Cell>))}
            </Table.Row>))}
        </Table.Body>
      </Table.Root>
      {rows.length === 0 && (<Text color="fg.muted" fontSize="sm" textAlign="center" py={10}>{empty}</Text>)}
    </Box>);
}
