import { z } from "zod";

export const SEATING = ["No preference", "Dining", "Shisha lounge"] as const;
export const PARTY_SIZES = [
  ...Array.from({ length: 12 }, (_, i) => String(i + 1)),
  "13–20",
  "20+",
] as const;

const optionalText = (max: number) =>
  z.string().trim().max(max, `Please keep this under ${max} characters.`);

/** YYYY-MM-DD for "today" in the user's (or server's) local time. */
export const todayISO = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

/** Shared by the form (client) and the server action. */
export const inquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please tell us your name.")
    .max(100, "Please keep this under 100 characters."),
  email: z.email("Please enter a valid email address."),
  partySize: z.enum(PARTY_SIZES, "Please choose a party size."),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date.")
    // One day of slack for timezone differences between browser and server.
    .refine(
      (v) => Date.parse(v) >= Date.parse(todayISO()) - 864e5,
      "Please choose a date from today onwards.",
    ),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Please choose a time."),
  seating: z.enum(SEATING),
  notes: optionalText(1000),
  dietary: optionalText(1000),
  /** Honeypot: real visitors never see or fill this. */
  company: z.string().max(0).optional(),
});

export type InquiryInput = z.input<typeof inquirySchema>;
export type Inquiry = z.output<typeof inquirySchema>;

export type InquiryResult =
  | { ok: true; delivered: boolean }
  | { ok: false; error: string };
