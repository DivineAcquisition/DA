import Script from 'next/script';

/** Team tracker id from Apollo website visitor settings. */
const APOLLO_APP_ID = '6b18cd5c59d14c0014c18579';

/**
 * Apollo website visitor tracker for the corporate site.
 * `next/script` keeps a stable id so the snippet runs once per document load,
 * including client navigations under the site layout.
 */
export function ApolloTracker() {
  return (
    <Script id="apollo-website-tracker" strategy="afterInteractive">
      {`function initApollo(){var n=Math.random().toString(36).substring(7),o=document.createElement("script");o.src="https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache="+n,o.async=!0,o.defer=!0,o.onload=function(){window.trackingFunctions.onLoad({appId:"${APOLLO_APP_ID}"})},document.head.appendChild(o)}initApollo();`}
    </Script>
  );
}
