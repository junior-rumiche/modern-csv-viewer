"use client";

import * as React from "react";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    SortingState,
    useReactTable,
    ColumnFiltersState,
    VisibilityState,
} from "@tanstack/react-table";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, SlidersHorizontal, Search, ChevronLeft, ChevronRight, Filter, Plus, X, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    compact?: boolean;
    rowSelection?: Record<string, boolean>;
    setRowSelection?: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}

// Custom advanced column-specific filter evaluator function
const customAdvancedFilterFn = (row: any, columnId: string, filterValue: any) => {
    if (!Array.isArray(filterValue) || filterValue.length === 0) {
        return true;
    }

    const cellValue = row.getValue(columnId);
    const cellStr = cellValue === null || cellValue === undefined ? "" : String(cellValue).trim().toLowerCase();

    return filterValue.every((condition: any) => {
        const condVal = String(condition.value).trim().toLowerCase();
        const condNum = Number(condition.value);
        const cellNum = Number(cellValue);

        switch (condition.operator) {
            case "contains":
                return cellStr.includes(condVal);
            case "equals":
                return cellStr === condVal;
            case "startsWith":
                return cellStr.startsWith(condVal);
            case "endsWith":
                return cellStr.endsWith(condVal);
            case "isEmpty":
                return cellStr === "";
            case "isNotEmpty":
                return cellStr !== "";
            case "greaterThan":
                return !isNaN(cellNum) && !isNaN(condNum) && cellNum > condNum;
            case "lessThan":
                return !isNaN(cellNum) && !isNaN(condNum) && cellNum < condNum;
            default:
                return true;
        }
    });
};

