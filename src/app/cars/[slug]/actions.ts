"use server";

import { siteConfig } from "@/config/site";
import { env } from "@/env";
import { createDeliverer } from "@/lib/booking/deliver";
import { formDataToBookingInput } from "@/lib/booking/schema";
import { submitBooking, type BookingResult } from "@/lib/booking/service";
import { todayIn } from "@/lib/dates";

/** `null` until the form has been sent once. */
export type BookingFormState = BookingResult | null;

const deliver = createDeliverer({
  webhookUrl: env.BOOKING_WEBHOOK_URL,
  nodeEnv: env.NODE_ENV,
});

export async function requestBooking(
  _previous: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  return submitBooking(formDataToBookingInput(formData), {
    today: todayIn(siteConfig.timeZone),
    deliver,
  });
}
