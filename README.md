# A Bet Made on Beauty · Submission page

The public submission page for **A Bet Made on Beauty**, the interview series in [The Wei I See It](https://rubywei.substack.com) by Ruby Wei. Founders, scientists, artists and investors submit themselves (or nominate someone) for a feature.

Live at: https://rubyweibingqiao.github.io/a-bet-made-on-beauty/ (GitHub Pages)

## What's here

| File | What it is |
| --- | --- |
| `index.html` | The whole page: copy, styles and the form |
| `thanks.html` | Fallback thank-you page (shown only if JavaScript is off) |
| `ruby.jpg` | Portrait next to the quote |
| `og.jpg` | Preview image shown when the link is shared |
| `favicon.png` | Browser tab icon |
| `google-apps-script/Code.gs` | The script inside the Submissions Google Sheet that receives each submission |

## How submissions work

The form posts to a Google Apps Script web app bound to the **A Bet Made on Beauty · Submissions** Google Sheet. Each submission:

1. becomes a new row with Status set to **New** (New, Reached out, Call booked, Drafting, Published, Not now), and
2. sends Ruby an email whose Reply-To is the applicant, or the nominator for nominations.

If the script ever changes, paste the new `Code.gs` into the sheet (Extensions > Apps Script) and use **Deploy > Manage deployments > Edit > New version** so the web app URL stays the same.

Hosting is GitHub Pages: no build step, no usage credits.

Brand: cream `#F4F1EC`, red `#B0132B`, ink `#1E1A17`, Cardo for headings, Lora for body text.