export function DataTable<TData, TValue>({
    columns,
    data,
    compact = false,
    rowSelection = {},
    setRowSelection,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [globalFilter, setGlobalFilter] = React.useState("");
    const [pagination, setPagination] = React.useState({
        pageIndex: 0,
        pageSize: 20, // Default 20
    });

    // Form builder state for Advanced Filters
    const [showAdvancedFilters, setShowAdvancedFilters] = React.useState(false);
    const [selectedCol, setSelectedCol] = React.useState("");
    const [selectedOp, setSelectedOp] = React.useState("contains");
    const [filterValue, setFilterValue] = React.useState("");

    // Automatically set default selected column when builder is opened or columns list is updated
    React.useEffect(() => {
        const filterableCols = columns.map(c => (c as any).accessorKey).filter(Boolean);
        if (filterableCols.length > 0 && !selectedCol) {
            setSelectedCol(filterableCols[0]);
        }
    }, [columns, selectedCol]);

    // Apply the custom advanced filter evaluator to all columns
    const columnsWithFilterFn = React.useMemo(() => {
        return columns.map((col: any) => ({
            ...col,
            filterFn: customAdvancedFilterFn,
        })) as ColumnDef<TData, TValue>[];
    }, [columns]);

    const table = useReactTable({
        data,
        columns: columnsWithFilterFn,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onGlobalFilterChange: setGlobalFilter,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: setPagination,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            globalFilter,
            rowSelection,
            pagination,
        },
    });

    const addFilterRule = (columnId: string, operator: string, value: string) => {
        setColumnFilters((prev) => {
            const existing = prev.find((f) => f.id === columnId);
            const newCondition = { operator, value };
            if (existing) {
                return prev.map((f) => {
                    if (f.id === columnId) {
                        return {
                            ...f,
                            value: [...(f.value as any[]), newCondition],
                        };
                    }
                    return f;
                });
            } else {
                return [...prev, { id: columnId, value: [newCondition] }];
            }
        });
    };

    const removeFilterRule = (columnId: string, ruleIndex: number) => {
        setColumnFilters((prev) => {
            return prev
                .map((f) => {
                    if (f.id === columnId) {
                        const conditions = f.value as any[];
                        return {
                            ...f,
                            value: conditions.filter((_, idx) => idx !== ruleIndex),
                        };
                    }
                    return f;
                })
                .filter((f) => (f.value as any[]).length > 0);
        });
    };

    const clearAllFilters = () => {
        setColumnFilters([]);
    };

    const handleAddFilter = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCol) return;
        if (selectedOp !== 'isEmpty' && selectedOp !== 'isNotEmpty' && !filterValue.trim()) return;

        addFilterRule(selectedCol, selectedOp, filterValue);
        setFilterValue("");
    };

    return (
        <div className="space-y-4 h-full flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2 px-4 sticky left-0">
                <div className="relative max-w-sm w-full">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search all data..."
                        value={globalFilter ?? ""}
                        onChange={(event) => setGlobalFilter(event.target.value)}
                        className="pl-9 h-9 bg-background/50 border-input/60 focus:bg-background transition-colors"
                    />
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto ml-auto">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                        className={cn(
                            "h-9 border-dashed transition-colors",
                            showAdvancedFilters && "bg-secondary text-secondary-foreground"
                        )}
                    >
                        <Filter className="mr-2 h-3.5 w-3.5 text-primary" />
                        Advanced Filters
                        {columnFilters.length > 0 && (
                            <Badge variant="default" className="ml-2 h-5 w-5 p-0 flex items-center justify-center rounded-full text-[10px] bg-primary text-primary-foreground font-bold">
                                {columnFilters.reduce((acc, f) => acc + (f.value as any[]).length, 0)}
                            </Badge>
                        )}
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="h-9 border-dashed">
                                <SlidersHorizontal className="mr-2 h-3.5 w-3.5" />
                                Columns <ChevronDown className="ml-2 h-3.5 w-3.5" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="max-h-[300px] overflow-y-auto">
                            {table
                                .getAllColumns()
                                .filter((column) => column.getCanHide())
                                .map((column) => {
                                    return (
                                        <DropdownMenuCheckboxItem
                                            key={column.id}
                                            className="capitalize"
                                            checked={column.getIsVisible()}
                                            onCheckedChange={(value) => column.toggleVisibility(!!value)}
                                        >
                                            {column.id}
                                        </DropdownMenuCheckboxItem>
                                    );
                                })}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Filter Builder collapsible container */}
            <AnimatePresence>
                {showAdvancedFilters && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden px-4 pb-2"
                    >
                        <form onSubmit={handleAddFilter} className="flex flex-wrap items-end gap-3 p-4 rounded-xl border bg-card/50 shadow-inner">
                            <div className="space-y-1.5 flex-1 min-w-[150px]">
                                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Column</label>
                                <select
                                    value={selectedCol}
                                    onChange={(e) => setSelectedCol(e.target.value)}
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
                                >
                                    {table.getAllColumns()
                                        .filter(col => col.getCanFilter() && col.id !== 'select')
                                        .map((col) => (
                                            <option key={col.id} value={col.id}>
                                                {col.id}
                                            </option>
                                        ))
                                    }
                                </select>
                            </div>

                            <div className="space-y-1.5 min-w-[140px]">
                                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Operator</label>
                                <select
                                    value={selectedOp}
                                    onChange={(e) => {
                                        setSelectedOp(e.target.value);
                                        if (e.target.value === 'isEmpty' || e.target.value === 'isNotEmpty') {
                                            setFilterValue("");
                                        }
                                    }}
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
                                >
                                    <option value="contains">Contains</option>
                                    <option value="equals">Equals</option>
                                    <option value="startsWith">Starts With</option>
                                    <option value="endsWith">Ends With</option>
                                    <option value="isEmpty">Is Empty</option>
                                    <option value="isNotEmpty">Is Not Empty</option>
                                    <option value="greaterThan">Greater Than (&gt;)</option>
                                    <option value="lessThan">Less Than (&lt;)</option>
                                </select>
                            </div>

                            {selectedOp !== 'isEmpty' && selectedOp !== 'isNotEmpty' && (
                                <div className="space-y-1.5 flex-2 min-w-[200px]">
                                    <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Value</label>
                                    <Input
                                        placeholder="Enter filter value..."
                                        value={filterValue}
                                        onChange={(e) => setFilterValue(e.target.value)}
                                        className="h-9"
                                    />
                                </div>
                            )}

                            <Button type="submit" size="sm" className="h-9 gap-1.5 px-4 bg-primary text-primary-foreground hover:bg-primary/90 shadow transition-colors font-medium">
                                <Plus className="h-4 w-4" />
                                Add Filter
                            </Button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Active Filter Badges */}
            {columnFilters.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-y border-border/40 bg-muted/20">
                    <span className="text-xs font-semibold text-muted-foreground flex items-center">Active Filters:</span>
                    {columnFilters.flatMap((filter) => {
                        const conditions = filter.value as any[];
                        return conditions.map((cond, idx) => (
                            <Badge
                                key={`${filter.id}-${idx}`}
                                variant="secondary"
                                className="flex items-center gap-1 text-xs py-1 px-2.5 pr-2 bg-background border shadow-sm"
                            >
                                <span className="font-bold text-primary">{filter.id}</span>
                                <span className="opacity-70 text-[10px] uppercase font-semibold">{cond.operator}</span>
                                {cond.operator !== 'isEmpty' && cond.operator !== 'isNotEmpty' && (
                                    <span className="font-mono bg-muted/80 px-1 py-0.5 rounded border text-foreground/80">"{cond.value}"</span>
                                )}
                                <button
                                    type="button"
                                    onClick={() => removeFilterRule(filter.id, idx)}
                                    className="hover:bg-muted rounded-full p-0.5 ml-1 transition-colors outline-none focus:ring-1 focus:ring-ring"
                                    title="Remove filter"
                                >
                                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                </button>
                            </Badge>
                        ));
                    })}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearAllFilters}
                        className="h-6 text-xs px-2 text-destructive hover:bg-destructive/10 transition-colors"
                    >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        Clear All
                    </Button>
                </div>
            )}

            <div className="flex-1 rounded-xl border bg-background/50 overflow-hidden relative flex flex-col">
                <div className="overflow-auto flex-1">
                    <Table>
                        <TableHeader className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm shadow-sm">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id} className="hover:bg-transparent border-b border-border/60">
                                    {headerGroup.headers.map((header) => {
                                        return (
                                            <TableHead key={header.id} className="h-10 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                            </TableHead>
                                        );
                                    })}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <TableRow
                                        key={row.id}
                                        data-state={row.getIsSelected() && "selected"}
                                        className={cn(
                                            "hover:bg-primary/5 transition-colors border-b border-border/40 last:border-0",
                                            compact ? "h-8" : "h-12"
                                        )}
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id} className={cn("px-4", compact ? "py-1" : "py-3")}>
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={columns.length}
                                        className="h-24 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center p-8 text-muted-foreground">
                                            <Search className="h-8 w-8 mb-2 opacity-50" />
                                            <p>No results found for your search.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <div className="flex items-center justify-between space-x-2 py-2 px-2 sticky bottom-0 bg-background/80 backdrop-blur border-t z-10">
                <div className="flex-1 text-xs text-muted-foreground flex items-center gap-4">
                    {/* Pagination Text */}
                    <span>
                        Showing <strong>{table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}-{Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, table.getFilteredRowModel().rows.length)}</strong> of <strong>{table.getFilteredRowModel().rows.length}</strong> rows
                    </span>

                    {/* Page Size Selector */}
                    <div className="flex items-center gap-2">
                        <span className="opacity-70">Rows per page:</span>
                        <select
                            value={table.getState().pagination.pageSize}
                            onChange={e => {
                                table.setPageSize(Number(e.target.value))
                            }}
                            className="h-8 w-[70px] rounded-md border border-input bg-background/50 px-2 py-1 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {[15, 20, 25, 30, 50, 100].map(pageSize => (
                                <option key={pageSize} value={pageSize}>
                                    {pageSize}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-xs font-mono">
                        Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
                    </span>
                    <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
