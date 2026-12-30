// Nifty — redirect handler (Cloudflare Pages Function). v4
// Managed by the dashboard — 301 Redirect Bulk Delete & Replace. Do not edit by hand.
//
// Jobs (all run ONLY after normal serving, and only when a request would otherwise 404 — real pages,
// assets and existing redirects are never touched; a path that looks like a file is left alone):
//  1) If this site has a live custom domain, send the Cloudflare *.pages.dev duplicate address to that
//     domain with a 301 (so the pages.dev copy doesn't linger or get indexed).
//  2) Old/deleted URL -> its redirect target, DIRECTLY. These sites use trailing-slash URLs, so an old
//     link requested without its slash (or in the wrong case) — exactly what Google indexed and what
//     people click — matches neither an asset nor Cloudflare's slash/case-sensitive _redirects, and
//     404s. REDIRECTS below is this site's own redirect map, keyed by the canonical (lowercase + single
//     trailing slash) old path; we send the visitor STRAIGHT to the final target in ONE 301 — no
//     /old -> /old/ -> /target chain, whatever capitalisation or trailing slash they used.
//  3) Otherwise, if only the slash/case differs from a real page, send them to its canonical form.
//
// v4 adds job 0, which runs first:
//  0) Never show a page the current build no longer has. After a page is unpublished, deleted or
//     moved, Cloudflare Pages can keep answering for its old URL from a stored copy for up to a week
//     (a new build does not clear it, and neither does "Purge everything"). A stored copy carries an
//     Age header; pages served from the current build do not. When a page response carries Age, the
//     handler asks the asset server again under a one-off query string — which a stored copy cannot
//     match — and uses THAT answer: the current page if it still exists, otherwise the normal "not
//     found" path below (so an old URL with a redirect rule is redirected, and one without is a 404).
//     Only page-like GET/HEAD requests are checked; /admin, /uploads and file-like paths never are.
//     If the second lookup fails for any reason, the original response is returned unchanged.

