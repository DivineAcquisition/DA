import { CONTACT_EMAIL, PRIVACY_URL, SITE, SOCIALS } from '@/lib/site/content';
import { HOME_ART, HOME_CTA, HOME_FOOTER } from '@/lib/site/home';

import { shell, SocialIcon } from '../primitives';

const link = 'inline-flex min-h-8 items-center gap-2 rounded text-sm text-white/65 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#9a88fc]';
const label = 'da-mono text-[11px] tracking-[0.16em] text-[#9a88fc] uppercase';

/** The homepage footer: where insights, careers, philosophy and the technical pages live. The old #insights link lands here. */
export function HomeFooter() {
  return (
    <footer id="insights" className="relative border-t border-[#9a88fc]/15 bg-[#09080e]">
      <div className={`${shell} py-14`}>
        <div className="grid gap-10 lg:grid-cols-[1.3fr_2fr]">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} loading="lazy" className="h-6 w-auto" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">Custom AI systems for customer acquisition and business operations.</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {HOME_FOOTER.map((group) => (
              <nav key={group.label} aria-label={group.label}>
                <p className={label}>{group.label}</p>
                <ul className="mt-3 space-y-1">
                  {group.links.map((item) => (
                    <li key={item.href}>
                      <a href={item.href} className={link}>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <div className="col-span-2 sm:col-span-1">
              <p className={label}>Contact</p>
              <ul className="mt-3 space-y-1">
                <li>
                  <a href={HOME_CTA.href} data-cta="discuss" data-placement="footer" className={link}>
                    {HOME_CTA.label}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
                    {CONTACT_EMAIL}
                  </a>
                </li>
              </ul>
              <ul className="mt-3 -ml-2.5 flex gap-1">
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
        <div className="mt-10 flex flex-col gap-3 border-t border-[#9a88fc]/15 pt-6 text-xs leading-relaxed text-white/55 lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.legalName} All rights reserved.{' '}
            <a href={PRIVACY_URL} className="ml-2 inline-block px-1 py-1.5 underline! underline-offset-4">
              Privacy
            </a>
          </p>
          <p>{HOME_ART.credit}</p>
        </div>
      </div>
    </footer>
  );
}
