import { SITE_FOOTER } from '@/lib/site/chrome';
import { CONTACT_EMAIL, PRIVACY_URL, SITE, SOCIALS } from '@/lib/site/content';

import { shell, SocialIcon } from './primitives';

const link = 'inline-flex min-h-8 items-center rounded text-[15px] text-white/70! outline-none transition-colors hover:text-white! focus-visible:ring-2 focus-visible:ring-[#9a88fc]';

/** The one footer: a row of pages, contact, privacy and social links. `id` lets an old hash link land here; the careers site passes its own links and no email. */
export function SiteFooter({ id, links = SITE_FOOTER, email = true }: { id?: string; links?: ReadonlyArray<{ label: string; href: string }>; email?: boolean }) {
  return (
    <footer id={id} className="relative border-t border-[#9a88fc]/15 bg-[#09080e]">
      <div className={`${shell} py-12`}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} loading="lazy" className="h-6 w-auto self-start lg:self-auto" />
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-7 gap-y-2 sm:flex sm:flex-wrap">
              {links.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className={link}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-8 flex flex-col-reverse gap-4 border-t border-[#9a88fc]/15 pt-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <p>
              © {new Date().getFullYear()} {SITE.legalName}
            </p>
            <a href={PRIVACY_URL} className={`${link} text-sm!`}>
              Privacy
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {email ? (
              <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
                {CONTACT_EMAIL}
              </a>
            ) : null}
            <ul className="-mx-2.5 flex sm:mx-0">
              {SOCIALS.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label} (opens in a new tab)`}
                    className="flex size-10 items-center justify-center rounded-lg text-white/65 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
                  >
                    <SocialIcon id={social.id} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
