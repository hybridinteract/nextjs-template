"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { DataView, useDataView, type FilterConfig, type SortOption } from "@/components/data-view";
import { DetailRow, IdText, PersonCell, SectionCard, type Column } from "@/components/shared";
import { Modal } from "@/components/ui/modal";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { formatBusinessDate } from "@/lib/date-utils";
import { notify } from "@/lib/toast";

// The design page's working list. Everything a list page gets from DataView,
// on sample rows: search, a filter, sort, paging, picking rows, and the Columns
// button that hides and pins columns. It goes with DataView: `ncube remove
// data-view` deletes this file and its page.
//
// Money is written out, already formatted, so the page still compiles after
// `ncube remove numeric`. A real module renders a decimal string with
// formatMoney (`@/lib/numeric`, rule 12).

type OrderStatus = "draft" | "confirmed" | "shipped" | "delivered" | "cancelled";
type PaymentStatus = "paid" | "part" | "unpaid";

interface DemoOrder {
  id: string;
  reference: string;
  customer: string;
  /** The customer's code. Sample rows carry no phone numbers: a made-up one can be someone's real one. */
  code: string;
  city: string;
  channel: string;
  status: OrderStatus;
  placed: string;
  due: string;
  items: number;
  rep: string;
  delivery: string;
  payment: PaymentStatus;
  /** These three as formatMoney would print them. See above. */
  total: string;
  paid: string;
  balance: string;
}

