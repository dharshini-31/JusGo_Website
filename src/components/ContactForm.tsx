"use client";

import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { EASE_EXPO, SHAKE } from "@/lib/motion";

type Fields = { name: string; email: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

const EMPTY: Fields = { name: "", email: "", message: "" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate({ name, email, message }: Fields): Errors {
  const errors: Errors = {};
  if (!name.trim()) errors.name = "Please enter your name.";
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Please enter a valid email address.";
  if (message.trim().length < 10) errors.message = "Tell us a little more (at least 10 characters).";
  return errors;
}

/** Rounded field: the border eases to green on focus and a soft green glow spreads around it. */
const fieldClass =
  "peer w-full rounded-2xl border bg-white px-4 pb-2.5 pt-6 text-sm text-ink-900 outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-transparent";
const FIELD_OK = "border-jg-900/15 hover:border-jg-900/30 focus:border-jg-600 focus:shadow-[0_0_0_4px_rgba(182,255,59,0.3),0_12px_28px_-14px_rgba(31,169,75,0.55)]";
const FIELD_ERROR = "border-red-500 focus:shadow-[0_0_0_4px_rgba(239,68,68,0.15)]";

/** Children of the form rise in one after another when it scrolls into view. */
const ITEM = { hidden: { opacity: 0, y: 18 }, shown: { opacity: 1, y: 0 } };

/**
 * `idPrefix` keeps field ids unique when a second copy of the form is on the page (the popup).
 * `title` / `subtitle` replace the heading; pass `title={null}` to hide it when the container shows its own.
 */
export function ContactForm({
  email,
  idPrefix = "contact",
  title = "Send us a message",
  subtitle = "Tell us a little about what you need.",
}: {
  email: string;
  idPrefix?: string;
  title?: string | null;
  subtitle?: string;
}) {
  const reduceMotion = useReducedMotion();
  const controls = useAnimationControls();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const update = (key: keyof Fields) => (event: { target: { value: string } }) => {
    setFields((current) => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next = validate(fields);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      if (!reduceMotion) void controls.start({ x: [...SHAKE.x], transition: SHAKE.transition });
      return;
    }
    setStatus("sending");
    setSubmitError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name.trim(),
          email: fields.email.trim(),
          message: fields.message.trim(),
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || "Could not send your message.");
      }
    } catch (error) {
      setStatus("idle");
      setSubmitError(
        `${error instanceof Error ? error.message : "Could not send your message."} You can also email us at ${email}.`,
      );
      return;
    }
    setStatus("done");
    timers.current.push(
      window.setTimeout(() => {
        setSent(true);
        setStatus("idle");
      }, reduceMotion ? 150 : 700),
    );
  };

  const field = (key: keyof Fields, label: string, input: "input" | "textarea", type?: string) => {
    const error = errors[key];
    const common = {
      id: `${idPrefix}-${key}`,
      value: fields[key],
      placeholder: " ",
      onChange: update(key),
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${idPrefix}-${key}-error` : undefined,
      className: `${fieldClass} ${error ? FIELD_ERROR : FIELD_OK}`,
    };
    return (
      <motion.div variants={ITEM} transition={{ duration: 0.6, ease: EASE_EXPO }}>
        <div className="relative">
          {input === "textarea" ? <textarea {...common} rows={5} /> : <input {...common} type={type} />}
          <label
            htmlFor={common.id}
            className="pointer-events-none absolute left-4 top-[18px] origin-left text-sm text-ink-900/45 transition-transform duration-200 peer-focus:-translate-y-3 peer-focus:scale-75 peer-focus:text-jg-600 peer-[:not(:placeholder-shown)]:-translate-y-3 peer-[:not(:placeholder-shown)]:scale-75"
          >
            {label}
          </label>
        </div>
        {error ? <p id={`${idPrefix}-${key}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : null}
      </motion.div>
    );
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center py-6 text-center sm:py-10" role="status">
        <svg aria-hidden="true" viewBox="0 0 52 52" className="h-20 w-20">
          <motion.circle
            cx="26"
            cy="26"
            r="23"
            fill="none"
            stroke="#1FA94B"
            strokeWidth="3"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, ease: EASE_EXPO }}
          />
          <motion.path
            d="M15 27 L23 35 L38 18"
            fill="none"
            stroke="#1FA94B"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: 0.5, ease: EASE_EXPO }}
          />
        </svg>
        <motion.h3
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7, ease: EASE_EXPO }}
          className="mt-5 font-display text-2xl font-extrabold tracking-[-0.04em] text-ink-900"
        >
          Message sent
        </motion.h3>
        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.85, ease: EASE_EXPO }}
          className="mt-2 max-w-sm text-sm leading-6 text-ink-900/60"
        >
          Thanks for reaching out. The JusGo team has received your message and will get back to you soon.
        </motion.p>
        <button
          type="button"
          onClick={() => {
            setFields(EMPTY);
            setSent(false);
          }}
          className="mt-6 text-xs font-bold text-jg-600 transition-colors hover:text-jg-900"
        >
          Write another message
        </button>
      </div>
    );
  }

  return (
    <motion.form noValidate onSubmit={onSubmit} animate={controls}>
      <motion.div
        initial={reduceMotion ? "shown" : "hidden"}
        whileInView="shown"
        viewport={{ once: true, amount: 0.15 }}
        variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } } }}
        className="space-y-4"
      >
        {title !== null ? (
          <motion.div variants={ITEM} transition={{ duration: 0.6, ease: EASE_EXPO }}>
            <h3 className="font-display text-2xl font-extrabold tracking-[-0.04em] text-ink-900">{title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-ink-900/55">{subtitle}</p>
          </motion.div>
        ) : null}
        {field("name", "Name", "input", "text")}
        {field("email", "Email", "input", "email")}
        {field("message", "Message", "textarea")}
        <motion.div variants={ITEM} transition={{ duration: 0.6, ease: EASE_EXPO }} className="pt-1">
          <motion.button
            type="submit"
            data-cursor="Write"
            disabled={status !== "idle"}
            aria-live="polite"
            whileHover={reduceMotion || status !== "idle" ? undefined : { y: -3, scale: 1.03 }}
            whileTap={reduceMotion || status !== "idle" ? undefined : { scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 18 }}
            className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#B6FF3B] px-8 py-4 text-sm font-extrabold text-[#071426] shadow-[0_14px_32px_-12px_rgba(182,255,59,0.95)] transition-shadow duration-300 hover:shadow-[0_18px_40px_-10px_rgba(182,255,59,1)] disabled:opacity-90 sm:w-auto sm:min-w-[13rem]"
          >
            {status === "idle" ? (
              <>
                Send message
                <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1.5">↗</span>
              </>
            ) : status === "sending" ? (
              <>
                <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-[#071426]/25 border-t-[#071426]" />
                Sending…
              </>
            ) : (
              <>
                <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
                  <motion.path
                    d="M4 10.5 L8.5 15 L16 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  />
                </svg>
                Sent
              </>
            )}
          </motion.button>
          {submitError ? (
            <p role="alert" className="mt-3 text-xs font-medium text-red-600">
              {submitError}
            </p>
          ) : null}
        </motion.div>
      </motion.div>
    </motion.form>
  );
}
