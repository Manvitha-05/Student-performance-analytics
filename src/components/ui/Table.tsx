"use client";

import { motion } from "framer-motion";

interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (item: T) => React.ReactNode;
  align?: "left" | "center" | "right";
  width?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  onRowClick?: (item: T) => void;
  emptyMessage?: string;
  striped?: boolean;
  hoverable?: boolean;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  emptyMessage = "No data available",
  striped = false,
  hoverable = true,
}: TableProps<T>) {
  const containerStyle: React.CSSProperties = {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    border: "1px solid #f3f4f6",
    boxShadow: "0 4px 12px rgba(128, 0, 32, 0.04)",
    overflow: "hidden",
  };

  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
  };

  const headerRowStyle: React.CSSProperties = {
    background: "linear-gradient(135deg, #fdf2f4 0%, #fff 100%)",
    borderBottom: "1px solid #f3f4f6",
  };

  const headerCellStyle = (align: string = "left"): React.CSSProperties => ({
    padding: "16px 20px",
    textAlign: align as "left" | "center" | "right",
    fontSize: "12px",
    fontWeight: 600,
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  });

  const bodyCellStyle = (align: string = "left"): React.CSSProperties => ({
    padding: "16px 20px",
    textAlign: align as "left" | "center" | "right",
    fontSize: "14px",
    color: "#374151",
  });

  const emptyRowStyle: React.CSSProperties = {
    padding: "48px 20px",
    textAlign: "center",
    color: "#9ca3af",
    fontSize: "15px",
  };

  return (
    <div style={containerStyle}>
      <div style={{ overflowX: "auto" }}>
        <table style={tableStyle}>
          <thead>
            <tr style={headerRowStyle}>
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  style={{
                    ...headerCellStyle(column.align),
                    width: column.width,
                  }}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={emptyRowStyle}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <svg
                      width="48"
                      height="48"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#d1d5db"
                      strokeWidth="1.5"
                    >
                      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                      <polyline points="13 2 13 9 20 9" />
                    </svg>
                    {emptyMessage}
                  </div>
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <motion.tr
                  key={keyExtractor(item)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.03 }}
                  onClick={() => onRowClick?.(item)}
                  style={{
                    backgroundColor:
                      striped && index % 2 === 1 ? "#fafafa" : "transparent",
                    borderBottom: "1px solid #f9fafb",
                    cursor: onRowClick ? "pointer" : "default",
                    transition: "background-color 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (hoverable) {
                      e.currentTarget.style.backgroundColor = "#fdf2f4";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (hoverable) {
                      e.currentTarget.style.backgroundColor =
                        striped && index % 2 === 1 ? "#fafafa" : "transparent";
                    }
                  }}
                >
                  {columns.map((column) => (
                    <td
                      key={String(column.key)}
                      style={{
                        ...bodyCellStyle(column.align),
                        width: column.width,
                      }}
                    >
                      {column.render
                        ? column.render(item)
                        : String(
                            (item as Record<string, unknown>)[
                              column.key as string
                            ] ?? "",
                          )}
                    </td>
                  ))}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
