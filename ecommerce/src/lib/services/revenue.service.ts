import type mongoose from "mongoose";
import connectToDatabase from "@/lib/db";
import RevenueEntry from "@/models/RevenueEntry";

/**
 * Revenue rules:
 *  - DELIVERED  -> SALE entry   (+ order total)
 *  - RETURNED   -> REFUND entry (- order total)
 *  - any other status never counts toward revenue.
 * Entries are keyed on (order, type) so repeated status updates never
 * create duplicate ledger rows.
 */
export async function recordRevenueForStatus(
  orderId: string | mongoose.Types.ObjectId,
  orderTotal: number,
  newStatus: string
): Promise<void> {
  await connectToDatabase();

  if (newStatus === "DELIVERED") {
    await RevenueEntry.updateOne(
      { order: orderId, type: "SALE" },
      {
        $setOnInsert: {
          order: orderId,
          type: "SALE",
          amount: Math.max(0, orderTotal),
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
    return;
  }

  if (newStatus === "RETURNED") {
    await RevenueEntry.updateOne(
      { order: orderId, type: "REFUND" },
      {
        $setOnInsert: {
          order: orderId,
          type: "REFUND",
          amount: -Math.abs(orderTotal),
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  }
}

export interface RevenueSummary {
  today: number;
  yesterday: number;
  thisWeek: number;
  lastWeek: number;
  thisMonth: number;
  total: number;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * Revenue is the sum of every ledger entry (sales positive, refunds
 * negative) whose createdAt falls inside the requested window.
 */
async function sumRevenue(from: Date, to?: Date): Promise<number> {
  const match: Record<string, unknown> = { createdAt: { $gte: from } };
  if (to) {
    (match.createdAt as Record<string, Date>).$lt = to;
  }
  const result = await RevenueEntry.aggregate<{ _id: null; total: number }>([
    { $match: match },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return result[0]?.total ?? 0;
}

export async function getRevenueSummary(): Promise<RevenueSummary> {
  await connectToDatabase();

  const now = new Date();
  const todayStart = startOfDay(now);
  const yesterdayStart = addDays(todayStart, -1);
  const tomorrowStart = addDays(todayStart, 1);
  const weekStart = addDays(todayStart, -6); // rolling 7-day window
  const lastWeekStart = addDays(todayStart, -13);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    today,
    yesterday,
    thisWeek,
    lastWeek,
    thisMonth,
    total,
  ] = await Promise.all([
    sumRevenue(todayStart, tomorrowStart),
    sumRevenue(yesterdayStart, todayStart),
    sumRevenue(weekStart, tomorrowStart),
    sumRevenue(lastWeekStart, weekStart),
    sumRevenue(monthStart, tomorrowStart),
    sumRevenue(new Date(0)),
  ]);

  return {
    today,
    yesterday,
    thisWeek,
    lastWeek,
    thisMonth,
    total,
  };
}

export interface RevenuePoint {
  date: string;
  revenue: number;
}

/** Daily revenue series for charts over the trailing `days` window. */
export async function getRevenueSeries(days = 14): Promise<RevenuePoint[]> {
  await connectToDatabase();

  const now = new Date();
  const start = startOfDay(addDays(now, -(days - 1)));

  const rows = await RevenueEntry.aggregate<{ _id: string; total: number }>([
    { $match: { createdAt: { $gte: start } } },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const byDate = new Map(rows.map((row) => [row._id, row.total]));
  const series: RevenuePoint[] = [];
  for (let i = 0; i < days; i += 1) {
    const day = addDays(start, i);
    const key = day.toISOString().slice(0, 10);
    series.push({ date: key, revenue: byDate.get(key) ?? 0 });
  }
  return series;
}
