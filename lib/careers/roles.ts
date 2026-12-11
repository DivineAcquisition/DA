/**
 * The careers postings that hire a Sales Operator. Both submit to
 * submit_role_application, and their rows are the Applicants inbox; advancing
 * one opens an operator file. Every other submission is on the Talent track
 * (the Talent desk) and never becomes an operator on its own.
 *
 * app.is_sales_operator_role() in 20261211120000_careers_talent_pipeline.sql
 * repeats this list; roles.test.ts holds the two together.
 */
export const SALES_OPERATOR_ROLE_SLUGS = ['setter', 'sdr-placement'] as const;

export function isSalesOperatorRole(slug: string): boolean {
  return (SALES_OPERATOR_ROLE_SLUGS as readonly string[]).includes(slug);
}
