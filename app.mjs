import { projects, posts } from './content.mjs'
import { sculpture, cover } from './art.mjs'
import { sources } from './agents.mjs'
import { relay } from './relay.mjs'
import { extras } from './interactive.mjs'
import { decode, classify, scene, detect } from './vision.mjs'
const $ = (s) => document.querySelector(s),
  dialog = $('dialog'),
  hub = 'https://github.com/MrYakBuilds',
  repo = hub + '/fieldnotes-ai'
const mirror = location.hostname.endsWith('.github.io')
const scoutURL = mirror ? 'https://23.95.192.150/scout/' : './scout/'
const catalog = [
  {
    id: 'prompt',
    type: 1,
    url: './rsi/',
    details: [
      'Prompt Lab · 提示词自改进',
      'Prompt Lab · Self-improvement',
      '模型用自己的错题调整提示词。跟随五次尝试，检查两次回滚与随机对照。',
      'Inspect five prompt revisions, two rollbacks and a shuffled baseline on the same evidence checks.',
      'Qwen3|Prompt RSI|Holdout',
    ],
  },
  { id: 'scout', type: 1, url: scoutURL, legacy: 1 },
  { id: 'relay', type: 1, legacy: 0 },
  {
    id: 'inspection',
    type: 2,
    url: './inspection/',
    details: [
      '工业视觉 · 复核预算',
      'Industrial vision · Triage',
      '399 张照片中有 52 张可见缺陷。调整复核预算，观察漏检与人工成本的关系。',
      'Vary the review budget across 399 industrial images. See how many of 52 defect views are missed.',
      'KolektorSDD|ExtraTrees|Group CV',
    ],
  },
  { id: 'glyph', type: 2, legacy: 2 },
  { id: 'frame', type: 2, legacy: 3 },
]
const article = [
  { slug: 'approval', date: '2026.12.18', target: 'relay' },
  { slug: 'evidence', date: '2026.12.18', target: 'scout' },
  { slug: 'detection', date: '2026.12.18', target: 'frame' },
  { slug: 'fusion', date: '2026.12.18', target: 'scout' },
  { slug: 'prompt-search', date: '2026.12.19', target: 'prompt' },
]
for (let i = article.length; i < posts.length; i++)
  article.push({ slug: String(i), date: '', target: 'scout' })
const projectURL = (p) => p.url || '#project-' + p.id
const number = (n) => String(n + 1).padStart(2, '0')
const chart = (id) => {
  const scores = id === 'prompt' ? [9, 12, 13, 14, 13, 16] : [36, 43, 45]
  const x = (i) => (id === 'prompt' ? 76 + i * 73 : 120 + i * 140)
  const y = (v) => (id === 'prompt' ? 142 - (v - 9) * 14 : 142 - (v - 36) * 10)
  return (
    '<svg viewBox="0 0 520 192" aria-hidden="true"><path d="M54 152H470" stroke="currentColor" opacity=".4"/>' +
    scores
      .map(
        (v, i) =>
          '<rect x="' +
          (x(i) - 14) +
          '" y="' +
          y(v) +
          '" width="28" height="' +
          (152 - y(v)) +
          '" rx="4" fill="' +
          (id === 'prompt' && [2, 4].includes(i) ? '#ed734a' : 'currentColor') +
          '"/><text x="' +
          x(i) +
          '" y="' +
          (y(v) - 9) +
          '" font-size="12" text-anchor="middle" fill="currentColor">' +
          v +
          '</text>',
      )
      .join('') +
    '</svg>'
  )
}
let en = Number(localStorage.lang === 'en'),
  filter = 0
const t = (a, b) => (en ? b : a),
  link = (href, title) => '<a href="' + href + '" target="_blank" rel="noopener">' + title + ' ↗</a>'
