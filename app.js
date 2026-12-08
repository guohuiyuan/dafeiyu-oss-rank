(function () {
  const DATA_VER = "20261208-3";

  const state = {
    episodes: [],
    currentId: null,
    dataCache: new Map(),
    search: "",
    tag: "全部",
    sort: "rank",
    appendixTab: "oss",
  };

  const fmtNum = (n) => Number(n || 0).toLocaleString("zh-CN");
  const fmtCompact = (n) => {
    const v = Number(n || 0);
    if (v >= 10000) return (v / 10000).toFixed(v >= 100000 ? 1 : 2).replace(/\.0+$/, "") + "万";
    return v.toLocaleString("zh-CN");
  };

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function iconHtml(icon, name) {
    if (icon) {
      return `<img class="item-icon" src="${esc(icon)}" alt="${esc(name)}" loading="lazy" onerror="this.style.display='none'" />`;
    }
    const ch = (name || "?").trim().charAt(0).toUpperCase();
    return `<div class="item-icon-fallback">${esc(ch)}</div>`;
  }

  async function init() {
    const toggleBtn = document.getElementById("formula-toggle");
    const drawer = document.getElementById("formula-drawer");
    toggleBtn.addEventListener("click", () => {
      const open = drawer.hasAttribute("hidden");
      if (open) drawer.removeAttribute("hidden");
      else drawer.setAttribute("hidden", "");
      toggleBtn.setAttribute("aria-expanded", String(open));
    });

    document.getElementById("search-input").addEventListener("input", (e) => {
      state.search = e.target.value.trim().toLowerCase();
      renderMainList();
    });

    document.getElementById("sort-select").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderMainList();
    });

    const res = await fetch(`data/episodes.json?v=${DATA_VER}`, { cache: "no-cache" });
    state.episodes = await res.json();

    const totalMain = state.episodes.reduce((acc, e) => acc + (e.mainCount || 0), 0);
    const totalApp = state.episodes.reduce((acc, e) => acc + (e.ossAppendixCount || 0) + (e.supplementCount || 0), 0);
    document.getElementById("total-projects-badge").textContent =
      `已归档 ${state.episodes.length} 期 · ${totalMain + totalApp} 款开源项目`;

    window.addEventListener("hashchange", () => {
      const hid = location.hash.replace("#", "").trim();
      if (hid && hid !== state.currentId && state.episodes.some((e) => e.id === hid)) {
        selectEpisode(hid);
      }
    });

    const hashId = location.hash.replace("#", "").trim();
    const initial = state.episodes.find((e) => e.id === hashId) || state.episodes[0];
    renderEpisodeSwitcher();
    await selectEpisode(initial.id);
  }

  function renderEpisodeSwitcher() {
    const nav = document.getElementById("episode-switcher");
    nav.innerHTML = state.episodes
      .map(
        (ep) => `
        <button type="button" class="ep-tab ${ep.id === state.currentId ? "active" : ""}" data-ep="${esc(ep.id)}">
          <span class="ep-tab-num">${esc(ep.issue)}</span>
          <span>${esc(ep.shortTitle)}</span>
          <span class="ep-tab-count">${ep.mainCount}强</span>
        </button>`
      )
      .join("");

    nav.querySelectorAll(".ep-tab").forEach((btn) => {
      btn.addEventListener("click", () => selectEpisode(btn.dataset.ep));
    });
  }

  async function selectEpisode(id) {
    state.currentId = id;
    state.tag = "全部";
    state.search = "";
    state.sort = "rank";
    state.appendixTab = "oss";
    document.getElementById("search-input").value = "";
    document.getElementById("sort-select").value = "rank";
    history.replaceState(null, "", `#${id}`);
    renderEpisodeSwitcher();

    let ep = state.dataCache.get(id);
    if (!ep) {
      const meta = state.episodes.find((e) => e.id === id);
      const res = await fetch(`${meta.dataFile}?v=${DATA_VER}`, { cache: "no-cache" });
      ep = await res.json();
      state.dataCache.set(id, ep);
    }

    renderBanner(ep);
    renderPodium(ep);
    renderFilters(ep);
    renderMainList();
    renderAppendix(ep);
  }

  function currentEpisode() {
    return state.dataCache.get(state.currentId);
  }

  function renderBanner(ep) {
    const meta = state.episodes.find((e) => e.id === ep.id);
    const ossAppCount = (ep.appendixPages || [])
      .filter((p) => p.kind === "oss_no_video")
      .reduce((a, p) => a + p.items.length, 0);
    const top1 = ep.mainRank[0];
    const el = document.getElementById("episode-banner");
    const coverBlock = ep.videoUrl
      ? `<a class="ep-cover-link" href="${esc(ep.videoUrl)}" target="_blank" rel="noopener" title="前往 B 站观看本期正片">
          <img class="ep-cover" src="${esc(ep.cover)}" alt="${esc(ep.subtitle)}" />
          <span class="ep-cover-play">▶ B站看正片 ${esc(ep.videoBvid || "")}</span>
        </a>`
      : `<img class="ep-cover" src="${esc(ep.cover)}" alt="${esc(ep.subtitle)}" />`;

    el.innerHTML = `
      ${coverBlock}
      <div class="ep-info">
        <div class="ep-head-row">
          <h2>${esc(ep.brandTitle)} ${esc(ep.issue)} · ${esc(ep.subtitle)}</h2>
          ${
            ep.videoUrl
              ? `<a class="btn-bili-watch" href="${esc(ep.videoUrl)}" target="_blank" rel="noopener">▶ B站看本期正片 (${esc(ep.videoBvid)})</a>`
              : ""
          }
        </div>
        <p class="ep-desc">${esc(ep.mission)} · 数据更新于 <strong>${esc(ep.collectedAt)}</strong></p>
        <div class="kpi-strip">
          <div class="kpi-box">
            <div class="kpi-label">主榜入围</div>
            <div class="kpi-val">${ep.mainRank.length} 款</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">开源遗珠${ep.supplement ? " + 补漏" : ""}</div>
            <div class="kpi-val">${ossAppCount}${ep.supplement ? ` + ${ep.supplement.length}` : ""} 款</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">本期冠军</div>
            <div class="kpi-val" style="font-size:15px">${esc(top1.name)}</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">冠军总分</div>
            <div class="kpi-val">${fmtNum(top1.score)}</div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("export-links").innerHTML = `
      ${ep.videoUrl ? `<a class="pill-link" href="${esc(ep.videoUrl)}" target="_blank" rel="noopener">▶ B站正片 (${esc(ep.videoBvid)})</a>` : ""}
      <a class="pill-link" href="${esc(meta.dataFile)}" download>⬇ 下载 JSON</a>
      <a class="pill-link" href="${esc(meta.csvFile)}" download>⬇ 下载 CSV (Excel)</a>
    `;
  }

  function renderPodium(ep) {
    const top3 = ep.mainRank.slice(0, 3);
    document.getElementById("podium-meta").textContent = `总分 = GitHub 开源分 + B 站互动分`;
    const grid = document.getElementById("podium-grid");
    grid.innerHTML = top3
      .map((it) => {
        const ghPct = Math.round((it.githubScore / Math.max(1, it.score)) * 100);
        const biliPct = 100 - ghPct;
        return `
          <article class="podium-card rank-${it.rank}">
            <div class="podium-top">
              <div class="podium-medal">#${it.rank}</div>
              ${iconHtml(it.icon, it.name)}
              <div style="min-width:0">
                <h3 class="podium-title">${esc(it.name)}</h3>
                <div class="podium-repo">${esc(it.repo)}</div>
              </div>
            </div>
            <div class="podium-score-row">
              <div class="podium-score">${fmtNum(it.score)}</div>
              <span class="tag tag-source">${esc(it.sourceTag || it.lang)}</span>
            </div>
            <div>
              <div class="split-bar">
                <div class="split-gh" style="width:${ghPct}%"></div>
                <div class="split-bili" style="width:${biliPct}%"></div>
              </div>
              <div class="split-legend">
                <span>GH ${fmtCompact(it.githubScore)} (${ghPct}%)</span>
                <span>B站 ${fmtCompact(it.biliScore)} (${biliPct}%)</span>
              </div>
            </div>
            <p class="podium-detail">${esc(it.detail)}</p>
            <div class="rank-links">
              <a class="link-btn" href="${esc(it.githubUrl)}" target="_blank" rel="noopener">★ ${fmtCompact(it.stars)} · GitHub</a>
              ${
                it.bili?.url
                  ? `<a class="link-btn link-btn-bili" href="${esc(it.bili.url)}" target="_blank" rel="noopener">▶ ${fmtCompact(it.bili.view)}播 · ${esc(it.bili.bvid)}</a>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderFilters(ep) {
    const tags = ["全部", ...Array.from(new Set(ep.mainRank.map((x) => x.sourceTag).filter(Boolean)))];
    const wrap = document.getElementById("filter-pills");
    wrap.innerHTML = tags
      .map(
        (t) =>
          `<button type="button" class="filter-pill ${t === state.tag ? "active" : ""}" data-tag="${esc(t)}">${esc(t)}</button>`
      )
      .join("");
    wrap.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tag = btn.dataset.tag;
        renderFilters(ep);
        renderMainList();
      });
    });
  }

  function renderMainList() {
    const ep = currentEpisode();
    if (!ep) return;
    let items = ep.mainRank.slice();

    if (state.tag !== "全部") {
      items = items.filter((it) => it.sourceTag === state.tag);
    }
    if (state.search) {
      const q = state.search;
      items = items.filter((it) => {
        const hay = [
          it.name,
          it.repo,
          it.lang,
          it.sourceTag,
          it.specs,
          it.detail,
          ...(it.features || []),
          it.bili?.author || "",
          it.bili?.bvid || "",
          it.bili?.title || "",
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }

    const sorters = {
      rank: (a, b) => a.rank - b.rank,
      githubScore: (a, b) => b.githubScore - a.githubScore,
      biliScore: (a, b) => b.biliScore - a.biliScore,
      stars: (a, b) => b.stars - a.stars,
      view: (a, b) => (b.bili?.view || 0) - (a.bili?.view || 0),
      favorite: (a, b) => (b.bili?.favorite || 0) - (a.bili?.favorite || 0),
    };
    items.sort(sorters[state.sort] || sorters.rank);

    document.getElementById("result-summary").textContent =
      `当前显示 ${items.length} / ${ep.mainRank.length} 款主榜项目` +
      (state.tag !== "全部" ? ` · 筛选「${state.tag}」` : "") +
      (state.search ? ` · 关键词「${state.search}」` : "");

    const list = document.getElementById("rank-list");
    if (!items.length) {
      list.innerHTML = `<div class="empty-state">没有找到匹配「${esc(state.search)}」的项目，换个关键词试试吧。</div>`;
      return;
    }

    list.innerHTML = items
      .map((it) => {
        const ghPct = Math.round((it.githubScore / Math.max(1, it.score)) * 100);
        const biliPct = 100 - ghPct;
        const b = it.bili || {};
        const rankCls = it.rank === 1 ? "top1" : it.rank <= 3 ? "top3" : "";
        return `
          <article class="rank-card">
            <div class="rank-card-main">
              <div class="rank-num ${rankCls}">#${String(it.rank).padStart(2, "0")}</div>
              <div class="rank-icon-slot">${iconHtml(it.icon, it.name)}</div>
              <div class="rank-body">
                <div class="rank-title-row">
                  <h3 class="rank-name">${esc(it.name)}</h3>
                  <a class="tag tag-repo" href="${esc(it.githubUrl)}" target="_blank" rel="noopener">${esc(it.repo)}</a>
                  ${it.sourceTag ? `<span class="tag tag-source">${esc(it.sourceTag)}</span>` : ""}
                  <span class="tag">${esc(it.lang || "Multi")}${it.license ? ` · ${esc(it.license)}` : ""}</span>
                  ${it.updatedAt ? `<span class="tag tag-date">GH更新 ${esc(it.updatedAt)}</span>` : ""}
                </div>
                <p class="rank-detail">${esc(it.detail || it.specs)}</p>
                ${
                  it.features?.length
                    ? `<div class="feature-chips">${it.features.map((f) => `<span class="feature-chip">${esc(f)}</span>`).join("")}</div>`
                    : ""
                }
                <div class="rank-links">
                  <a class="link-btn" href="${esc(it.githubUrl)}" target="_blank" rel="noopener">GitHub 仓库</a>
                  ${
                    b.url
                      ? `<a class="link-btn link-btn-bili" href="${esc(b.url)}" target="_blank" rel="noopener">▶ B站原片 @${esc(b.author)} (${esc(b.bvid)})</a>`
                      : ""
                  }
                  <button type="button" class="link-btn link-btn-detail" data-toggle-bd="${it.rank}">算分明细 ▾</button>
                </div>
              </div>
              <div class="score-col">
                <div class="score-total-row">
                  <span class="score-label">综合总分</span>
                  <span class="score-total">${fmtNum(it.score)}</span>
                </div>
                <div class="split-bar">
                  <div class="split-gh" style="width:${ghPct}%"></div>
                  <div class="split-bili" style="width:${biliPct}%"></div>
                </div>
                <div class="split-legend">
                  <span>GH ${fmtCompact(it.githubScore)}</span>
                  <span>B站 ${fmtCompact(it.biliScore)}</span>
                </div>
                <div class="mini-stats">
                  <div class="mini-stat"><span>★</span><strong>${fmtCompact(it.stars)}</strong></div>
                  <div class="mini-stat"><span>Fork</span><strong>${fmtCompact(it.forks)}</strong></div>
                  <div class="mini-stat"><span>播</span><strong>${fmtCompact(b.view)}</strong></div>
                  <div class="mini-stat"><span>藏</span><strong>${fmtCompact(b.favorite)}</strong></div>
                </div>
              </div>
            </div>
            <div class="breakdown-panel" id="bd-${it.rank}" hidden>
              <div class="bd-box">
                <div class="bd-title">GitHub 开源分：${fmtNum(it.githubScore)}（修正G ×${Number(it.corrG || 1).toFixed(3)}）</div>
                <div class="bd-row"><span>Stars (${fmtNum(it.stars)} × 10)</span><span>${fmtNum(it.stars * 10)}</span></div>
                <div class="bd-row"><span>Forks (${fmtNum(it.forks)} × 25)</span><span>${fmtNum(it.forks * 25)}</span></div>
                <div class="bd-row"><span>单维排名</span><span>Star #${it.subRanks?.stars || "-"} / 开源总 #${it.subRanks?.github || "-"}</span></div>
              </div>
              <div class="bd-box">
                <div class="bd-title">B 站互动分：${fmtNum(it.biliScore)}（修正A ×${Number(it.corrA || 1).toFixed(3)}）</div>
                <div class="bd-row"><span>播放 ${fmtNum(b.view)} · 赞 ${fmtNum(b.like)} · 币 ${fmtNum(b.coin)}</span><span>藏 ${fmtNum(b.favorite)}</span></div>
                <div class="bd-row"><span>评 ${fmtNum(b.reply)} · 享 ${fmtNum(b.share)} · 弹 ${fmtNum(b.danmaku)}</span><span>发布 ${esc((b.pubDate || "").slice(0, 10))}</span></div>
                <div class="bd-row"><span>代表视频</span><span>${esc((b.title || "").slice(0, 32))}</span></div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    list.querySelectorAll("[data-toggle-bd]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const panel = document.getElementById(`bd-${btn.dataset.toggleBd}`);
        const isHidden = panel.hasAttribute("hidden");
        if (isHidden) {
          panel.removeAttribute("hidden");
          btn.textContent = "收起明细 ▴";
        } else {
          panel.setAttribute("hidden", "");
          btn.textContent = "算分明细 ▾";
        }
      });
    });
  }

  function renderAppendix(ep) {
    const ossItems = (ep.appendixPages || [])
      .filter((p) => p.kind === "oss_no_video")
      .flatMap((p) => p.items);
    const closedItems = (ep.appendixPages || [])
      .filter((p) => p.kind === "closed_source")
      .flatMap((p) => p.items);
    const suppItems = ep.supplement || [];

    const tabs = [
      { key: "oss", label: `开源遗珠 · 无专题视频 (${ossItems.length})` },
      { key: "closed", label: `闭源标杆对照 (${closedItems.length})` },
    ];
    if (suppItems.length) {
      tabs.push({ key: "supplement", label: `评论区补漏清单 (${suppItems.length})` });
    }

    const tabWrap = document.getElementById("appendix-tabs");
    tabWrap.innerHTML = tabs
      .map(
        (t) =>
          `<button type="button" class="app-tab ${t.key === state.appendixTab ? "active" : ""}" data-atab="${t.key}">${esc(t.label)}</button>`
      )
      .join("");

    tabWrap.querySelectorAll(".app-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.appendixTab = btn.dataset.atab;
        renderAppendix(ep);
      });
    });

    const box = document.getElementById("appendix-content");
    if (state.appendixTab === "oss") {
      box.innerHTML = `<div class="appendix-grid">${ossItems
        .map(
          (c) => `
          <article class="app-card">
            ${iconHtml(c.icon, c.name)}
            <div class="app-body">
              <div class="app-head">
                <span class="app-name">${esc(c.name)}</span>
                ${c.githubUrl ? `<a class="tag tag-repo" href="${esc(c.githubUrl)}" target="_blank" rel="noopener">${esc(c.repo)}</a>` : `<span class="tag">${esc(c.repo)}</span>`}
                ${c.badge ? `<span class="tag">${esc(c.badge)}</span>` : ""}
                ${c.updatedAt ? `<span class="tag tag-date">GH更新 ${esc(c.updatedAt)}</span>` : ""}
              </div>
              <p class="app-note">${esc(c.note)}</p>
            </div>
          </article>`
        )
        .join("")}</div>`;
    } else if (state.appendixTab === "closed") {
      box.innerHTML = `<div class="appendix-grid">${closedItems
        .map(
          (c) => `
          <article class="app-card">
            ${iconHtml(c.icon, c.name)}
            <div class="app-body">
              <div class="app-head">
                <span class="app-name">${esc(c.name)}</span>
                <span class="tag">${esc(c.badge || c.repo)}</span>
              </div>
              <p class="app-note">${esc(c.note)}</p>
            </div>
          </article>`
        )
        .join("")}</div>`;
    } else {
      box.innerHTML = `<div class="appendix-grid">${suppItems
        .map(
          (c) => `
          <article class="app-card">
            ${iconHtml("", c.name)}
            <div class="app-body">
              <div class="app-head">
                <span class="app-name">${esc(c.name)}</span>
                <a class="tag tag-repo" href="${esc(c.githubUrl)}" target="_blank" rel="noopener">${esc(c.repo)}</a>
                <span class="tag">★ ${fmtCompact(c.stars)} · ${esc(c.lang)}</span>
              </div>
              <p class="app-note">${esc(c.note)}</p>
              <div class="rank-links">
                <a class="link-btn" href="${esc(c.githubUrl)}" target="_blank" rel="noopener">GitHub 仓库</a>
                ${
                  c.biliUrl
                    ? `<a class="link-btn link-btn-bili" href="${esc(c.biliUrl)}" target="_blank" rel="noopener">▶ B站演示 @${esc(c.author)} (${esc(c.bvid)})</a>`
                    : `<span class="tag tag-date">B站暂无专题视频</span>`
                }
              </div>
            </div>
          </article>`
        )
        .join("")}</div>`;
    }
  }

  init().catch((err) => {
    document.getElementById("rank-list").innerHTML = `<div class="empty-state">数据加载失败：${esc(err.message)}</div>`;
  });
})();
