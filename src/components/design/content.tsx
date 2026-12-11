"use client";

import { useState } from "react";
import { ArrowRight, Inbox, PackageOpen, ShoppingBag, Trash2 } from "lucide-react";
import { formatBusinessDate, formatDateTime } from "@/lib/date-utils";
import { useDisplayTimeZone } from "@/lib/timezone";
import { DataTable, DetailRow, Field, type Column } from "@/components/shared";
import { EmptyState } from "@/components/shared/empty-state";
import { IdText } from "@/components/shared/id-text";
import { PersonCell } from "@/components/shared/person-cell";
import { SectionCard } from "@/components/shared/section-card";
import { Sparkline } from "@/components/shared/sparkline";
import { StatsCard } from "@/components/shared/stats-card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/status-badge";
import { Caption, Showcase } from "./showcase";

// Sample rows for the design page, and nothing else. A module's data comes
// from its own hooks.
//
// Money is written out here, already formatted, because the design page uses
// only parts `ncube remove` can't take out, and `numeric` is optional. A real
// module keeps money a decimal string and renders it with formatMoney, or
// formatMoneyShort on a tile with no room (`@/lib/numeric`, rule 12).
interface SampleOrder {
  id: string;
  reference: string;
  customer: string;
  city: string;
  dueDate: string;
  /** As formatMoney would print it. See above. */
  total: string;
  paid: boolean;
}

const SAMPLE_ORDERS: SampleOrder[] = [
  { id: "1", reference: "ORD-1042", customer: "Ravi Kumar", city: "Kochi", dueDate: "2026-09-24", total: "₹18,450", paid: true },
  { id: "2", reference: "ORD-1043", customer: "Anita Joseph", city: "Pune", dueDate: "2026-09-28", total: "₹6,240", paid: false },
  { id: "3", reference: "ORD-1044", customer: "Meera Nair", city: "Chennai", dueDate: "2026-10-02", total: "₹1,12,900", paid: false },
];

// IDs in mono, people as PersonCell, money right-aligned, one status pill.
// `freeze` and `hideable: false` on the column you read a row by.
const COLUMNS: Column<SampleOrder>[] = [
  { key: "reference", header: "Order", mobilePrimary: true, freeze: true, hideable: false, cell: (row) => <IdText>{row.reference}</IdText> },
  { key: "customer", header: "Customer", cell: (row) => <PersonCell name={row.customer} detail={row.city} /> },
  { key: "dueDate", header: "Due", cell: (row) => formatBusinessDate(row.dueDate) },
  {
    key: "total",
    header: "Total",
    className: "text-right font-medium",
    headerClassName: "text-right",
    cell: (row) => row.total,
  },
  {
    key: "paid",
    header: "Status",
    cell: (row) => <StatusBadge tone={row.paid ? "success" : "warning"} label={row.paid ? "Paid" : "Unpaid"} />,
  },
];

export function DataSection() {
  const timeZone = useDisplayTimeZone();
  return (
    <Showcase
      id="data"
      title="Data"
      note="A list page is always <DataView>, which wraps this table with search, filters, paging, the Columns button, and the empty and error states. The table turns into cards on a phone. Read-only values use <DetailRow>."
    >
      <div className="space-y-6">
        <DataTable columns={COLUMNS} data={SAMPLE_ORDERS} keyExtractor={(row) => row.id} />
        <div className="max-w-md rounded-lg border border-border p-4">
          <Caption>DetailRow</Caption>
          <DetailRow label="Customer" value="Ravi Kumar" />
          <DetailRow label="Created" value={formatDateTime("2026-09-24T09:30:00Z", { timeZone })} />
          <DetailRow label="Notes" value={null} />
        </div>
      </div>
    </Showcase>
  );
}

