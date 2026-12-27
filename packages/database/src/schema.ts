import { pgTable, uuid, varchar, timestamp, pgEnum, integer } from "drizzle-orm/pg-core";
export const roomVisibility = pgEnum("room_visibility", ["public", "private"]);
export const roomStatus = pgEnum("room_status", ["active", "finished", "closed"]);
export const rooms = pgTable("rooms", { id: uuid("id").defaultRandom().primaryKey(), code: varchar("code", { length: 6 }).notNull().unique(), name: varchar("name", { length: 60 }).notNull(), visibility: roomVisibility("visibility").notNull().default("public"), status: roomStatus("status").notNull().default("active"), createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow() });
export const matchScores = pgTable("match_scores", { id: uuid("id").defaultRandom().primaryKey(), matchId: uuid("match_id").notNull(), teamA: integer("team_a").notNull().default(0), teamB: integer("team_b").notNull().default(0), updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow() });
