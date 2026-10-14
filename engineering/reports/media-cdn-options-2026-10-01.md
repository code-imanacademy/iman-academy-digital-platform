# Media storage and CDN: the options for F-006

```
schema: 1
version: 1
status: proposed 2026-10-01, for the owner's choice
based-on: D-086 (proposed), D-087, D-047, U-094, U-013, U-002, U-018; R-065, AC-007; staging measurement 2026-10-01; vendor pricing pages read 2026-10-01
refs: F-006, F-020, R-065, R-080, AC-007, D-047, D-086, D-087, U-002, U-013, U-018, U-094
supersedes: none
```

This compares the ways to put the public images behind a CDN, so you can choose one. Nothing has been bought or signed up for. AC-007 still needs a short trial of the chosen option (cache hits, image sizes delivered, monthly cost) before the decision is final.

## 1. What is being served

- **Library:** 1,200 images, 496 MB of originals on staging today (measured 2026-10-01). With the four smaller WebP copies of D-087, roughly 0.65 to 0.75 GB in total.
- **Traffic:** unknown, because there is no analytics yet (F-034, U-022). The prices below use three cases: 50 GB, 200 GB and 1 TB of images delivered per month. Since D-087 the pages fetch the copies rather than the originals, so the real figure is lower than it would have been.
- **Rule for student images (D-047):** a CDN must not keep a student image for more than 60 seconds, so consent can be withdrawn at once. Every option below can do that with a per-address rule or by not caching those addresses at all. **The CDN serves only images marked "no student"; student images keep coming from our own server.** That also keeps children's photos out of foreign caches until your adviser answers U-013.

## 2. The options

Prices are in US dollars per month, from each vendor's own pricing page read on 2026-10-01, unless marked UNCONFIRMED.

| Option | How it works | 50 GB | 200 GB | 1 TB | What changes outside the app |
| --- | --- | --- | --- | --- | --- |
| **A. Bunny CDN in front of our server** | Files stay on our server's disk. A Bunny "pull zone" fetches each image once and caches it near visitors. | 1.50 | 6.00 | 30.72 | One DNS record (for example `media.iman.academy`) pointing to Bunny. Nothing else moves. |
| B. Bunny Storage plus Bunny CDN | Files move to Bunny's storage. | 2.50 | 7.00 | 31.72 | The same DNS record, plus a storage adapter. Payload has no official Bunny adapter, only a community one, and Bunny's S3-compatible access is still a public preview. |
| C. Cloudflare R2 plus Cloudflare | Files move to R2. Cloudflare serves them. | 0 (Free plan) or 20 to 25 (Pro) | same | same | Payload's official S3 adapter works with R2. Cloudflare must run the whole domain's DNS. A card is required even for the free tier. |
| D. Cloudflare in front of the whole site | Files stay on our server. Cloudflare proxies every page and image. | 0 or 20 to 25 | same | same | Cloudflare runs all DNS and sees every visitor's IP address. This is the larger question in U-094, not only a media choice. |
| E. AWS S3 plus CloudFront (reference only) | Files move to S3 in Mumbai. | about 5.47 | about 21.82 | about 111.64 | Official Payload adapter. AWS's own prices could not be read (UNCONFIRMED), so this is only a reference. |

Notes that matter for the choice:

- **Cloudflare's terms:** the self-serve terms (section 2.8) restrict serving "a disproportionate percentage of pictures" on the free plan, and it is UNCONFIRMED whether Pro lifts that. A site that is mostly photos carries a real risk of being limited on C and D unless it pays for a higher plan.
- **Nearest locations:** neither Bunny nor Cloudflare was confirmed to have a location in Sri Lanka. Bunny serves from Chennai, Mumbai, Bangalore and other Indian locations. The trial should measure the actual speed from Colombo.
- **Bunny's minimum charge:** $1 per month for the CDN. Whether the storage minimum in option B is billed separately is UNCONFIRMED.
- **Resizing:** we no longer need a paid resizer (Bunny Optimizer at $9.50 per month, or Cloudflare Images), because D-087 makes the copies ourselves.

Sources: developers.cloudflare.com/r2/pricing (updated 2026-08-07), developers.cloudflare.com/images/pricing (updated 2026-07-08), developers.cloudflare.com/r2/reference/data-location, bunny.net/pricing/cdn, bunny.net/pricing/storage, bunny.net/pricing/optimizer, bunny.net/docs/storage/s3, bunny.net/network, payloadcms.com/docs/upload/storage-adapters. The Cloudflare Pro price and terms were read from Cloudflare community threads (UNCONFIRMED from the plans page, which did not render without a browser).

## 3. Recommendation: A, Bunny CDN in front of our own server

Reasons:
1. **Smallest change, easiest to undo.** The files, the records and the access rule stay exactly as built (D-086). Only one DNS record is added, and removing it switches the CDN off.
2. **Cheapest of the metered options,** with a cost that grows only with real traffic: about $1.50 to $31 a month across the three cases.
3. **No new place holds the originals.** Student images are never sent to the CDN at all, so U-013 does not block it.
4. **No dependency on a storage adapter** that is community-maintained or in preview.

C (R2 with Cloudflare) is the right alternative if you would rather pay a flat fee and already use, or plan to use, Cloudflare for DNS (U-002). Weigh it against the picture-content clause.

## 4. What is needed before the trial

| Item | Who | Why |
| --- | --- | --- |
| A monthly ceiling for media and CDN, even a small one for the trial | Owner | Nothing is bought without a cap (infrastructure.md section 12) |
| An Academy-owned Bunny account, created by you with the Academy's payment method | Owner | Accounts are not personal (U-018); credentials are never typed by an assistant |
| A public address for our server | Owner (U-018) | **A pull CDN can only fetch from a server the internet can reach.** Staging today is a PC on the office network, so option A's trial waits for the staging VPS. Option C could be trialled without it, since files are uploaded to R2. |
| Where DNS is managed (U-002) | Owner | To add the media record, and because it decides how easy C and D are |
| The adviser's view on storing images abroad (U-013) | Owner's adviser | Needed before student images are ever cached by a CDN; option A as proposed does not do that |

## 5. Work on our side once you choose A

1. **Cache headers by image:** "no student" images get a long public cache lifetime the CDN may keep. Student images stay private with 60 seconds, as now. Today every image says private, so a CDN would cache nothing.
2. **One configuration value for the media address** (`media.iman.academy` or none). Pages build their image addresses from it, and without it they use the site's own route as now. This is configuration, not code (platform-guardrails).
3. **Purge on change:** when an image stops being public, ask Bunny to drop it at once, from the worker, with retries and an alert on failure (D-047).
4. **The trial (AC-007):** measure the cache hit rate, the sizes delivered and the cost over a week, then record the choice as a D- by eng-architect.
