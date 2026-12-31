# Family Termite phone quote

Techs open this page on a phone and build a service agreement. GitHub Pages serves it from the `main` branch:

https://thomastramel2011-debug.github.io/quotemaster-phone/

Someone who only has that link sees a sign-in page: the company name, a username, a password, and Sign in. Every tech uses the same username and the same password. There are no separate tech accounts. The quote form and the agreement are encrypted. They are not in the public page. After that shared sign-in, the quote tool opens in the browser. The phone stays signed in for 30 days. Sign out is the button at the top of the quote.

The username and password are not stored in this repository. There is no guessable default. Until you seal the page, the live site is only the login screen and the quote tool will not open.

## Set or change the shared sign-in

One username and one password for every tech. The password needs at least 8 characters. Do not reuse a password that was already published in this repository, and do not leave the placeholders `REPLACE_WITH_THE_SHARED_USERNAME` or `REPLACE_WITH_A_LONG_PASSWORD`.

Changing the username or the password signs every phone out. Techs enter the new pair once. Changing a price, without changing the sign-in, keeps phones signed in.

### On a computer

1. Install Node.js if it is not already installed: https://nodejs.org
2. Copy `password.config.example` to a file named `password.config` in this folder.
3. Open `password.config`. Set `QUOTEMASTER_USERNAME` and `QUOTEMASTER_PASSWORD`. Save. Spaces at the ends are ignored.
4. Run `node _build/build.js`
5. Commit `index.html` and push it to `main`.

`password.config` stays on that computer. Git ignores it. Do not commit it. Committing it would publish the sign-in.

### On GitHub, without installing Node

The seal action has to be on `main` before GitHub will list it. Merge first, then:

1. Open the repository on GitHub.
2. Go to Settings, then Secrets and variables, then Actions, then New repository secret.
3. Create a secret named exactly `QUOTEMASTER_USERNAME`. Paste the shared username.
4. Create a second secret named exactly `QUOTEMASTER_PASSWORD`. Paste the shared password.
5. Open Actions, then Seal site, then Run workflow, then Run workflow.
6. When it finishes, it commits a sealed `index.html` on `main`. Pages publishes that commit.

To change the sign-in later, update those secrets, or edit `password.config`, and seal again the same way.

## Fleas

Fleas is under Other / one-time, in the One-time service group, next to One-time pest. It is a two-visit one-time service. The quote shows the first visit, the second follow-up visit at $0.00, then sales tax on the total of those lines. The tax is 8% for a City of Jackson zip and 7% otherwise.

Set the amounts in `_src/prices.config.js`:

- `fleas` is the first visit, in dollars, before tax. It is `250` right now.
- `fleasFollowUp` is the second visit. It is `0`, which the quote shows as `$0.00`.

Do not type a dollar sign. After a change, seal the page again. Editing the file on GitHub does not change the live site until the seal runs, because the live page only contains the sealed copy.

Bed bugs are not on the quote.

## What someone with only the link can see

They can see the company name, the username box, the password box, and Sign in. They cannot see the agreement, the prices, the customer form, or the shared sign-in by viewing the page source or by opening the old `app.js`, `pricing.js`, or `techs.json` addresses. Those files are no longer on the site. The quote is encrypted with AES-256-GCM. The key is derived from the shared username and password together with PBKDF2-SHA-256 at 600,000 rounds. Neither value is in the page.

This is not a server login. The site cannot lock a person out or see who tried a password. A short password can be guessed offline, only slowly. Use a long one.

This GitHub repository is public. The editable quote is in `_src`. GitHub Pages does not publish that folder, but anyone who opens the repository on GitHub can read it. The password is not in the repository. Hiding `_src` means making the repository private. On a free GitHub plan, Pages from a private repository may be unavailable, so leave the repository public unless the plan includes private Pages.

Do not add a file named `.nojekyll`. That turns Jekyll off and would publish `_src` on the live site.

## Deploy

Pages is set to the `main` branch, folder `/`. A merge or any other push to `main` is what updates the live site. GitHub usually finishes that within a minute or two.

Quote wording, the flea price, and the shared sign-in change for techs only after `index.html` is sealed again. A merge that does not seal leaves the previous public page in place. The first merge of this gate publishes the login screen only, until the sign-in steps above have been run.

## Quoting