export function CardsSection() {
  return (
    <Showcase
      id="cards"
      title="Cards"
      note="StatsCard for a number, SectionCard for anything with a title. A status colour sits in a dot beside the label, and the number stays ink, in the heading face. Sparkline for a trend, with its figure written beside it."
    >
      <div className="stagger grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatsCard title="Orders this month" value={128} />
        <StatsCard title="Shipped" value={96} tone="success" />
        <StatsCard title="Waiting on payment" value={23} tone="warning" />
        {/* A tile has no room for ₹9,95,453, so formatMoneyShort's ₹9.95L. Never on a bill. */}
        <StatsCard title="Expected this month" value="₹9.95L" />
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <StatsCard title="Target" value="56%" meter={56} description="₹5.6L of ₹10L" />
        <StatsCard title="Collected" value="₹12,75,000" trend={{ value: 8 }} description="this week" />
        <StatsCard title="Loading" value={0} isLoading />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <SectionCard title="Orders, last 14 days" description={"<Sparkline area fromZero className=\"h-16 text-primary\">"}>
          <Sparkline values={[8, 9, 7, 10, 12, 11, 9, 13, 14, 12, 15, 16, 14, 18]} label="Orders each day, last 14 days" area fromZero className="h-16 text-primary" />
        </SectionCard>
        <SectionCard title="Returns, last 14 days" description="A plain line in the tile's tone: text-success">
          <Sparkline values={[6, 5, 6, 4, 4, 5, 3, 3, 2, 3, 2, 2, 1, 1]} label="Returns each day, last 14 days" className="h-10 text-success" />
        </SectionCard>
      </div>
      <SectionCard
        className="mt-3"
        title="Due this week"
        action={<Button variant="link" size="sm">All orders <ArrowRight /></Button>}
        flush
      >
        <ul className="divide-y">
          {SAMPLE_ORDERS.map((order) => (
            <li key={order.id} className="px-5 py-3">
              <PersonCell
                name={order.customer}
                detail={<><IdText>{order.reference}</IdText> · due {formatBusinessDate(order.dueDate)}</>}
                trailing={<StatusBadge label={order.paid ? "Paid" : "Unpaid"} tone={order.paid ? "success" : "warning"} />}
              />
            </li>
          ))}
        </ul>
      </SectionCard>
    </Showcase>
  );
}

export function EmptySection() {
  return (
    <Showcase
      id="empty"
      title="Empty states"
      note="Say what is missing and what fills it. One button that makes the first record. A search that matches nothing is not an empty state: DataView says so itself."
    >
      <div className="grid gap-3 md:grid-cols-2">
        <SectionCard title="Orders">
          <EmptyState icon={ShoppingBag} title="No orders yet" description="Orders you create show up here." action={<Button size="sm">Create an order</Button>} />
        </SectionCard>
        <SectionCard title="Today's deliveries">
          <EmptyState icon={PackageOpen} title="Nothing goes out today" description="The next delivery is ORD-1044, on Friday." />
        </SectionCard>
      </div>
    </Showcase>
  );
}

export function DialogsSection() {
  const [panelOpen, setPanelOpen] = useState(false);
  const [centredOpen, setCentredOpen] = useState(false);

  return (
    <Showcase
      id="dialogs"
      title="Dialogs"
      note="Always <Modal>. Opening a record from a list is the side panel. Starting something new is placement=&quot;center&quot;, with a kicker naming the module and a line saying what it does. A phone gets a bottom sheet either way. Enter presses the footer button marked type=&quot;submit&quot;. A destructive action asks first, in an AlertDialog."
    >
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setPanelOpen(true)}>Side panel</Button>
        <Button variant="outline" onClick={() => setCentredOpen(true)}>Centred</Button>
        <DeleteConfirm />
      </div>
      <SidePanelSample isOpen={panelOpen} onClose={() => setPanelOpen(false)} />
      <CentredSample isOpen={centredOpen} onClose={() => setCentredOpen(false)} />
    </Showcase>
  );
}

function SidePanelSample({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="ORD-1042"
      footer={
        <div className="flex justify-end gap-2 p-4">
          <Button variant="outline" onClick={onClose}>Close</Button>
        </div>
      }
    >
      <DetailRow label="Customer" value="Ravi Kumar" />
      <DetailRow label="Due" value={formatBusinessDate("2026-09-24")} />
      <DetailRow label="Status" value={<StatusBadge tone="success" label="Paid" />} />
    </Modal>
  );
}

function CentredSample({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [customer, setCustomer] = useState("");
  // The panel stays mounted while closed, so it clears on the way out. The unsaved-work
  // guard compares against the empty form it opened with.
  const close = () => {
    setCustomer("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title="New order"
      placement="center"
      kicker={<><Inbox />Orders</>}
      description="Start an order for a customer. You add the items next."
      isDirty={customer !== ""}
      footer={
        <div className="flex justify-end gap-2 p-4">
          <Button variant="outline" onClick={close}>Cancel</Button>
          <Button type="submit" onClick={close}>Create</Button>
        </div>
      }
    >
      <Field label="Customer" required hint="Type something, then press Escape">
        <Input value={customer} onChange={(e) => setCustomer(e.target.value)} />
      </Field>
    </Modal>
  );
}

function DeleteConfirm() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive"><Trash2 />Delete</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this order?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
