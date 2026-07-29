# Keeping open roles in sync

A design proposal, not yet built. It describes how the list of open volunteer
roles could live in one place instead of two.

## The problem

Right now the list of open roles exists twice:

1. **The website** — the "Open roles" cards in `content/volunteer.json`,
   edited through Pages CMS.
2. **The recruiting form** — the Fillout form at
   `forms.fillout.com/t/1aGg6NptN7us`, which asks applicants which role they
   are interested in and therefore carries its own copy of the list.

Nothing connects them. Opening a role means remembering to edit both, and
closing one means remembering twice over. The failure is quiet in the worst
direction: the form keeps accepting applications for a role that is already
filled, and nobody notices until someone has spent an evening writing a
cover note for work that no longer exists.

There is one piece of good news. Role names appear in exactly one file on the
website (`content/volunteer.json`), so there is no third or fourth copy hiding
elsewhere.

## The shape of the fix

Put the roles in Airtable, and let both places read from it.

```
                    ┌───────────────────────────┐
                    │  Airtable                 │
                    │  "Volunteer Roles" table  │  ←── the team edits here
                    └────────────┬──────────────┘
                                 │
              ┌──────────────────┴───────────────────┐
              │                                      │
      read at build time                      read at form load
              │                                      │
              ▼                                      ▼
  ┌───────────────────────────┐          ┌──────────────────────────┐
  │ GitHub Action             │          │ Fillout record picker    │
  │ writes content/roles.json │          │ (native Airtable field)  │
  │ commits → Pages deploys   │          │ no code at all           │
  └───────────────────────────┘          └──────────────────────────┘
              │                                      │
              ▼                                      ▼
     aisafety.quest/volunteer            the application form
```

The two halves are deliberately different. The website reads Airtable **at
build time** and commits the result, so visitors never touch Airtable. The
form reads Airtable **live**, because Fillout already knows how to do that and
it costs nothing to let it.

## The Airtable table

One table, `Volunteer Roles`, one row per role:

| Field | Type | Feeds |
| --- | --- | --- |
| `Name` | Single line text | Card title on the site, choice label in the form |
| `Description` | Long text | Card paragraph on the site |
| `Icon` | Single select | Card icon on the site |
| `Open` | Checkbox | Whether the role appears anywhere at all |
| `Order` | Number | Card order on the site |

`Icon` must be a single select whose options are exactly the twelve icon names
the site knows, because the site cannot draw anything else:
`compass`, `layers`, `check`, `warning`, `book`, `pencil`, `pen`, `people`,
`megaphone`, `chart`, `heart`, `sparkle`.

Then add a view called **Open roles** that filters to `Open` is checked and
sorts by `Order`. Both consumers read that view rather than the raw table,
which means the team controls what is published and in what order from
Airtable's own interface, with no code change and no developer.

## The website half

A new workflow, `.github/workflows/sync-roles.yml`, that runs hourly, on
demand, and whenever Airtable pokes it:

```yaml
on:
  schedule:
    - cron: "17 * * * *"
  workflow_dispatch:
  repository_dispatch:
    types: [roles-changed]
```

It runs a small script that reads the **Open roles** view and writes
`content/roles.json`:

```js
const url = new URL(
  `https://api.airtable.com/v0/${process.env.AIRTABLE_BASE}/${encodeURIComponent("Volunteer Roles")}`
);
url.searchParams.set("view", "Open roles");

const res = await fetch(url, {
  headers: { Authorization: `Bearer ${process.env.AIRTABLE_TOKEN}` }
});
if (!res.ok) throw new Error(`Airtable returned ${res.status}: ${await res.text()}`);