const STATUS: Record<OrderStatus, { label: string; tone: StatusTone }> = {
  draft: { label: "Draft", tone: "neutral" },
  confirmed: { label: "Confirmed", tone: "upcoming" },
  shipped: { label: "Shipped", tone: "info" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

const PAYMENT: Record<PaymentStatus, { label: string; tone: StatusTone }> = {
  paid: { label: "Paid", tone: "success" },
  part: { label: "Part paid", tone: "warning" },
  unpaid: { label: "Unpaid", tone: "warning" },
};

const CUSTOMERS = [
  "Ravi Kumar", "Anita Joseph", "Meera Nair", "Arjun Menon", "Fatima Shaikh", "Vikram Rao",
  "Lakshmi Iyer", "Rahul Verma", "Sneha Pillai", "Imran Khan", "Divya Sharma", "Thomas George",
];
const CITIES = ["Kochi", "Pune", "Chennai", "Bengaluru", "Mumbai", "Hyderabad", "Delhi"];
const CHANNELS = ["Website", "Phone", "Walk-in", "Partner"];
const STATUSES: OrderStatus[] = ["confirmed", "shipped", "delivered", "draft", "delivered", "cancelled"];
const REPS = ["Asha Thomas", "Nikhil Das", "Priya Menon"];
const DELIVERY = ["Courier", "Own van", "Pickup"];
const PAYMENTS: PaymentStatus[] = ["paid", "part", "unpaid", "paid"];

/** Rupees in Indian grouping, the way formatMoney prints them: 112900 → ₹1,12,900. */
function rupees(amount: number): string {
  const digits = String(amount);
  if (digits.length <= 3) return `₹${digits}`;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `₹${rest},${lastThree}`;
}

function day(month: number, date: number): string {
  return `2026-${String(month).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
}

/** What has been paid of a total, by how far the order's payment has got. */
function paidOf(amount: number, payment: PaymentStatus): number {
  if (payment === "paid") return amount;
  if (payment === "part") return Math.round(amount / 2);
  return 0;
}

function demoOrder(i: number): DemoOrder {
  const amount = 1850 + ((i * 7919) % 120000);
  const payment = PAYMENTS[i % PAYMENTS.length];
  const paid = paidOf(amount, payment);
  return {
    id: `o${i + 1}`,
    reference: `ORD-${1042 + i}`,
    customer: CUSTOMERS[i % CUSTOMERS.length],
    code: `C-${1001 + (i % CUSTOMERS.length)}`,
    city: CITIES[i % CITIES.length],
    channel: CHANNELS[i % CHANNELS.length],
    status: STATUSES[i % STATUSES.length],
    placed: day(11, (i % 28) + 1),
    due: day(12, ((i * 3) % 28) + 1),
    items: (i % 7) + 1,
    rep: REPS[i % REPS.length],
    delivery: DELIVERY[i % DELIVERY.length],
    payment,
    total: rupees(amount),
    paid: rupees(paid),
    balance: rupees(amount - paid),
  };
}

const ORDERS: DemoOrder[] = Array.from({ length: 36 }, (_, i) => demoOrder(i));

const FILTERS: FilterConfig[] = [
  {
    key: "status",
    label: "Status",
    type: "multiselect",
    options: Object.entries(STATUS).map(([value, { label }]) => ({ value, label })),
  },
];

const SORTS: SortOption[] = [
  { field: "reference", label: "Order" },
  { field: "due", label: "Due date" },
];

type DemoParams = Record<string, string | number | string[] | undefined>;

/** Whether a row passes the search and the status filter, as a backend would decide. */
function matches(order: DemoOrder, params: DemoParams): boolean {
  const search = String(params.search ?? "").toLowerCase();
  const picked = params.status === undefined ? [] : [params.status].flat().map(String);
  const text = `${order.reference} ${order.customer}`.toLowerCase();
  if (search && !text.includes(search)) return false;
  if (picked.length && !picked.includes(order.status)) return false;
  return true;
}

/** Stands in for a list endpoint: filters, sorts and pages the sample rows. */
function useDemoOrders(params: DemoParams) {
  return useQuery({
    queryKey: ["design-demo-orders", params],
    queryFn: async () => {
      const found = ORDERS.filter((order) => matches(order, params));
      const sortBy = params.sort_by as "reference" | "due" | undefined;
      const direction = params.sort_order === "desc" ? -1 : 1;
      const sorted = sortBy ? [...found].sort((a, b) => a[sortBy].localeCompare(b[sortBy]) * direction) : found;
      const skip = Number(params.skip ?? 0);
      const limit = Number(params.limit ?? 10);
      return { items: sorted.slice(skip, skip + limit), total: sorted.length };
    },
    placeholderData: (previous) => previous,
  });
}

// Fourteen columns, so the table is wider than a laptop's page and scrolls
// sideways. The order is pinned and can't be hidden: it's what you read a row by.
const COLUMNS: Column<DemoOrder>[] = [
  { key: "reference", header: "Order", sortable: true, mobilePrimary: true, freeze: true, hideable: false, cell: (o) => <IdText>{o.reference}</IdText> },
  { key: "customer", header: "Customer", cell: (o) => <PersonCell name={o.customer} detail={<IdText>{o.code}</IdText>} /> },
  { key: "status", header: "Status", cell: (o) => <StatusBadge label={STATUS[o.status].label} tone={STATUS[o.status].tone} /> },
  { key: "city", header: "City" },
  { key: "channel", header: "Channel", mobileHidden: true },
  { key: "placed", header: "Placed", mobileHidden: true, cell: (o) => formatBusinessDate(o.placed) },
  { key: "due", header: "Due", sortable: true, cell: (o) => formatBusinessDate(o.due) },
  { key: "items", header: "Items", className: "text-right tabular-nums", headerClassName: "text-right", mobileHidden: true },
  { key: "rep", header: "Sales rep", mobileHidden: true },
  { key: "delivery", header: "Delivery", mobileHidden: true },
  { key: "payment", header: "Payment", cell: (o) => <StatusBadge label={PAYMENT[o.payment].label} tone={PAYMENT[o.payment].tone} /> },
  { key: "total", header: "Total", className: "text-right font-medium tabular-nums", headerClassName: "text-right", cell: (o) => o.total },
  { key: "paid", header: "Paid", className: "text-right tabular-nums", headerClassName: "text-right", mobileHidden: true },
  { key: "balance", header: "Balance", className: "text-right tabular-nums", headerClassName: "text-right", mobileHidden: true },
];

export function DesignTables() {
  const params = useDataView({ namespace: "orders", pageSize: 10, defaultSort: { field: "reference", order: "asc" }, filters: FILTERS });
  const query = useDemoOrders(params.apiParams);
  const [open, setOpen] = useState<DemoOrder | null>(null);

  return (
    <div className="space-y-6">
      <SectionCard title="Try it" description="Everything here works on sample rows. Your choices stay in this browser.">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>Press <strong className="text-foreground">Columns</strong>. Untick City to hide it, then pin Customer.</li>
          <li>Scroll the table sideways. The pinned columns stay at the left edge.</li>
          <li>Search, filter by status, sort by due date, or go to page 2. The address keeps it all.</li>
          <li>Tick a few rows for the bulk bar. Open a row for its side panel.</li>
          <li>On a phone the table turns into cards, and Columns steps aside.</li>
        </ul>
      </SectionCard>

      <DataView
        params={params}
        columns={COLUMNS}
        data={query.data?.items ?? []}
        total={query.data?.total ?? 0}
        isLoading={query.isLoading}
        isPending={query.isPending}
        error={query.error}
        onRetry={query.refetch}
        keyExtractor={(order) => order.id}
        onRowClick={setOpen}
        filters={FILTERS}
        sortOptions={SORTS}
        searchPlaceholder="Search orders or customers…"
        entityName={{ one: "order", many: "orders" }}
        bulk={{
          customActions: [
            {
              key: "export",
              label: "Export",
              onClick: (ids, done) => {
                notify.success(`${ids.length} orders would be exported`);
                done();
              },
            },
          ],
        }}
      />

      <Modal isOpen={open !== null} onClose={() => setOpen(null)} title={open?.reference ?? ""} kicker="Order" size="small">
        {open && (
          <div className="space-y-1">
            <DetailRow label="Customer" value={open.customer} />
            <DetailRow label="Customer code" value={<IdText>{open.code}</IdText>} />
            <DetailRow label="Status" value={<StatusBadge label={STATUS[open.status].label} tone={STATUS[open.status].tone} />} />
            <DetailRow label="City" value={open.city} />
            <DetailRow label="Channel" value={open.channel} />
            <DetailRow label="Placed" value={formatBusinessDate(open.placed)} />
            <DetailRow label="Due" value={formatBusinessDate(open.due)} />
            <DetailRow label="Items" value={open.items} />
            <DetailRow label="Sales rep" value={open.rep} />
            <DetailRow label="Delivery" value={open.delivery} />
            <DetailRow label="Payment" value={<StatusBadge label={PAYMENT[open.payment].label} tone={PAYMENT[open.payment].tone} />} />
            <DetailRow label="Total" value={open.total} />
            <DetailRow label="Paid" value={open.paid} />
            <DetailRow label="Balance" value={open.balance} />
          </div>
        )}
      </Modal>
    </div>
  );
}
