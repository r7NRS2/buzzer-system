import { z } from "zod";

export const TeamSchema = z.enum(["A", "B"]);
export const RoomVisibilitySchema = z.enum(["public", "private"]);
export const CreateRoomSchema = z.object({ name: z.string().trim().min(1).max(60), visibility: RoomVisibilitySchema.default("public") });
export const JoinRoomSchema = z.object({ code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{6}$/), name: z.string().trim().min(1).max(24) });
export const Roles = ["guest", "player", "judge", "platform_admin"] as const;
export type Role = typeof Roles[number];
export const Permissions = { "room:join": ["guest", "player", "judge"], "room:press": ["player"], "room:manage": ["judge"], "platform:monitor": ["platform_admin"] } as const;
export const WsEvents = { roomCreate: "room:create", roomJoin: "room:join", roomState: "room:state", roomClosed: "room:closed", teamSelect: "team:select", press: "press", ownerAction: "owner:action" } as const;
export type Team = z.infer<typeof TeamSchema>;
export type CreateRoomInput = z.infer<typeof CreateRoomSchema>;
export type JoinRoomInput = z.infer<typeof JoinRoomSchema>;
