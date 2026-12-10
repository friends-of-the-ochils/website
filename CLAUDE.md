# Friends of the Ochils website

Static site for friendsoftheochils.org.uk. Documents (PDFs etc.) live under `wp-content/uploads/`.

## Rule: check every document for personal details before publishing

Before adding or replacing any document on the site (PDF, Word, spreadsheet, scanned image of a document, anything under `wp-content/uploads/` or linked from a page), check it for personal details. Do not commit, push or open a pull request for a document that contains them. This applies to every route: news posts, the `foto-news-post` skill, page edits and one-off replacements.

### What counts as personal details

- Private individuals' home addresses and postcodes
- Personal phone numbers (landline and mobile)
- Personal email addresses
- Signatures, dates of birth, membership or bank details
- Any of the above in a scanned image, photo, header, footer or table

These are fine to publish:

- Names of trustees and committee members, with their roles and terms of office
- FotO's own public contact details as shown on the Contact Us page
- Officials of public bodies, councils and companies named in their work role, with work contact details

If unsure whether something counts, treat it as personal and ask.

### How to check

1. Extract the text (`pdftotext -layout`) and read it, paying attention to committee lists, signature blocks, letterheads and appendices.
2. Search the text for emails (`@`), phone numbers, and UK postcodes (e.g. `[A-Z]{1,2}[0-9][0-9A-Z]? ?[0-9][A-Z]{2}`).
3. Search the decompressed PDF streams too, not just the visible text, so that text hidden under black boxes is caught.
4. List embedded images (`pdfimages -list`) and look at any that might be scans of text. If the document is a scan with no text layer, render the pages and read them.
5. Check document metadata (`pdfinfo`): Author and similar fields can hold a person's name or email.

### If personal details are found

- Stop and tell the person you're working with exactly what was found and where (page and section).
- Ask for a redacted version, or offer to produce one for them to approve.
- A redaction must remove the underlying text. A black box drawn over text that is still there does not count; check the redacted file again with the steps above.
- Replacing a file on the site does not remove the old version from git history (the repository is public). Point this out when replacing a file that contained personal details.

### Documents uploaded through the CMS

The CMS at `/admin` commits straight to `main`, so its uploads bypass this check. When working in the repo, if you notice a document under `wp-content/uploads/` that has not been checked, flag it.

## Branch: history-archive

`history-archive` adds a History section (old newsletters and annual reviews under `/history/`). It is waiting for committee approval before it is merged into `main`.

- Before merging it, merge `main` into `history-archive` first and resolve conflicts there (usually only `_redirects`: keep both sets of lines). It was last brought up to date with `main` in December 2026.
- It keeps a redacted copy of the 2009-10 annual report, which `main` removed. When it is merged, drop the `Annual-Report-2009-2010.pdf` redirect from `_redirects` so the History page link works.
- Check any new archive documents with the rule above before they go into the branch.

## How FotO work is coordinated

- GitHub `main` is the single source of truth: it is the live site. Every session, local copy and the CMS start from it, so pull before working.
- The "FoTO website" Claude Code project is the main home for FotO work. New jobs start as threads there, and its memory holds the background (including the December 2026 handover).
- A separate cloud session is used only for quick changes on the move. It works on its own branch and opens a PR. When a change is merged, it sends the project a short note so the project's memory stays current.
- Other Claude sessions on local machines are not used for FotO work.