const { records } = await res.json();
const items = records.map((r) => ({
  icon: ICONS.has(r.fields.Icon) ? r.fields.Icon : "sparkle",
  title: r.fields.Name,
  body: r.fields.Description
}));
```

Then it commits `content/roles.json` only if the file actually changed, so a
quiet hour produces no commit and no deploy.

The Airtable token is a fine-grained personal access token scoped to
`data.records:read` on that one base, stored as the `AIRTABLE_TOKEN` repository
secret. The base ID is not secret and can be a repository variable.

### Who owns which file

This is the part most worth getting right. Pages CMS writes
`content/volunteer.json`, and if the sync bot wrote there too, the two would
fight: a human edits the page, the bot overwrites the section a minute later,
and the human's change is gone with no obvious explanation.

So the roles get their own file, and ownership is absolute:

- **`content/roles.json`** — the bot's file. Generated whole, every time.
  Never hand-edited, never offered in Pages CMS.
- **`content/volunteer.json`** — the team's file. Contains a `roles` block
  holding the heading, intro, background and spacing, but no role items.

`render.js` gains one new block type, `roles`, which renders exactly like
`cards` but fetches its items from `content/roles.json`. `.pages.yml` gains a
matching entry with the usual heading and styling fields and no items list, so
the CMS shows the team a section they can retitle and restyle but whose
contents visibly come from elsewhere.

Nothing can conflict, because no file has two writers.

### When Airtable misbehaves

Because the roles are committed to git and rendered from a file in the repo,
an Airtable outage is invisible to visitors — the last good `roles.json` is
still on the site. The sync job is the only thing that notices.

Two guardrails matter:

- **Fail rather than write.** Any non-200 from Airtable aborts the job before
  it touches the file. A failed sync leaves yesterday's roles up, which is
  wrong but harmless; a half-written file is neither.
- **Refuse to publish an empty list by accident.** Zero open roles is almost
  always a mistyped filter or a permissions problem, not a real state, and
  silently emptying the section is the most damaging thing this job could do.
  So zero records fails the job. Genuinely having nothing open is then a
  deliberate act: run the workflow by hand with an `allow_empty` input, and
  edit the block's heading in Pages CMS to say so.

### One gotcha worth writing down

A commit pushed by a workflow using the default `GITHUB_TOKEN` does **not**
trigger other workflows. So the sync job committing to `main` will not, on its
own, set off `deploy-pages.yml` — the file would change in the repo and the
live site would not move, which is a confusing way to lose an afternoon.

The fix is to make the deploy callable and call it:

```yaml
# in deploy-pages.yml
on:
  push:
    branches: ["main"]
  workflow_dispatch:
  workflow_call:      # ← added
```

```yaml
# in sync-roles.yml
jobs:
  sync:
    # ... writes and commits, sets outputs.changed
  deploy:
    needs: sync
    if: needs.sync.outputs.changed == 'true'
    uses: ./.github/workflows/deploy-pages.yml
    permissions:
      contents: read
      pages: write
      id-token: write
```

## The form half

This part needs no code.

Fillout has a **record picker** field that draws its choices from an Airtable
table, connected over OAuth rather than with an API key. Point it at
`Volunteer Roles`, filter it to the **Open roles** view, and the form's role
question is correct on every single load — not within the hour, but always.

Replacing the current static role question with this has a useful side effect:
because the answer is a real link to an Airtable record rather than a piece of
text, applications land in Airtable attached to the role they are for. That
turns the roles table into a small applicant tracker for free, and makes
"how many people applied for Community Management this month" a question with
an answer.

It also means the form question follows renames automatically. Rename a role
in Airtable and the form updates itself, because it was never storing the name
in the first place.

## Deep links from the site

While the two are connected, each role card can link straight to the form with
that role already chosen, using Fillout's URL parameters:

```
https://forms.fillout.com/t/1aGg6NptN7us?role=Community%20Management
```

Someone reading about community management clicks once and the form knows why
they are there. This is optional and can come later.

## What still needs a person

- Writing the role descriptions. Nothing here generates copy.
- Keeping `Icon` to the twelve known names. Anything else silently renders as
  a sparkle.
- Published `?role=` links break if a role is renamed, since the name is in
  the URL. Only worth caring about if these get shared outside the site.

## Setup checklist

1. Create the Airtable base and `Volunteer Roles` table with the fields above.
2. Add the **Open roles** view, filtered and sorted.
3. Copy the five current roles out of `content/volunteer.json` into it.
4. Create a fine-grained Airtable token, `data.records:read` on that base only.
5. Add `AIRTABLE_TOKEN` as a repository secret and the base ID as a variable.
6. Build the repo side: `scripts/sync-roles.mjs`, `sync-roles.yml`, the
   `roles` block in `render.js` and `.pages.yml`, and `content/roles.json`.
7. In Fillout, connect the base and swap the role question for a record
   picker filtered to the **Open roles** view.
8. Optionally add an Airtable automation that calls `repository_dispatch` on
   record change, so the site updates in seconds instead of within the hour.

Steps 1 to 5 and 7 are Airtable and Fillout account work. Step 6 is the only
code, and it is perhaps an hour.

## The alternative, for the record

Airtable is a third system to own, and the roles are only text. The cheaper
option is to delete the problem instead of automating it: drop the role
question from the form entirely, link each card on the site to the form with
`?role=` prefilled, and let the one list in `content/volunteer.json` stay the
only list. No Airtable, no sync, no tokens, nothing to break.

The reason to prefer Airtable anyway is the tracking. A form bound to Airtable
gives structured applications per role, which is a thing a volunteer
organization actually needs and does not currently have. If that is not
wanted, the alternative above is genuinely better, and this document is
overkill.
