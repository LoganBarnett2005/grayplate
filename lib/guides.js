/* Playbook parser. The markdown in docs/playbook.md is the source.
   get_guide, the Guides tab, and the HTTP API all use this module. */

export function slugId(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/^\d+\.\s*/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "section";
}

function inline(raw) {
  let t = String(raw)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  t = t.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(?<!\*)\*(?!\s)(.+?)(?<!\s)\*(?!\*)/g, "<em>$1</em>");
  t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
  return t;
}

export function parsePlaybook(markdown) {
  const lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  const sections = [];
  let cur = null;
  let body = [];
  let ul = [];
  let ol = [];
  const intro = [];

  function flushLists(target) {
    if (ul.length) {
      target.push("<ul>" + ul.map((x) => `<li>${inline(x)}</li>`).join("") + "</ul>");
      ul = [];
    }
    if (ol.length) {
      target.push("<ol>" + ol.map((x) => `<li>${inline(x)}</li>`).join("") + "</ol>");
      ol = [];
    }
  }

  function finishSection() {
    flushLists(body);
    if (cur) {
      cur.html = body.join("\n");
      cur.markdown = cur._md.join("\n").trim();
      delete cur._md;
      sections.push(cur);
    }
  }

  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (l.startsWith("## ")) {
      finishSection();
      const title = l.slice(3).trim().replace(/^\d+\.\s*/, "");
      cur = { id: slugId(title), title, html: "", _md: [] };
      body = [];
    } else if (l.startsWith("# ")) {
      /* document title */
    } else if (!cur) {
      if (l.trim() && l.trim() !== "---") intro.push(`<p>${inline(l)}</p>`);
    } else if (l.startsWith("### ")) {
      flushLists(body);
      body.push(`<h4>${inline(l.slice(4))}</h4>`);
      cur._md.push(l);
    } else if (l.startsWith("|")) {
      flushLists(body);
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        if (!/^\|[-| :]+\|$/.test(lines[i].trim())) {
          rows.push(lines[i].trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim()));
        }
        cur._md.push(lines[i]);
        i += 1;
      }
      if (rows.length) {
        const head = rows[0].map((c) => `<th>${inline(c)}</th>`).join("");
        const rest = rows.slice(1).map((r) => "<tr>" + r.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>").join("");
        body.push(`<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rest}</tbody></table></div>`);
      }
      continue;
    } else if (/^- /.test(l)) {
      if (ol.length) flushLists(body);
      ul.push(l.slice(2));
      cur._md.push(l);
    } else if (/^\d+\. /.test(l)) {
      if (ul.length) flushLists(body);
      ol.push(l.replace(/^\d+\.\s/, ""));
      cur._md.push(l);
    } else if (l.trim() === "---" || l.trim() === "") {
      flushLists(body);
      if (l.trim() === "") cur._md.push("");
    } else {
      flushLists(body);
      body.push(`<p>${inline(l)}</p>`);
      cur._md.push(l);
    }
    i += 1;
  }
  finishSection();
  return { intro: intro.join("\n"), sections };
}

export function getGuide(parsed, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q || q === "index" || q === "list" || q === "all") {
    return {
      id: "index",
      title: "Grayplate playbook",
      intro: parsed.intro,
      sections: parsed.sections.map((s) => ({ id: s.id, title: s.title }))
    };
  }
  const exact = parsed.sections.find((s) => s.id === q || s.title.toLowerCase() === q);
  if (exact) return { id: exact.id, title: exact.title, markdown: exact.markdown, html: exact.html };
  const hits = parsed.sections.filter((s) =>
    (s.title + "\n" + s.markdown).toLowerCase().includes(q)
  );
  if (hits.length === 1) {
    const s = hits[0];
    return { id: s.id, title: s.title, markdown: s.markdown, html: s.html };
  }
  return {
    id: "search",
    title: "Matching guides",
    query,
    sections: hits.map((s) => ({ id: s.id, title: s.title, excerpt: s.markdown.slice(0, 280) }))
  };
}
