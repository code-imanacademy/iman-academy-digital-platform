# Privacy notice on the enquiry form

```
draft: 0.1, 2026-10-15, not reviewed (D-095)
where: the Privacy notice field of the enquiry form (src/collections/Forms.ts `privacyNotice`), shown above Send; its version goes in the form's Notice version field (`noticeVersion`), which each submission records (AC-047)
facts: README.md P1 to P6
```

The text, at most a few lines, so visitors read it:

> We use your name, email address and message only to reply to your enquiry. They are kept on our own server and read only by the staff who answer enquiries; we do not share them for any other purpose. To stop spam we keep a scrambled code of your network address, not the address itself. Read our [privacy policy](/en/legal/privacy) to see how long we keep enquiries and how to ask us to delete yours.

Before it is used on production: the privacy policy is published at /en/legal/privacy (AC-047: every public form links to the published privacy policy), and the retention period it points to is set (U-013).
