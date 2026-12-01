import { listOrders } from "@/lib/server/services/orders.service";
export type { OrderRow } from "@/lib/server/repositories/orders.repository";

export async function fetchOrders() {
  return listOrders();
}
