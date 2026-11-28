import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const createPixPayment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => data)
  .handler(async ({ data }) => {
    const { createPixPaymentHandler } = await import("./pix.server");
    return createPixPaymentHandler(data);
  });

export const checkPixPayment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { checkPixPaymentHandler } = await import("./pix.server");
    return checkPixPaymentHandler(data);
  });
