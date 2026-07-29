/* AI Safety Quest block renderer.

   Each page's editable sections live in content/<page>.json as a list of
   blocks. This file turns those blocks into the same markup the site used to
   have hand-written, so the team can add, remove and reorder sections from
   Pages CMS without touching HTML.

   The nav, hero and footer stay in the HTML files. They rarely change and
   they carry the page's search-engine content, so they are deliberately not
   part of this. */

(function () {
  "use strict";

  /* ---------------------------------------------------------------- icons */
  /* The icon picker in the CMS offers exactly these names. */
  var ICONS = {
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    layers: '<path d="M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4z"/><path d="M9 4v13M15 6.5v13"/>',
    check: '<path d="M5 12l4.5 4.5L19 7"/>',
    warning: '<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17.2v.3"/>',
    book: '<path d="M12 5.5C10.5 4 8.5 3.5 6 3.5v14c2.5 0 4.5.5 6 2 1.5-1.5 3.5-2 6-2v-14c-2.5 0-4.5.5-6 2z"/><path d="M12 5.5v14"/>',
    pencil: '<path d="M14 3l7 7-11 11H3v-7z"/><path d="M12.5 6.5l5 5"/>',
    pen: '<path d="M16.5 3.5l4 4L8 20H4v-4z"/><path d="M14 6l4 4"/>',
    people: '<circle cx="8.5" cy="8" r="3"/><circle cx="16" cy="9.5" r="2.5"/><path d="M3.5 19c.6-3 2.6-5 5-5s4.4 2 5 5"/><path d="M14.5 14.6c2 .3 3.6 2 4 4.4"/>',
    megaphone: '<path d="M4 10v4l11 5V5z"/><path d="M15 8.5c2 .5 3.5 1.8 3.5 3.5S17 15 15 15.5"/>',
    chart: '<path d="M4 19V5M4 19h16"/><path d="M8 15l3.5-4 3 2.5L19 8"/>',
    heart: '<path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.65-7 9-7 9z"/>',
    sparkle: '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>'
  };

  /* ------------------------------------------------------------ utilities */

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* External links open in a new tab, the way the hand-written pages did. */
  function linkAttrs(href) {
    if (/^https?:\/\//i.test(href) && href.indexOf(location.host) === -1) {
      return ' target="_blank" rel="noopener"';
    }
    return "";
  }

  /* Inline formatting, applied to text that has already been escaped.
     Supported: ==gradient==, **bold**, *italic*, `code`, [text](url), images. */
  function inline(text) {
    return text
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, href) {
        return '<a href="' + href + '"' + linkAttrs(href) + ">" + label + "</a>";
      })
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/==([^=]+)==/g, '<span class="grad-text">$1</span>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])\*([^*\n]+)\*/g, "$1<em>$2</em>")
      .replace(/(^|[\s(])_([^_\n]+)_/g, "$1<em>$2</em>");
  }

  var BLOCK_START = /^(#{2,4}\s|>\s?|\s*([-*+]|\d+\.)\s)/;

  /* A deliberately small Markdown subset: headings, lists, quotes,
     paragraphs. Anything else is shown as plain text rather than guessed at,
     which keeps the CMS output predictable. Raw HTML is escaped, not run. */
  function markdown(source) {
    var lines = String(source == null ? "" : source).replace(/\r\n?/g, "\n").split("\n");
    var out = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];

      if (!line.trim()) { i++; continue; }

      var heading = /^(#{2,4})\s+(.*)$/.exec(line);
      if (heading) {
        var level = heading[1].length;
        out.push("<h" + level + ">" + inline(esc(heading[2])) + "</h" + level + ">");
        i++;
        continue;
      }

      if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
        var ordered = /^\s*\d+\./.test(line);
        var items = [];
        while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
          items.push("<li>" + inline(esc(lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, ""))) + "</li>");
          i++;
        }
        var tag = ordered ? "ol" : "ul";
        out.push("<" + tag + ">" + items.join("") + "</" + tag + ">");
        continue;
      }

      if (/^>\s?/.test(line)) {
        var quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^>\s?/, ""));
          i++;
        }
        out.push("<blockquote><p>" + inline(esc(quote.join(" "))) + "</p></blockquote>");
        continue;
      }

      var paragraph = [];
      while (i < lines.length && lines[i].trim() && !BLOCK_START.test(lines[i])) {
        paragraph.push(lines[i]);
        i++;
      }
      out.push("<p>" + inline(esc(paragraph.join(" "))) + "</p>");
    }

    return out.join("");
  }

  /* One line of formatted text, with no wrapping paragraph. */
  function line(text) {
    return inline(esc(text));
  }

  function icon(name) {
    var paths = ICONS[name] || ICONS.sparkle;
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + "</svg>";
  }

  /* The heading group shared by most blocks. Omitted entirely when empty, so
     a section can be just a row of cards. */
  function sectionHead(block, align) {
    var parts = [];
    if (block.eyebrow) parts.push('<span class="eyebrow">' + line(block.eyebrow) + "</span>");
    if (block.heading) parts.push("<h2>" + line(block.heading) + "</h2>");
    if (block.intro) parts.push('<p class="sub">' + line(block.intro) + "</p>");
    if (!parts.length) return "";
    /* Left-aligned heads sit inside an element that already reveals. */
    var cls = align === "left" ? "section-head left" : "section-head reveal";
    return '<div class="' + cls + '">' + parts.join("") + "</div>";
  }

  function footnote(block) {
    if (!block.footnote) return "";
    var cls = block.footnoteSize === "small"
      ? "small-print center reveal section-note"
      : "sub center reveal section-note";
    return '<p class="' + cls + '">' + line(block.footnote) + "</p>";
  }

  function button(block) {
    var b = block.button;
    if (!b || !b.label || !b.url) return "";
    return (
      '<div class="cta-row reveal"><a class="btn btn-primary btn-lg" href="' +
      esc(b.url) + '"' + linkAttrs(b.url) + ">" + line(b.label) + "</a></div>"
    );
  }

  function statItems(items) {
    return (items || [])
      .map(function (item) {
        return '<div class="stat reveal"><b>' + line(item.value) + "</b><span>" + line(item.label) + "</span></div>";
      })
      .join("");
  }

  /* ----------------------------------------------------------- block types */

  var BLOCKS = {
    stats: function (block) {
      return '<div class="container"><div class="stats" data-stagger>' + statItems(block.items) + "</div></div>";
    },

    cards: function (block) {
      /* "inline" puts the icon on the title's line, which keeps cards
         carrying a long paragraph from opening with a band of space. */
      var cardClass = block.iconStyle === "inline" ? "card icon-inline reveal" : "card reveal";
      var cards = (block.items || [])
        .map(function (item) {
          return (
            '<article class="' + cardClass + '">' +
            '<div class="card-head">' +
            '<div class="icon-tile">' + icon(item.icon) + "</div>" +
            "<h3>" + line(item.title) + "</h3>" +
            "</div>" +
            "<p>" + line(item.body) + "</p>" +
            "</article>"
          );
        })
        .join("");
      return (
        '<div class="container">' +
        sectionHead(block) +
        '<div class="grid-3" data-stagger>' + cards + "</div>" +
        button(block) +
        footnote(block) +
        "</div>"
      );
    },

    people: function (block) {
      var cards = (block.items || [])
        .map(function (item) {
          var face = item.photo
            ? '<div class="avatar has-photo"><img src="' + esc(item.photo) + '" alt="' + esc(item.name) + '"></div>'
            : '<div class="avatar">' +
              esc((item.initial || item.name || "?").trim().charAt(0).toUpperCase()) +
              "</div>";
          return (
            '<article class="card reveal">' +
            '<div class="person-head">' + face + "<h3>" + line(item.name) + "</h3></div>" +
            "<p>" + line(item.bio) + "</p>" +
            "</article>"
          );
        })
        .join("");
      return (
        '<div class="container">' +
        sectionHead(block) +
        '<div class="grid-3" data-stagger>' + cards + "</div>" +
        footnote(block) +
        "</div>"
      );
    },

    timeline: function (block) {
      var steps = (block.items || [])
        .map(function (item, index) {
          return (
            '<li class="reveal"><span class="dot">' + (index + 1) + "</span>" +
            "<h3>" + line(item.title) + "</h3>" +
            "<p>" + line(item.body) + "</p></li>"
          );
        })
        .join("");
      return (
        '<div class="container">' +
        sectionHead(block) +
        '<ul class="timeline" data-stagger>' + steps + "</ul>" +
        "</div>"
      );
    },

    prose: function (block) {
      var parts = (block.parts || [])
        .map(function (part) {
          return (
            '<div class="prose reveal">' +
            (part.heading ? "<h3>" + line(part.heading) + "</h3>" : "") +
            markdown(part.body) +
            "</div>"
          );
        })
        .join("");
      return '<div class="container">' + sectionHead(block) + parts + button(block) + "</div>";
    },

    resources: function (block) {
      var items = (block.items || [])
        .map(function (item) {
          return '<div class="resource reveal"><b>' + line(item.title) + "</b><span>" + line(item.body) + "</span></div>";
        })
        .join("");
      return (
        '<div class="container">' +
        sectionHead(block) +
        '<div class="resources-grid" data-stagger>' + items + "</div>" +
        "</div>"
      );
    },

    split: function (block) {
      return (
        '<div class="container split">' +
        '<div class="reveal">' + sectionHead(block, "left") + markdown(block.body) + "</div>" +
        '<div class="stats cols-2" data-stagger>' + statItems(block.stats) + "</div>" +
        "</div>"
      );
    },

    statement: function (block) {
      var link = block.link && block.link.label && block.link.url
        ? '<a class="link-arrow" href="' + esc(block.link.url) + '"' + linkAttrs(block.link.url) + ">" + line(block.link.label) + "</a>"
        : "";
      return (
        '<div class="container"><div class="panel panel-soft reveal">' +
        '<p class="panel-statement">' + line(block.text) + "</p>" +
        link +
        "</div></div>"
      );
    },

    cta: function (block) {
      var buttons = (block.buttons || [])
        .map(function (item) {
          if (!item.label || !item.url) return "";
          var cls = item.style === "plain" ? "link-plain" : "btn btn-white btn-lg";
          return '<a class="' + cls + '" href="' + esc(item.url) + '"' + linkAttrs(item.url) + ">" + line(item.label) + "</a>";
        })
        .join("");
      return (
        '<div class="container"><div class="panel panel-grad reveal">' +
        (block.heading ? "<h2>" + line(block.heading) + "</h2>" : "") +
        (block.intro ? '<p class="sub">' + line(block.intro) + "</p>" : "") +
        (buttons ? '<div class="cta-row">' + buttons + "</div>" : "") +
        (block.footnote ? '<p class="small-print">' + line(block.footnote) + "</p>" : "") +
        "</div></div>"
      );
    }
  };

  /* Spacing sets the space above and below a section together. "raised"
     is an older name kept so existing content keeps rendering. */
  var SPACING = {
    normal: "",
    raised: "",
    tight: "tight",
    roomy: "roomy"
  };

  function renderBlock(block) {
    var build = BLOCKS[block.type];
    if (!build) {
      console.warn('Unknown block type "' + block.type + '" was skipped.');
      return "";
    }
    var classes = [];
    var spacing = SPACING[block.spacing];
    if (spacing) classes.push(spacing);
    if (block.background === "gray") classes.push("bg-gray");

    return (
      "<section" +
      (block.anchor ? ' id="' + esc(block.anchor) + '"' : "") +
      (classes.length ? ' class="' + classes.join(" ") + '"' : "") +
      ">" + build(block) + "</section>"
    );
  }

  /* ------------------------------------------------------------------ boot */

  var mount = document.querySelector("[data-blocks]");
  var page = document.body.getAttribute("data-page");
  if (!mount || !page) return;

  fetch("content/" + page + ".json", { cache: "no-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error("content/" + page + ".json returned " + response.status);
      return response.json();
    })
    .then(function (data) {
      mount.innerHTML = (data.blocks || []).map(renderBlock).join("");
      document.dispatchEvent(new CustomEvent("quest:rendered"));

      /* Landing on a #anchor inside a rendered section: the browser already
         tried to scroll before this content existed, so do it again. */
      if (location.hash.length > 1) {
        var target = document.getElementById(location.hash.slice(1));
        if (target) target.scrollIntoView();
      }
    })
    .catch(function (error) {
      console.error("Could not load page content:", error);
    });
})();
