# Editing the site

This is the guide for the AI Safety Quest team. You do not need to know
anything about code to make changes here.

## The short version

You log into a website, type into labelled boxes, and click Save. About a
minute later aisafety.quest shows your change. That is the whole job.

## Getting set up (once)

1. Create a free [GitHub account](https://github.com/signup) if you do not
   have one, and send your username to whoever runs the repository so they
   can add you.
2. Go to [app.pagescms.org](https://app.pagescms.org) and sign in with
   GitHub.
3. Choose the `ai-safety-quest` repository.

That is it. No credit card, no subscription, nothing to install.

## Making a change

Pick a page from the list on the left. You will see that page's **Sections**
laid out top to bottom, in the same order they appear on the site.

- **Change words** by opening a section and typing into the boxes.
- **Add a section** with the Add button, then choose what kind you want.
- **Remove a section** with the delete button next to it.
- **Reorder sections** by dragging them.

Click **Save** when you are happy. Your change goes live in about a minute.
If nothing appears after two minutes, check the Actions tab on GitHub to see
whether the publish is still running.

## The kinds of section

| Section | What it looks like | Used on |
| --- | --- | --- |
| **Cards row** | Three or more cards, each with an icon, a title and a paragraph | Home, Navigation Calls, Volunteer, Donate |
| **Team members** | Round photos or coloured initials with names and bios | About |
| **Statistics row** | Big numbers with labels underneath | Home |
| **Numbered steps** | A vertical list of numbered steps | Navigation Calls |
| **Text section** | Sub-headings and paragraphs, with proper formatting | Navigation Calls |
| **Topic grid** | A grid of short title-and-description pairs | Volunteer |
| **Text beside statistics** | A column of text with numbers alongside it | About |
| **Big quote panel** | One large sentence in a soft panel | Home |
| **Call to action band** | The blue gradient band with buttons | Every page |

Every kind is available on every page, so you can put a cards row on the
About page or a statistics row on the Donate page if you want to.

## Things worth knowing

**Icons come from a fixed set.** When you add a card you pick an icon from a
dropdown: compass, layers, tick, warning triangle, open book, pencil, pen,
people, megaphone, chart, heart, sparkle. They are drawn to match the site,
which is why you cannot upload your own. They all share one blue, so a row of
cards reads as a set rather than as a row of different colours.

**Icon placement.** A cards row can put its icons above the titles or beside
them. Beside is better when the cards carry a long paragraph, because the
icon no longer costs a line of empty space at the top of every card. The
Volunteer page uses beside; the shorter rows elsewhere use above.

**Spacing.** Each section can be normal, tighter or roomier. Whichever you
pick sets the space above and below together, so a section cannot end up
squashed at the top and floating at the bottom. Two sections sharing the same
background also share the gap between them rather than each adding their own.

**Photos are optional.** On the team section, upload a headshot and it
replaces the blue circle beside the person's name. Without one, the circle
shows their first initial. Uploaded images are stored in the site's `assets`
folder.

**The `==` trick.** In the big quote panel, wrapping words in double equals
signs gives them the blue gradient. So `we need ==many more people==
working on this` puts the gradient on "many more people".

**Link name.** Most sections have a "Link name" box, which you can leave
empty. It exists so other pages can link straight to a section: the Apply
band has the link name `apply`, which is what makes
`navigation-calls.html#apply` jump there. If you change or clear one of
these, links pointing at it will stop working.

**Text formatting.** The "Text section" and "Text beside statistics" boxes
give you a small editor with bold, italics, links, bullets and sub-headings.
Everything else is plain text on purpose, so a stray bit of formatting
cannot break the layout.

## What you cannot do from here

By design, the editor does not let you change the site's design: colours,
fonts, spacing and the overall layout are fixed. You also cannot add an
entirely new page, or edit the nav bar, the footer, or the big headline at
the top of each page. Those live in the HTML files.

The headline and nav are deliberately left out because they are what search
engines read first, and they change rarely enough that they are worth a
second pair of eyes.

If you want any of that changed, it is a normal edit to the site's files, and
any developer (or Claude) can do it in a few minutes.

## If something goes wrong

Every save is recorded, and any past version can be restored.

The fastest fix is usually to change the text back and save again. For
anything bigger, go to the repository on GitHub, open the **Commits** list,
find the change that caused the problem, and press **Revert**. The site goes
back to how it was, live, within a minute.

You cannot break the site's design from inside the editor, and if a save ever
fails to publish, the previous version stays up rather than the site going
down.

## If Pages CMS ever disappears

It does not hold your content. Everything you type is saved as plain files in
the project's own repository, which the team owns. If Pages CMS shut down
tomorrow the website would keep running exactly as it is, and you would
either edit those files directly or connect a different editor to them.

## For developers

Content lives in `content/*.json`, one file per page, each a list of blocks.
`render.js` turns those blocks into the same markup the pages used to have
hand-written; `.pages.yml` describes the editing forms.

To add a new kind of section, add a builder to `BLOCKS` in `render.js` and a
matching entry under `blocks:` in `.pages.yml`. To add an icon, add its SVG
paths to `ICONS` in `render.js` and its name to the two `icon` dropdowns in
`.pages.yml`.

Preview locally with `python3 -m http.server 8000`. Opening the HTML files
directly with `file://` will not work, because the browser blocks reading the
content files that way.