Does not write to Fieldster and does not open Visio files. Three footage choices. Prices follow the Quote Master: renewal $185 up to 2,500 sq ft plus $10 per started 1,000 sq ft, crawl $50, $1 per mile over 50, $0.10 per outside foot over 300, mosquito $69 under 5,000 sq ft otherwise sq ft times 0.0125 times 1.3, stations $25 each, rat cleanout $250 flat. Sales tax is 8% for a City of Jackson zip and 7% for every other zip. The zip code is required.

Send as Agreement builds the one-page PDF in the page itself, with no outside library: customer name, address, zip code, phone, email, service, quoted price, sales tax at 7% or 8%, total, signature, printed name, and date. Customer email is required. Email sends to the customer and always copies office@family-termite.com. A text to the customer also opens that office copy. There is no way to skip the office.

Fleas uses the same visit-style agreement, written for two visits. The first visit is the `fleas` amount in `_src/prices.config.js`. The follow-up visit is `fleasFollowUp`. Tax is still 7% of the two lines together.

Pest service, outside only sits next to regular pest service. It is monthly or quarterly. The price starts at $79 up to 2,500 sq ft, then $10 per started 1,000, the same rounding as regular pest, plus 8% tax in the City of Jackson and 7% everywhere else. The agreement and the email subject say "Pest service (outside only), monthly" or "Pest service (outside only), quarterly".

Pest service, inside only sits next to outside only. It is monthly or quarterly and uses that same $79 price, the same $10 per started 1,000, and the same 8% or 7% tax. The agreement and the email subject say "Pest service (inside only), monthly" or "Pest service (inside only), quarterly".

City of Jackson zips, from the Census Bureau 2020 ZCTA-to-Place file for Jackson city, are 39174, 39201, 39202, 39203, 39204, 39206, 39210, 39211, 39212, 39213, 39216, 39217, and 39269. The list is in `_src/pricing.js`.

## Winter and outdoor lines

Rodent station service sits with Rodent stations. It is monthly, every other month, or quarterly. The visit is $15 a station with a $45 minimum. Four stations are $60. The boxes stay $25 each, and rat cleanout stays $250. The agreement is month to month. The email subject is "Rodent station service, monthly", "Rodent station service, bimonthly", or "Rodent station service, quarterly".

Rodent / foundation exclusion is $495 for the first 10 openings, then $45 each. Sixteen openings are $765. It is this visit only.

Vapor barrier is $0.95 per crawl square foot, the existing Excel rate. Crawl-space encapsulation is $4.50 per crawl square foot with a $4,500 minimum. 1,200 square feet is $5,400. The dehumidifier is an optional add-on at $995 and starts off. Drainage and sump are not priced. Attic insulation removal and replacement shows removal and new insulation at $1.50 per square foot each. The $4,950 minimum applies to the whole job. 1,200 square feet is $4,950. 2,000 square feet is $6,000.

Bat-contaminated attic insulation - remove & replace (R-38) sits next to that attic line, under Other / one-time in the Winter / exclusion group. It is $4.04 per square foot of attic, with a $4,950.00 minimum. The quantity is attic square feet. This price already includes guano sanitizing, removal, disposal, new blown cellulose to R-38, and equipment rental (vacuum + blower), so there are no separate rental lines. 4,820 square feet is $19,472.80 before tax. 1,000 square feet hits the minimum at $4,950.00. It is this visit only. Sales tax is still 8% for a City of Jackson zip and 7% everywhere else.

Wildlife inspection is $149. The office can waive it to $0. Wildlife trapping is $349 for the first animal and $99 for each additional one. Three animals are $547. Bat houses are $40 each. Wildlife inspection and trapping show only when `OFFER_WILDLIFE` in `_src/prices.config.js` is true. It ships true. Check with the office before quoting wildlife. Set it to false to hide those two lines.

Driveway pressure washing is $0.32 per square foot with a $165 minimum. 800 square feet is $256. Gutter cleaning is $0.70 per linear foot with a $125 minimum. 200 feet is $140. Leaf and limb removal is $275 for a quarter truck, $450 for a half, $600 for three quarters, and $725 for a full truck. All three are this visit only.

Borate treatment is under Other / one-time, in the Termite / wood group. It is $4.86 per board foot with no minimum. The owner approved this price. 100 board feet is $486.00, plus 7% tax is $520.02, or $524.88 at 8% in a City of Jackson zip. It is this visit only.

A winter-date prepay control on exclusion, encapsulation, and attic takes 10% off that job when it is turned on. It ships off. On full pest service, an annual prepay choice can take 3% off the year or add mosquito at $0. It ships off. Neither offer changes a quote until someone turns it on.

These lines use the same zip tax as the rest of the quote. There is no commercial price. After a price change, seal the page again.