const REDIRECTS = {"/category/blog/":"/blogs/","/category/coding/":"/blogs/","/category/photography/":"/blogs/","/category/social-marketing/":"/blogs/","/category/uncategorised/":"/blogs/","/category/uncategorized/":"/blogs/","/category/wordpress/":"/blogs/","/maintenance-page/":"/","/pages/contact/":"/contact/","/suburbs/carpenter-abbotsbury/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-acacia-gardens/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-annandale/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-arndell-park/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-artarmon/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-ashfield/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-austral/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-avalon-beach/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-balgowlah/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-balmain/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-bardia/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-beacon-hill/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-belrose/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-berala/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-bilgola-plateau/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-bondi-beach/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-bondi/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-bow-bowing/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-bronte/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-brookvale/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-burwood/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-cabramatta/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-cammeray/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-canley-heights/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-canley-vale/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-carlingford/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-carnes-hill/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-carramar/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-casula/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-cecil-hills/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-chatswood/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-clovelly/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-clyde/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-colebee/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-collaroy/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-constitution-hill/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-coogee/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-crows-nest/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-croydon/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-curl-curl/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-dean-park/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-dee-why/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-denham-court/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-dharruk/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-doonside/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-eagle-vale/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-east-ryde/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-eastern-creek/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-eastwood/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-edensor-park/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-edmondson-park/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-elanora-heights/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-enfield/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-epping/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-ermington/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-fairlight/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-forestville/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-frenchs-forest/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-freshwater/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-girraween/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-glendenning/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-glenfield/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-glenwood/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-granville/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-guildford/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-haberfield/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-harris-park/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-hassall-grove/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-hebersham/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-hinchinbrook/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-holsworthy/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-horsley-park/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-huntingwood/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-ingleburn/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-kellyville-ridge/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-kings-langley/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-kings-park/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-lalor-park/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-leichhardt/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-leppington/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-leumeah/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-lewisham/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-lidcombe/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-lilyfield/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-little-bay/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-liverpool/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-lurnea/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-macquarie-fields/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-macquarie-park/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-malabar/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-manly/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-maroubra/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-marrickville/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-marsden-park/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-matraville/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-mays-hill/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-mcmahons-point/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-meadowbank/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-merrylands/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-middleton-grange/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-milsons-point/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-minchinbury/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-minto/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-mona-vale/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-moorebank/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-mosman/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-mount-druitt/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-mount-pritchard/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-naremburn/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-narrabeen/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-neutral-bay/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-newtown/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-north-sydney/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-parramatta/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-pendle-hill/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-plumpton/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-port-botany/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-prestons/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-putney/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-quakers-hill/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-randwick/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-riverstone/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-rosemeadow/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-rozelle/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-rydalmere/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-ryde/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-seven-hills/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-silverwater/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-st-helens-park/":"/suburbs/carpenter-campbelltown/","/suburbs/carpenter-st-johns-park/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-st-peters/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-stanhope-gardens/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-stanmore/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-summer-hill/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-sydenham/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-tempe/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-terrey-hills/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-toongabbie/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-vaucluse/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-villawood/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-warriewood/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-warwick-farm/":"/suburbs/carpenter-bankstown/","/suburbs/carpenter-waverley/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-wentworth-point/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-wentworthville/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-west-ryde/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-westmead/":"/suburbs/carpenter-auburn/","/suburbs/carpenter-wetherill-park/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-willmot/":"/suburbs/carpenter-blacktown/","/suburbs/carpenter-willoughby/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-wollstonecraft/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-woollahra/":"/suburbs/carpenter-sydney/","/suburbs/carpenter-yennora/":"/suburbs/carpenter-bankstown/","/suburbs/pergolas-abbotsbury/":"/pergolas-sydney/","/suburbs/pergolas-allambie-heights/":"/pergolas-sydney/","/suburbs/pergolas-artarmon/":"/pergolas-sydney/","/suburbs/pergolas-auburn/":"/pergolas-sydney/","/suburbs/pergolas-balgowlah/":"/pergolas-sydney/","/suburbs/pergolas-belrose/":"/pergolas-sydney/","/suburbs/pergolas-blacktown/":"/pergolas-sydney/","/suburbs/pergolas-bondi-beach/":"/pergolas-sydney/","/suburbs/pergolas-burwood/":"/pergolas-sydney/","/suburbs/pergolas-cabramatta/":"/pergolas-sydney/","/suburbs/pergolas-campbelltown/":"/pergolas-sydney/","/suburbs/pergolas-casula/":"/pergolas-sydney/","/suburbs/pergolas-chipping-norton/":"/pergolas-sydney/","/suburbs/pergolas-coogee/":"/pergolas-sydney/","/suburbs/pergolas-dee-why/":"/pergolas-sydney/","/suburbs/pergolas-denistone/":"/pergolas-sydney/","/suburbs/pergolas-double-bay/":"/pergolas-sydney/","/suburbs/pergolas-edensor-park/":"/pergolas-sydney/","/suburbs/pergolas-edmondson-park/":"/pergolas-sydney/","/suburbs/pergolas-eschol-park/":"/pergolas-sydney/","/suburbs/pergolas-fairfield/":"/pergolas-sydney/","/suburbs/pergolas-green-valley/":"/pergolas-sydney/","/suburbs/pergolas-greystanes/":"/pergolas-sydney/","/suburbs/pergolas-guildford/":"/pergolas-sydney/","/suburbs/pergolas-hoxton-park/":"/pergolas-sydney/","/suburbs/pergolas-ingleburn/":"/pergolas-sydney/","/suburbs/pergolas-kellyville-ridge/":"/pergolas-sydney/","/suburbs/pergolas-lalor-park/":"/pergolas-sydney/","/suburbs/pergolas-lansvale/":"/pergolas-sydney/","/suburbs/pergolas-leppington/":"/pergolas-sydney/","/suburbs/pergolas-leumeah/":"/pergolas-sydney/","/suburbs/pergolas-lidcombe/":"/pergolas-sydney/","/suburbs/pergolas-liverpool/":"/pergolas-sydney/","/suburbs/pergolas-marrickville/":"/pergolas-sydney/","/suburbs/pergolas-marsden-park/":"/pergolas-sydney/","/suburbs/pergolas-middleton-grange/":"/pergolas-sydney/","/suburbs/pergolas-minchinbury/":"/pergolas-sydney/","/suburbs/pergolas-minto/":"/pergolas-sydney/","/suburbs/pergolas-moorebank/":"/pergolas-sydney/","/suburbs/pergolas-mount-druitt/":"/pergolas-sydney/","/suburbs/pergolas-newtown/":"/pergolas-sydney/","/suburbs/pergolas-parramatta/":"/pergolas-sydney/","/suburbs/pergolas-pemulwuy/":"/pergolas-sydney/","/suburbs/pergolas-pendle-hill/":"/pergolas-sydney/","/suburbs/pergolas-plumpton/":"/pergolas-sydney/","/suburbs/pergolas-port-botany/":"/pergolas-sydney/","/suburbs/pergolas-prestons/":"/pergolas-sydney/","/suburbs/pergolas-putney/":"/pergolas-sydney/","/suburbs/pergolas-quakers-hill/":"/pergolas-sydney/","/suburbs/pergolas-raby/":"/pergolas-sydney/","/suburbs/pergolas-regents-park/":"/pergolas-sydney/","/suburbs/pergolas-riverstone/":"/pergolas-sydney/","/suburbs/pergolas-rydalmere/":"/pergolas-sydney/","/suburbs/pergolas-seven-hills/":"/pergolas-sydney/","/suburbs/pergolas-silverwater/":"/pergolas-sydney/","/suburbs/pergolas-summer-hill/":"/pergolas-sydney/","/suburbs/pergolas-sydney-olympic-park/":"/pergolas-sydney/","/suburbs/pergolas-terrey-hills/":"/pergolas-sydney/","/suburbs/pergolas-toongabbie/":"/pergolas-sydney/","/suburbs/pergolas-wattle-grove/":"/pergolas-sydney/","/suburbs/pergolas-wentworth-point/":"/pergolas-sydney/","/suburbs/pergolas-wetherill-park/":"/pergolas-sydney/","/suburbs/pergolas-willoughby/":"/pergolas-sydney/","/tag/deck-warping/":"/what-are-the-common-causes-of-deck-warping/","/tag/timber-wall-framing/":"/which-timber-types-best-suit-highly-durable-wall-framing/","/suburbs/":"/suburbs/carpenter-sydney/"};

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  // Health check — lets the dashboard confirm the handler is live on a site.
  if (url.pathname.toLowerCase() === "/__nifty-redirect-handler") {
    return new Response("nifty-redirect-handler-ok", {
      status: 200,
      headers: { "content-type": "text/plain", "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  }

  // 1) Send the Cloudflare *.pages.dev duplicate address to the live domain (301).
  if (url.hostname.endsWith(".pages.dev")) {
    url.protocol = "https:";
    url.hostname = "k1carpentry.com.au";
    return Response.redirect(url.toString(), 301);
  }

  let res = await next();

  // 0) Is this a stored copy of a page the current build no longer has? (see the notes above)
  if (res.status === 200 && res.headers.has("age") && (request.method === "GET" || request.method === "HEAD")) {
    try {
      const p0 = url.pathname;
      const seg0 = p0.split("/").pop() || "";
      const lower0 = p0.toLowerCase();
      const pageLike = !/\.[a-z0-9]{1,8}$/i.test(seg0)
        && lower0 !== "/admin" && lower0.indexOf("/admin/") !== 0
        && lower0.indexOf("/uploads/") !== 0 && lower0.indexOf("/__") !== 0;
      const ct0 = (res.headers.get("content-type") || "").toLowerCase();
      const assets = context.env && context.env.ASSETS;
      if (pageLike && ct0.indexOf("text/html") === 0 && assets && typeof assets.fetch === "function" && !url.searchParams.has("__nf")) {
        const probe = new URL(url.toString());
        probe.searchParams.set("__nf", String(Date.now()));
        // A clean request: no If-None-Match / If-Modified-Since, so the answer is never a bare 304.
        const h = new Headers();
        const ae = request.headers.get("accept-encoding"); if (ae) h.set("accept-encoding", ae);
        const ac = request.headers.get("accept"); if (ac) h.set("accept", ac);
        const fresh = await assets.fetch(new Request(probe.toString(), { method: request.method, headers: h }));
        const fct = (fresh.headers.get("content-type") || "").toLowerCase();
        if (fresh.status === 404) res = fresh;                                           // gone from the build
        else if (fresh.status === 200 && fct.indexOf("text/html") === 0) res = fresh;    // still there: serve the current copy
        // anything else (a redirect to the slash form, an error…): leave the original response alone
      }
    } catch (e) { /* keep the original response */ }
  }
  if (res.status !== 404) return res;

  const path = url.pathname;
  const last = path.split("/").pop() || "";
  if (/\.[a-z0-9]{1,8}$/i.test(last)) return res; // looks like a file — leave alone

  // Canonical page form on these trailing-slash sites: lowercase, exactly one trailing slash.
  const canonical = path.toLowerCase().replace(/\/+$/, "") + "/";

  // 2) Old/deleted URL with a redirect -> straight to the final target (one hop), any case/slash.
  const target = REDIRECTS[canonical];
  if (target) return Response.redirect(new URL(target, url).toString(), 301);

  // 3) Only slash/case differs from a real page -> canonical form (the page itself then serves it).
  if (canonical !== path && canonical !== "/") {
    const u = new URL(url.toString());
    u.pathname = canonical;
    return Response.redirect(u.toString(), 301);
  }
  return res;
}
