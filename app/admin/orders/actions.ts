"use server";

import {
  changeOrderStatus,
  removeOrder,
} from "@/lib/server/services/orders.service";

export async function updateOrderStatusAction(
  id: string,
  orderStatus: string,
  paymentStatus?: string
) {
  return changeOrderStatus(id, orderStatus, paymentStatus);
}

export async function deleteOrderAction(id: string) {
  return removeOrder(id);
}
