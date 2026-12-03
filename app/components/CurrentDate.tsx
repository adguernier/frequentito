"use client";

import { useEffect, useState } from "react";

type CurrentDateProps = {
  /** Initial date from SSR (defaults to now) */
  initialDate?: Date;
  /** Overrides the browser locale */
  locale?: string;
  className?: string;
};

const FORMAT: Intl.DateTimeFormatOptions = {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
};

// Storybook's date control hands over a timestamp instead of a Date.
const toDate = (value?: Date) => {
  const date = value === undefined ? new Date() : new Date(value);

  return Number.isNaN(date.getTime()) ? new Date() : date;
};

const format = (date: Date, locale: string) => {
  try {
    return new Intl.DateTimeFormat(locale, FORMAT).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-US", FORMAT).format(date);
  }
};

/**
 * Current date as a semantic <time> element, refreshed at midnight.
 *
 * Server and first client render both use en-US so hydration matches, then the
 * browser locale takes over.
 */
export function CurrentDate({
  initialDate,
  locale,
  className,
}: CurrentDateProps) {
  const [currentDate, setCurrentDate] = useState(() => toDate(initialDate));
  const [resolvedLocale, setResolvedLocale] = useState(locale ?? "en-US");

  useEffect(() => {
    setResolvedLocale(locale ?? navigator.language);
  }, [locale]);

  useEffect(() => {
    const nextMidnight = new Date(currentDate);
    nextMidnight.setHours(24, 0, 0, 0);
    const timeoutId = setTimeout(
      () => setCurrentDate(new Date()),
      nextMidnight.getTime() - Date.now()
    );

    return () => clearTimeout(timeoutId);
  }, [currentDate]);

  return (
    <time
      dateTime={currentDate.toISOString()}
      className={`text-foreground text-lg font-medium mb-4 block${className ? ` ${className}` : ""}`}
    >
      {format(currentDate, resolvedLocale)}
    </time>
  );
}
