"use client";
import { Box, Table, Text } from "@chakra-ui/react";
export function DataTable({ rows, columns, rowKey, onRowClick, empty = "Aucun résultat.", }) {
    return (<Box borderWidth="1px" borderColor="border" bg="bg.subtle" overflowX="auto">
      <Table.Root size="md" css={{ "& th, & td": { borderColor: "var(--chakra-colors-border-muted)" } }}>
        <Table.Header>
          <Table.Row bg="transparent">
            {columns.map((c) => (<Table.ColumnHeader key={c.key} textAlign={c.align ?? "left"} w={c.width} color="fg.subtle" fontWeight="500" fontSize="13px" py={3} display={c.hideBelow ? { base: "none", [c.hideBelow]: "table-cell" } : undefined} borderBottomWidth="1px" borderColor="border" bg="transparent">
                {c.header}
              </Table.ColumnHeader>))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (<Table.Row key={rowKey(row)} bg="transparent" onClick={onRowClick ? () => onRowClick(row) : undefined} cursor={onRowClick ? "pointer" : "default"} _hover={onRowClick ? { bg: "bg.muted" } : undefined}>
              {columns.map((c) => (<Table.Cell key={c.key} textAlign={c.align ?? "left"} py={3} fontSize="sm" color="fg" display={c.hideBelow ? { base: "none", [c.hideBelow]: "table-cell" } : undefined}>
                  {c.render(row)}
                </Table.Cell>))}
            </Table.Row>))}
        </Table.Body>
      </Table.Root>
      {rows.length === 0 && (<Text color="fg.muted" fontSize="sm" textAlign="center" py={10}>{empty}</Text>)}
    </Box>);
}
