"use server";

/**
 * Beula Audio Admin — Audit Logging
 *
 * Every admin mutation writes an audit entry to the audit_logs table with
 * actor identity, action, entity type/ID, before/after snapshots, and reason.
 * This provides an immutable compliance trail for all admin actions.
 */

import { neon } from "@neondatabase/serverless";

export interface AuditInput {
  actorUserId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  reason?: string | null;
  ip?: string | null;
  userAgent?: string | null;
}

/**
 * Record an audit entry. Failures are logged to stderr but never take down
 * the business operation.
 */
export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    const url = process.env.DATABASE_URL || process.env.DATABASE_URL_UNPOOLED;
    if (!url) return;
    const neonSql = neon(url);

    await neonSql`
      INSERT INTO audit_logs (
        actor_user_id, actor_email, action, entity_type, entity_id,
        before, after, reason, ip, user_agent, created_at
      ) VALUES (
        ${input.actorUserId ?? null},
        ${input.actorEmail ?? null},
        ${input.action},
        ${input.entityType},
        ${input.entityId},
        ${JSON.stringify(input.before ?? null)}::jsonb,
        ${JSON.stringify(input.after ?? null)}::jsonb,
        ${input.reason ?? null},
        ${input.ip ?? null},
        ${input.userAgent ?? null},
        NOW()
      )
    `;
  } catch (error) {
    console.error("[audit] failed to persist audit entry", {
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
