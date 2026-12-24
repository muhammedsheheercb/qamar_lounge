"use client";

import { useAutoAnimate } from "@formkit/auto-animate/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { type ReactNode, useEffect, useState, useTransition } from "react";
import { type FieldError, useForm } from "react-hook-form";
import { submitInquiry } from "@/app/contact/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  type Inquiry,
  type InquiryInput,
  inquirySchema,
  PARTY_SIZES,
  SEATING,
  todayISO,
} from "@/lib/inquiry-schema";
import { SITE } from "@/lib/routes";
import { cn } from "@/lib/utils";

function Tip({ error, id }: { error?: FieldError; id: string }) {
  if (!error?.message) return null;
  return (
    <span id={id} className="wpcf7-not-valid-tip" role="alert">
      {error.message}
    </span>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={htmlFor} className="h6 text-ink-soft">
        {label}
        {hint && (
          <span className="ml-2 font-sans text-xs tracking-normal text-ink/70 normal-case">
            {hint}
          </span>
        )}
      </label>
      {children}
    </div>
  );
}

const mailtoFor = (v: Inquiry) => {
  const body = [
    `Name: ${v.name}`,
    `Email: ${v.email}`,
    `Party size: ${v.partySize}`,
    `Preferred date & time: ${v.date} ${v.time}`,
    `Seating: ${v.seating}`,
    v.notes && `Shisha / seating notes: ${v.notes}`,
    v.dietary && `Dietary / allergy notes: ${v.dietary}`,
  ]
    .filter(Boolean)
    .join("\n");
  const subject = `Lounge inquiry — ${v.partySize} guests, ${v.date} ${v.time}`;
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

type Status =
  | { kind: "idle" }
  | { kind: "sent"; email: string }
  | { kind: "mailto"; href: string }
  | { kind: "error"; message: string };

/** Lounge & dining inquiry: React Hook Form + Zod, sent via a Server Action. */
export function InquiryForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [minDate, setMinDate] = useState<string>();
  const [pending, startTransition] = useTransition();
  const [parent] = useAutoAnimate({ duration: 300 });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InquiryInput, unknown, Inquiry>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: "",
      email: "",
      partySize: "2",
      date: "",
      time: "19:00",
      seating: "No preference",
      notes: "",
      dietary: "",
      company: "",
    },
  });

  useEffect(() => setMinDate(todayISO()), []);

  const onSubmit = (values: Inquiry) =>
    startTransition(async () => {
      const res = await submitInquiry(values);
      if (!res.ok) {
        setStatus({ kind: "error", message: res.error });
        return;
      }
      if (res.delivered) {
        setStatus({ kind: "sent", email: values.email });
        reset();
      } else {
        setStatus({ kind: "mailto", href: mailtoFor(values) });
      }
    });

  const describe = (name: keyof InquiryInput) =>
    errors[name] ? `${name}-error` : undefined;
  const invalid = (name: keyof InquiryInput) =>
    errors[name] ? true : undefined;

  return (
    <div className="wpcf7">
      <form
        noValidate
        aria-label="Lounge and dining inquiry"
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-x-4! gap-y-5"
      >
        <Field
          label="Name*"
          htmlFor="inq-name"
          className="col-span-12 md:col-span-6"
        >
          <Input
            id="inq-name"
            autoComplete="name"
            className={cn("form-input", errors.name && "wpcf7-not-valid")}
            aria-invalid={invalid("name")}
            aria-describedby={describe("name")}
            {...register("name")}
          />
          <Tip id="name-error" error={errors.name} />
        </Field>
        <Field
          label="Email*"
          htmlFor="inq-email"
          className="col-span-12 md:col-span-6"
        >
          <Input
            id="inq-email"
            type="email"
            autoComplete="email"
            className={cn("form-input", errors.email && "wpcf7-not-valid")}
            aria-invalid={invalid("email")}
            aria-describedby={describe("email")}
            {...register("email")}
          />
          <Tip id="email-error" error={errors.email} />
        </Field>
        <Field
          label="Party size*"
          htmlFor="inq-party"
          className="col-span-12 md:col-span-4"
        >
          <select
            id="inq-party"
            className={cn(
              "form-input w-full",
              errors.partySize && "wpcf7-not-valid",
            )}
            aria-invalid={invalid("partySize")}
            aria-describedby={describe("partySize")}
            {...register("partySize")}
          >
            {PARTY_SIZES.map((n) => (
              <option key={n} value={n}>
                {n} {n === "1" ? "guest" : "guests"}
              </option>
            ))}
          </select>
          <Tip id="partySize-error" error={errors.partySize} />
        </Field>
        <Field
          label="Preferred date*"
          htmlFor="inq-date"
          className="col-span-12 min-[420px]:col-span-6 md:col-span-4"
        >
          <Input
            id="inq-date"
            type="date"
            min={minDate}
            className={cn("form-input", errors.date && "wpcf7-not-valid")}
            aria-invalid={invalid("date")}
            aria-describedby={describe("date")}
            {...register("date")}
          />
          <Tip id="date-error" error={errors.date} />
        </Field>
        <Field
          label="Preferred time*"
          htmlFor="inq-time"
          className="col-span-12 min-[420px]:col-span-6 md:col-span-4"
        >
          <Input
            id="inq-time"
            type="time"
            step={900}
            className={cn("form-input", errors.time && "wpcf7-not-valid")}
            aria-invalid={invalid("time")}
            aria-describedby={describe("time")}
            {...register("time")}
          />
          <Tip id="time-error" error={errors.time} />
        </Field>
        <fieldset className="col-span-12">
          <legend className="h6 text-ink-soft">Seating preference</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {SEATING.map((s) => (
              <label
                key={s}
                className="cursor-pointer rounded-full border border-gold/30 px-4 pt-2.5 pb-2 font-heading text-base text-ink uppercase transition-colors has-[:checked]:border-gold has-[:checked]:bg-olive has-[:checked]:text-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold"
              >
                <input
                  type="radio"
                  value={s}
                  className="sr-only"
                  {...register("seating")}
                />
                {s}
              </label>
            ))}
          </div>
        </fieldset>
        <Field
          label="Shisha & seating notes"
          hint="optional — flavours, occasion, accessibility"
          htmlFor="inq-notes"
          className="col-span-12"
        >
          <Textarea
            id="inq-notes"
            rows={3}
            className={cn("form-input", errors.notes && "wpcf7-not-valid")}
            aria-invalid={invalid("notes")}
            aria-describedby={describe("notes")}
            {...register("notes")}
          />
          <Tip id="notes-error" error={errors.notes} />
        </Field>
        <Field
          label="Dietary & allergy notes"
          hint="optional"
          htmlFor="inq-dietary"
          className="col-span-12"
        >
          <Textarea
            id="inq-dietary"
            rows={3}
            className={cn("form-input", errors.dietary && "wpcf7-not-valid")}
            aria-invalid={invalid("dietary")}
            aria-describedby={describe("dietary")}
            {...register("dietary")}
          />
          <Tip id="dietary-error" error={errors.dietary} />
        </Field>
        {/* Honeypot: hidden from people and assistive tech. */}
        <div
          className="absolute -left-[9999px] h-px w-px overflow-hidden"
          aria-hidden="true"
        >
          <label htmlFor="inq-company">Company</label>
          <input
            id="inq-company"
            tabIndex={-1}
            autoComplete="off"
            {...register("company")}
          />
        </div>
        <div className="col-span-12 flex flex-wrap items-center gap-4">
          <button
            className="btn btn-primary btn-icon wpcf7-submit mt-0!"
            type="submit"
            disabled={pending}
            aria-busy={pending || undefined}
          >
            {pending ? "Sending…" : "Send inquiry"}
          </button>
          <p className="text-xs text-ink/70">
            We only use your details to reply to this inquiry.
          </p>
        </div>
      </form>
      <div ref={parent} aria-live="polite" className="mt-6">
        {status.kind === "sent" && (
          <p className="hairline rounded-xl bg-sand p-5 text-ink">
            Thank you — your inquiry is on its way. We’ll reply to{" "}
            <span className="text-olive">{status.email}</span>.
          </p>
        )}
        {status.kind === "mailto" && (
          <div className="hairline rounded-xl bg-sand p-5 text-ink">
            <p>
              Your inquiry is ready. Online delivery isn’t switched on yet, so
              please send it from your email app — everything is filled in.
            </p>
            <a className="btn btn-primary btn-icon mt-4" href={status.href}>
              Send by email
            </a>
          </div>
        )}
        {status.kind === "error" && (
          <p
            role="alert"
            className="rounded-xl border border-danger/60 bg-sand p-5 text-danger"
          >
            {status.message}
          </p>
        )}
      </div>
    </div>
  );
}
