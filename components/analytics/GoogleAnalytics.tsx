// The MMPT web stream measures History API navigation automatically. Configure
// it once per document so the first view is queued before React hydrates and
// client-side navigation never gets a second, manually generated page_view.
export default function GoogleAnalytics() {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) return null;

  return (
    <>
      <script
        id="ga4-base"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
            window.gtag('js', new Date());
            window.gtag('config', '${measurementId}', {send_page_view: true});
          `,
        }}
      />
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} />
    </>
  );
}
