import { NextRequest, NextResponse } from "next/server";
import {
  getRequiredInventoryForSetup,
  doTimingsOverlap,
  EventTiming,
} from "@/lib/inventory/availability";
import { getNeonSql } from "@/lib/neon/client";
import { INITIAL_INVENTORY, CurrentInventory } from "@/lib/data/inventory";
import { getInMemoryBookings } from "@/lib/firestore/bookings";

export const runtime = "edge";

async function evaluateAvailability(params: {
  date: string;
  category: "dj" | "instrument" | "custom";
  packageId?: string;
  customItems?: { itemId: string; quantity: number }[];
  startTime?: string;
  endTime?: string;
  timing?: string;
  slot?: string;
}) {
  const { date, category, packageId, customItems, startTime, endTime, timing, slot } = params;
  const timingContext: EventTiming = { startTime, endTime, timing, slot };

  const requirements = getRequiredInventoryForSetup({
    category,
    packageId,
    customItems,
  });

  // If no requirements, item is always available
  if (!requirements || requirements.length === 0) {
    return {
      success: true,
      date,
      timing: timingContext,
      available: true,
      status: "AVAILABLE",
      bottleneck: null,
      remainingDetails: {},
      tally: {},
      message: "Setup is fully available for your selected date & time slot",
    };
  }

  // Check if Neon DATABASE_URL is configured; if not, assume available
  const databaseUrl = process.env.DATABASE_URL || process.env.DATABASE_URL_UNPOOLED;
  if (!databaseUrl) {
    return {
      success: true,
      date,
      timing: timingContext,
      available: true,
      status: "AVAILABLE",
      bottleneck: null,
      remainingDetails: {},
      tally: {},
      message: "Setup is available for your selected date & time slot",
    };
  }

  try {
    const sql = getNeonSql();

    // Query active bookings for date
    const activeRows = await sql`
      SELECT setup, event_date, start_time, end_time, timing_slot, status
      FROM bookings
      WHERE event_date = ${date}
        AND status IN ('pending', 'confirmed');
    `;

    const existingBookings = activeRows.map((r: any) => ({
      setup: r.setup || {},
      event: {
        date: r.event_date,
        startTime: r.start_time,
        endTime: r.end_time,
        timing: r.timing_slot,
      },
      status: r.status,
    }));

    // Query current inventory from Neon DB
    const invRows = await sql`SELECT key, total_stock FROM inventory;`;
    const currentInventory: CurrentInventory = { ...INITIAL_INVENTORY };
    if (invRows && invRows.length > 0) {
      for (const row of invRows) {
        if (row.key in currentInventory) {
          (currentInventory as any)[row.key] = row.total_stock;
        }
      }
    }

    // Check availability - if we can't determine stock for an item, assume available
    let allAvailable = true;
    let bottleneckItem: string | null = null;
    const remainingDetails: Record<string, { total: number; remaining: number; needed: number }> = {};

    for (const req of requirements) {
      const stock = (currentInventory as any)[req.itemKey];
      if (!stock) {
        // Item not in inventory - assume available
        remainingDetails[req.itemKey] = { total: 0, remaining: 0, needed: req.quantity };
        continue;
      }
      const existingBookingsForItem = existingBookings.filter((b: any) => {
        if (!b.setup || !b.setup.category) return false;
        if (!doTimingsOverlap(timingContext, {
          startTime: b.event.startTime,
          endTime: b.event.endTime,
          timing: b.event.timing,
          slot: b.event.timing_slot,
        })) return false;
        const bReqs = getRequiredInventoryForSetup(b.setup);
        return bReqs.some((r: any) => r.itemKey === req.itemKey);
      });

      const consumed = existingBookingsForItem.reduce((sum: number, b: any) => {
        const bReqs = getRequiredInventoryForSetup(b.setup);
        const matching = bReqs.find((r: any) => r.itemKey === req.itemKey);
        return sum + (matching ? matching.quantity : 0);
      }, 0);

      const remaining = stock - consumed;
      remainingDetails[req.itemKey] = { total: stock, remaining, needed: req.quantity };

      if (req.quantity > remaining) {
        allAvailable = false;
        bottleneckItem = req.name;
      }
    }

    if (!allAvailable) {
      return {
        success: true,
        date,
        timing: timingContext,
        available: false,
        status: "UNAVAILABLE",
        bottleneck: bottleneckItem,
        remainingDetails,
        tally: {},
        message: `Out of Stock: ${bottleneckItem || "Equipment unavailable for this slot"}`,
      };
    }

    return {
      success: true,
      date,
      timing: timingContext,
      available: true,
      status: "AVAILABLE",
      bottleneck: null,
      remainingDetails,
      tally: {},
      message: "Setup is fully available for your selected date & time slot",
    };
  } catch (err: any) {
    console.error("Availability check error:", err?.message);
    // On error, assume available rather than blocking
    return {
      success: true,
      date,
      timing: timingContext,
      available: true,
      status: "AVAILABLE",
      bottleneck: null,
      remainingDetails: {},
      tally: {},
      message: "Setup is available for your selected date & time slot",
    };
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const category = searchParams.get("category") as "dj" | "instrument" | "custom" | null;
    const packageId = searchParams.get("packageId") || undefined;
    const startTime = searchParams.get("startTime") || undefined;
    const endTime = searchParams.get("endTime") || undefined;
    const timing = searchParams.get("timing") || undefined;
    const slot = searchParams.get("slot") || undefined;

    if (!date) {
      return NextResponse.json(
        { success: false, status: "DATE_REQUIRED", message: "Event date is required" },
        { status: 400 }
      );
    }

    if (!category) {
      return NextResponse.json(
        { success: false, status: "CATEGORY_REQUIRED", message: "Setup category is required" },
        { status: 400 }
      );
    }

    const result = await evaluateAvailability({
      date,
      category,
      packageId,
      startTime,
      endTime,
      timing,
      slot,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Availability API error:", err);
    return NextResponse.json(
      { success: false, status: "ERROR", message: "Failed to evaluate availability." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { date, category, packageId, customItems, startTime, endTime, timing, slot } = body;

    if (!date) {
      return NextResponse.json(
        { success: false, status: "DATE_REQUIRED", message: "Event date is required" },
        { status: 400 }
      );
    }

    if (!category) {
      return NextResponse.json(
        { success: false, status: "CATEGORY_REQUIRED", message: "Setup category is required" },
        { status: 400 }
      );
    }

    const result = await evaluateAvailability({
      date,
      category,
      packageId,
      customItems,
      startTime,
      endTime,
      timing,
      slot,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Availability API POST error:", err);
    return NextResponse.json(
      { success: false, status: "ERROR", message: "Failed to evaluate availability." },
      { status: 500 }
    );
  }
}
