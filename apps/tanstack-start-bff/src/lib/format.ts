const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 0,
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatCurrency(cents: number): string {
  return currencyFormatter.format(cents / 100);
}

export function formatPercent(rate: number): string {
  return percentFormatter.format(rate);
}

export function formatDateTime(iso: string | null): string {
  if (!iso) {
    return "Not available";
  }

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return `${dateTimeFormatter.format(date)} UTC`;
}

export function formatStatus(status: string): string {
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
