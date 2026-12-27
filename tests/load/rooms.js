import http from "k6/http";
import { check, sleep } from "k6";
export const options = { scenarios: { health: { executor: "constant-vus", vus: 10, duration: "30s" } }, thresholds: { http_req_failed: ["rate<0.01"], http_req_duration: ["p(95)<500"] } };
export default function () { const base = __ENV.BASE_URL || "http://127.0.0.1:3000"; const res = http.get(`${base}/health`); check(res, { "health is 200": (r) => r.status === 200 }); sleep(1); }
