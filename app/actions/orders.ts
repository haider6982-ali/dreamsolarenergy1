"use server";

import {
  placeOrder,
  type PlaceOrderPayload,
} from "@/lib/server/services/orders.service";

export async function createOrderAction(orderData: PlaceOrderPayload) {
  return placeOrder(orderData);
}