const title = (n, a, b) => '<h2>' + t(a, b) + '<small>/ 0' + n + '</small></h2>'
function render() {
  document.documentElement.lang = t('zh-CN', 'en')
  document.title = 'Mr Yak — ' + t('Agent 工程与计算机视觉', 'Agent Engineering & Computer Vision')
  $('#root').innerHTML = `
 <header id="top"><a class="brand" href="#top"><img src="mr-yak.webp" alt="" width="34" height="34">Mr Yak</a>
 <nav><a href="./learn/">${t('实验课', 'Labs')}</a><a href="#work">${t('项目', 'Projects')}</a><a href="#notes">${t('博客', 'Writing')}</a><a href="#about">${t('关于本站', 'About')}</a></nav>
 <div class="utils"><button id="lang">${t('EN', '中文')}</button>${link(hub, 'GitHub')}</div></header>
 <main><div class="hero"><div>
 <div class="status"><i></i>${t('多智能体系统与工业视觉', 'AI agents & industrial vision')}</div>
 <h1><span>${t('你好，我是', 'Hello, I’m')}</span>Mr Yak<em>.</em></h1>
 <p class="intro">${t('我研究如何在有限的复核预算下减少 AI 系统的误判。在多智能体系统中，我评估何时查证、何时转交专家。在工业质检中，我衡量增加人工复核能减少多少漏检。', 'I study how to reduce errors when review capacity is limited. For AI agents, I test when to verify evidence or call a specialist. For industrial inspection, I measure how many missed defects an extra round of review can catch.')}</p>
 <div class="actions"><a class="primary" href="./returns/profiles.html">${t('查看专家调度实验', 'Explore expert routing')} <b>↗</b></a><a class="textlink" href="./learn/">${t('浏览交互实验', 'Browse labs')} →</a></div></div>
 <figure class="figure"><canvas width="540" height="404" aria-label="Interactive 3D trefoil"></canvas><figcaption class="caption"><span><b>FIG. 01</b> / TREFOIL</span><span>↔ ${t('拖动旋转', 'DRAG TO ROTATE')}</span></figcaption></figure></div>
 <section id="path"><div class="section"><h2>${t('交互实验','Interactive labs')}</h2><a class="textlink" href="./learn/">${t('全部十课','All ten labs')} →</a></div>
 ${[
 ['cnn',t('图像平移对分类准确率的影响','Image shifts and classification accuracy'),'CNN'],
 ['pair',t('图文标注错位与融合误差','Misaligned annotations and fusion errors'),t('图文对齐','Alignment')],
 ['listing',t('商品规格核验与证据有效期','Product specifications and evidence validity'),'LangChain']
 ].map(([id,label,tech],j)=>`<a class="row" href="./learn/#${id}"><small>0${j+1}</small><span>${label}</span><b class="meta">${tech}</b>↗</a>`).join('')}</section>
 <section id="returns"><div class="section"><h2>Return Ops</h2>${link(hub+'/return-ops',t('项目源码','Source'))}</div>
 <p>${t('一张实付 120 元的订单，同时收到 76 元和 68 元两笔退款申请。两位审核人分别看都觉得可以批准。系统怎样避免多退 24 元？','Two reviewers see claims for CNY 76 and 68 on the same CNY 120 order. Each claim fits the balance on its own. What keeps the system from refunding CNY 24 too much?')}</p>
 ${[
 ['ledger',t('电商对账 / 多笔申请共享订单余额','Order reconciliation / Shared balances'),'SQLite'],
 ['policy',t('条款检索 / 选择有效版本，保留冲突证据','Policy search / Conflicting sources'),'LangChain'],
 ['desk',t('售后复核 / 三个角色协作，人工审批','Case review / Specialists and human approval'),'LangGraph']
 ].map(([id,label,tech],j)=>`<a class="row" href="./returns/#${id}"><small>0${j+1}</small><span>${label}</span><b class="meta">${tech}</b>↗</a>`).join('')}</section>
 <section id="model-run"><div class="section"><h2>${t('多 Agent 复盘','Agent review')}</h2><a class="textlink" href="./returns/team.html">Qwen3 ↗</a></div>
 <p>${t('工单缺一张照片，三个角色却都建议通过。查看真实模型的判断和两次重试，再看它能否把新工单分给正确的人。','A damage photo was missing. All three specialists recommended clearing the claim. Replay two retries and test the team on new cases.')}</p>
 <a class="row" href="./returns/profiles.html"><small>2026.12</small><span>${t('动态能力画像 / 这周还该听谁的？','Expert profiles / Who gets the next forecast?')}</span><b class="meta">UCI RETAIL II</b>↗</a>
 <a class="row" href="./returns/meta.html"><small>2026.12</small><span>${t('Agent 元认知 / 这次匹配，值得再查吗？','Metacognition / Is another check worth it?')}</span><b class="meta">AMAZON ESCI</b>↗</a>
 <a class="row" href="./returns/conflict.html"><small>2026.12</small><span>${t('选择性遗忘 / 两条记忆都说三点，还要查吗？','Selective forgetting / When two cached answers agree')}</span><b class="meta">IANA TZDB</b>↗</a>
 <a class="row" href="./returns/memory.html"><small>2026.12</small><span>${t('持续学习 / 纽约出租车收费规则变了，旧账怎么算？','Continual learning / New fares, old records')}</span><b class="meta">NYC TLC</b>↗</a>
 <a class="row" href="./returns/inquiry.html"><small>2026.12</small><span>${t('两个相同的投票结果，主控该查哪一单？','Same votes. Which return needs a second look?')}</span><b class="meta">Qwen3-14B</b>↗</a>
 <a class="row" href="./returns/lead.html"><small>2026.12</small><span>${t('主控为什么会分错单？看两种模型如何复盘、改写和回滚','Why misroute a return? Compare model edits and rollbacks')}</span><b class="meta">4B / 14B</b>↗</a>
 <a class="row" href="./returns/team.html"><small>2026.12</small><span>${t('工单联调、五次改版与新题检验','Desk integration, five revisions and unseen cases')}</span><b class="meta">Tesla T4</b>↗</a></section>
 <section id="work"><div class="section">${title(catalog.length, '精选项目', 'Selected work')}<div class="filters"></div></div><div class="grid"></div></section>
 <section id="notes"><div class="section">${title(posts.length, '工程笔记', 'Engineering notes')}${link(repo, 'Source')}</div>
 ${posts
   .map(
     (a, i) =>
       `<a href="#post-${article[i].slug}" class="row"><small>${article[i].date}</small><span>${a[en]}</span><b class="meta">${a[2]}</b>↗</a>`,
   )
   .reverse()
   .join('')}</section>
 <section id="about" class="about"><h2><img src="mr-yak.webp" width="84" height="84" alt="Mr Yak">${t('关于本站', 'About this site')}</h2><div><p>${t('这里记录我如何评估模型的决策。以商品匹配为例，模型给自己的判断打了高分，实际有多可靠？在 320 条测试记录中，Qwen3-4B 有 171 次自评分数达到 90% 以上，其中 52 次判断错误。你可以查看逐条结果，调整误判和查证的代价，再比较不同策略。','I use this notebook to examine model decisions. In a test of 320 product matches, Qwen3-4B gave 171 of its own decisions a score of at least 90%. It got 52 of those wrong. Inspect the individual cases and change the cost of mistakes and verification to compare policies.')}</p><a href="./returns/meta.html">${t('查看商品匹配实验','Explore product matching')} →</a> &nbsp; · &nbsp; ${link(repo + '/issues', t('项目讨论', 'Discussions'))}</div></section></main>
 <footer><span>© 2026 Mr Yak</span><a href="#top">${t('回到顶部', 'Back to top')} ↑</a></footer>`
  sculpture($('.figure canvas'))
  cards()
  $('#lang').onclick = () => {
    en = 1 - en
    localStorage.lang = t('zh', 'en')
    render()
    route()
  }
}
function cards() {
  $('.filters').innerHTML = [t('全部', 'All'), 'Agent', t('计算机视觉', 'Vision')]
    .map(
      (x, i) =>
        '<button aria-pressed="' +
        (filter === i) +
        '" class="' +
        (filter === i ? 'active' : '') +
        '">' +
        x +
        '</button>',
    )
    .join('')
  document.querySelectorAll('.filters button').forEach(
    (b, i) =>
      (b.onclick = () => {
        filter = i
        cards()
      }),
  )
  $('.grid').innerHTML = catalog
    .map((entry, n) => {
      if (filter && filter !== entry.type) return ''
      const p = entry.details || projects[entry.legacy]
      const artwork = entry.details ? chart(entry.id) : cover(entry.legacy)
      return `<a class="card" href="${projectURL(entry)}"><div class="cover v${entry.legacy ?? entry.id}"><span class="num">${number(n)} / ${entry.type === 1 ? 'AGENT' : 'CV'}</span>${artwork}</div><div class="info"><div class="title"><span class="arrow">↗</span>${p[en]}</div><p>${p[2 + en]}</p>${p[4]
        .split('|')
        .map((k) => '<span class="tag">' + k + '</span>')
        .join('')}</div></a>`
    })
    .join('')
}
const close = () => {
  dialog.close()
  history.replaceState(null, '', location.pathname + location.search)
}
$('#close').onclick = close
dialog.oncancel = (e) => {
  e.preventDefault()
  close()
}
dialog.onclick = (e) => {
  if (e.target === dialog) close()
}
let data
async function route() {
  const m = location.hash.match(/^#(project|post)-([a-z0-9-]+)$/)
  if (!m) {
    dialog.close()
    return
  }
  const post = m[1] === 'post'
  const numeric = /^\d+$/.test(m[2])
  const entry = catalog.find((x) => (numeric ? x.legacy === Number(m[2]) : x.id === m[2]))
  const i = post ? (numeric ? Number(m[2]) : article.findIndex((x) => x.slug === m[2])) : entry?.legacy
  if (!post && entry?.url) {
    location.replace(entry.url)
    return
  }
  const p = (post ? posts : projects)[i]
  if (!p) {
    dialog.close()
    return
  }
  $('#detail').innerHTML =
    '<small>' +
    (post ? p[2] + ' · ' + article[i].date : 'PROJECT / ' + number(catalog.indexOf(entry))) +
    '</small><h2>' +
    p[en] +
    '</h2>'
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  if (post) {
    $('#detail').innerHTML +=
      p[3].map(([a, b], j) => (j % 2 ? '<h3>' + t(a, b) + '</h3>' : '<p>' + t(a, b) + '</p>')).join('') +
      '<a href="#project-' +
      article[i].target +
      '">' +
      t('打开相关实验', 'Try the experiment') +
      ' →</a>'
    return
  }
  const desc = [
    t(
      '把任务或 Scout 报告交给 DeepSeek，逐条修改行动和检查点。审批通过后可以导出清单，系统不会发送邮件。',
      'Turn a task or Scout brief into an editable plan with acceptance checks. Approve to export locally. No email is sent.',
    ),
    '',
    t(
      'UCI 手写数字经分层随机拆分，训练 1,347 张，留出 450 张。每张 8 × 8 的图像用欧氏距离查找五个近邻，以票数决定类别。',
      'Stratified split of UCI digits into 1,347 training and 450 held-out samples. Five nearest neighbors vote using Euclidean distance on 8 × 8 images.',
    ),
    t(
      '在 150 张合成图上滑窗定位，过滤截断字符，再用 NMS 去重和近邻分类。默认阈值 0.35。评测要求类别相同且 IoU ≥ 0.5，只适用于这个固定尺度开发集。',
      'Sliding windows, perimeter checks, NMS and k-NN on 150 composite images. Default NMS threshold 0.35. Matching requires the correct label and IoU ≥ 0.5. Fixed-scale development set only.',
    ),
  ][i]
  $('#detail').innerHTML +=
    '<p>' +
    desc +
    '</p><div class="lab">…</div><p class="src">' +
    link(repo + '/blob/main/' + p[5], t('查看源码', 'Source code')) +
    ' &nbsp; ' +
    (i < 2
      ? link(repo + '/blob/main/public/relay.mjs', t('审批界面', 'Review UI'))
      : link(sources[4][1], 'UCI · CC BY 4.0')) +
    '</p>'
  const lab = $('.lab')
  if (i === 0) return relay(lab, t)
  try {
    data ??= await Promise.all(['digits', 'report'].map((n) => fetch(n + '.json').then((r) => r.json())))
    vision(lab, i, ...data)
    extras(lab, i, t, ...data)
  } catch {
    lab.textContent = t('加载失败，请刷新。', 'Refresh to reload data.')
  }
}
function vision(lab, i, { train, test, metrics }, report) {
  const digit = i === 2,
    percent = (x) => (x * 100).toFixed(1) + '%'
  lab.innerHTML =
    '<div class="big">' +
    (digit ? percent(metrics.accuracy) : percent(report.precision)) +
    '</div><small>' +
    (digit
      ? t('留出集准确率 · 443 / 450', 'Held-out accuracy · 443 / 450')
      : t('默认查准率 · 召回率 96.2%', 'Default precision · Recall 96.2%')) +
    '</small><canvas></canvas><div class="controls"><button>' +
    t('换一张', 'Next sample') +
    '</button>' +
    (digit
      ? '<button>' + t('查看错例', 'Show a miss') + '</button>'
      : '<label>NMS <input type="range" min="5" max="95" value="35"></label>') +
    '</div><p id="out"></p>'
  const c = lab.querySelector('canvas'),
    ctx = c.getContext('2d'),
    out = lab.querySelector('#out')
  let seed = 0,
    err = 0
  const w = digit ? 8 : 48
  c.width = w * 16
  c.height = (digit ? 8 : 16) * 16
  if (digit) c.className = 'digit'
  function draw() {
    const s = test[seed],
      sample = digit ? { pixels: decode(s) } : scene(test, seed)
    sample.pixels.forEach((v, k) => {
      ctx.fillStyle = 'rgb(' + (20 + 13 * v) + ',' + (26 + 13 * v) + ',' + (50 + 12 * v) + ')'
      ctx.fillRect((k % w) * 16, Math.floor(k / w) * 16, 16, 16)
    })
    if (digit) {
      const r = classify(sample.pixels, train)
      out.textContent =
        '#' +
        seed +
        t('　真值 ', ' · True ') +
        s[0] +
        t('　预测 ', ' · Predicted ') +
        r.label +
        t('　近邻票 ', ' · Votes ') +
        r.near.map((n) => n.label).join(' / ')
    } else {
      const val = lab.querySelector('input').value / 100,
        r = detect(sample.pixels, train, val, !lab.querySelector('#baseline')?.checked)
      lab.dispatchEvent(new CustomEvent('results', { detail: { sample, r } }))
      ctx.lineWidth = 3
      ctx.strokeStyle = ctx.fillStyle = '#75ffba'
      ctx.font = 'bold 24px monospace'
      r.boxes.forEach((b) => {
        ctx.strokeRect(b.x * 16, b.y * 16, 128, 128)
        ctx.fillText(b.label, b.x * 16 + 3, Math.max(22, b.y * 16 - 5))
      })
      out.textContent =
        'NMS ' +
        val.toFixed(2) +
        ' · ' +
        r.count +
        t(' 个候选 → ', ' candidates → ') +
        r.boxes.length +
        t(' 个检测框 · 真值 ', ' boxes · Truth ') +
        sample.truth.map((b) => b.label).join(' / ')
    }
  }
  const buttons = lab.querySelectorAll('button')
  buttons[0].onclick = () => {
    seed = (seed + 1) % (digit ? 450 : 150)
    draw()
  }
  if (digit)
    buttons[1].onclick = () => {
      seed = report.errors[err++ % report.errors.length]
      draw()
    }
  else {
    lab.querySelector('input').oninput = draw
    lab.addEventListener('redraw', draw)
  }
  draw()
}
window.onhashchange = route
render()
route()
