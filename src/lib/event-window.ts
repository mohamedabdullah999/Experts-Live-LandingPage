import 'server-only';
import { SITE } from './site';

/**
 * Tickets and applications close when Day 1 opens. To reopen for a new edition, change the dates in site.ts;
 * APPLICATIONS_CLOSE_AT (ISO date, read at run time) moves the closing time without a new build.
 */
export function registrationOpen(now = Date.now()): boolean {
  const override = Date.parse(process.env.APPLICATIONS_CLOSE_AT ?? '');
  return now < (Number.isNaN(override) ? Date.parse(SITE.eventStart) : override);
}
