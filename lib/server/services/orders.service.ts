import {
  deleteOrderById,
  findAllOrders,
  insertOrder,
  updateOrderStatusById,
  type CreateOrderInput,
  type OrderRow,
} from "@/lib/server/repositories/orders.repository";
import { fail, ok } from "@/lib/server/utils/responses";
import { revalidateOrders } from "@/lib/server/utils/revalidate";
import { generateOrderNumber } from "@/lib/server/utils/slug";
import { verifyAdminSession } from "./auth.service";

export type PlaceOrderPayload = Omit<CreateOrderInput, "orderNumber">;

export async function listOrders(): Promise<OrderRow[]> {
  return findAllOrders();
}

export async function placeOrder(payload: PlaceOrderPayload): Promise<{
  success: boolean;
  orderNumber: string;
  orderId?: string;
  error?: string;
}> {
  const orderNumber = generateOrderNumber();

  try {
    if (!payload.customerName?.trim() || !payload.phone?.trim()) {
      return {
        success: false,
        orderNumber,
        error: "Customer name and phone number are required.",
      };
    }

    const res = await insertOrder({
      ...payload,
      orderNumber,
    });

    if (res.error) {
      return {
        success: false,
        orderNumber: res.orderNumber,
        error: res.error,
      };
    }

    revalidateOrders();
    return {
      success: true,
      orderNumber: res.orderNumber,
      orderId: res.id,
    };
  } catch (err) {
    return {
      success: false,
      orderNumber,
      error: err instanceof Error ? err.message : "Failed to create order.",
    };
  }
}

export async function changeOrderStatus(
  id: string,
  orderStatus: string,
  paymentStatus?: string
) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const res = await updateOrderStatusById(id, orderStatus, paymentStatus);
    if (res.error) return fail(res.error);

    revalidateOrders();
    return ok();
  } catch (err) {
    return fail(err, "Failed to update order status");
  }
}

export async function removeOrder(id: string) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const res = await deleteOrderById(id);
    if (res.error) return fail(res.error);

    revalidateOrders();
    return ok();
  } catch (err) {
    return fail(err, "Failed to delete order");
  }
}
