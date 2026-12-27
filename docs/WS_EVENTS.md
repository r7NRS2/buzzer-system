# WebSocket event contract

Compatibility event names retained from the current application:
- Client → server: `rooms:list`, `room:create`, `room:join`, `room:reconnect-owner`, `team:select`, `press`, `owner:action`.
- Server → client: `rooms:list`, `room:created`, `room:joined`, `room:owner-restored`, `room:state`, `room:closed`, `app:error`.

The shared package currently defines the canonical event-name subset. Payload schemas and a compatibility gateway are required next; do not change names or payloads until legacy parity tests pass.
