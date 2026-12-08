import { CHAPTERS, CHAPTER_PAYLOADS } from '../data/questionBank';
import { CIPHER_KEY } from './cipher';

/**
 * Generates a 100% self-contained, theme-safe HTML/CSS/JS snippet for
 * Blogger / WordPress Custom HTML blocks containing ALL 5 Class 10 Biology chapters
 * (500 XOR + Base64 encoded NCERT + CBSE PYQ MCQs).
 */
export function buildBloggerPostSnippet(): string {
  const chaptersCompact = CHAPTERS.map((c) => ({
    id: c.id,
    num: c.number,
    title: c.title,
    ncert: c.ncertChapter,
    desc: c.description,
    color:
      c.accentColor === 'emerald'
        ? '#047857'
        : c.accentColor === 'sky'
        ? '#0369a1'
        : c.accentColor === 'rose'
        ? '#be123c'
        : c.accentColor === 'violet'
        ? '#6d28d9'
        : '#b45309',
  }));

  return `<!-- Class 10 Biology 5-Chapter 500-MCQ Mock Test Portal (WordPress / Blogger Ready) -->
<div id="c10-bio-portal">
  <style>
    #c10-bio-portal, #c10-bio-portal * { box-sizing: border-box; }
    #c10-bio-portal {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #0f172a;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 20px;
      max-width: 980px;
      margin: 16px auto;
      line-height: 1.55;
    }
    #c10-bio-portal h2, #c10-bio-portal h3 { margin: 0 0 8px 0; color: #0f172a; line-height: 1.3; font-weight: 700; }
    #c10-bio-portal .bp-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
    #c10-bio-portal .bp-meta { color: #475569; font-size: 13px; margin: 0 0 12px 0; }
    #c10-bio-portal .bp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(255px, 1fr)); gap: 14px; margin-top: 16px; }
    #c10-bio-portal .bp-ch-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    #c10-bio-portal .bp-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    #c10-bio-portal input.bp-in, #c10-bio-portal select.bp-in {
      padding: 9px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 14px;
      background: #ffffff;
      color: #0f172a;
    }
    #c10-bio-portal .bp-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 10px 15px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      border: 1px solid transparent;
      text-decoration: none;
    }
    #c10-bio-portal .bp-btn-sec { background: #ffffff; color: #0f172a; border-color: #cbd5e1; font-weight: 600; }
    #c10-bio-portal .bp-btn-sec:hover { background: #f1f5f9; }
    #c10-bio-portal .bp-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    #c10-bio-portal .bp-opt {
      width: 100%;
      text-align: left;
      padding: 13px 14px;
      margin-bottom: 10px;
      border-radius: 10px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-size: 15px;
      cursor: pointer;
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }
    #c10-bio-portal .bp-opt:hover { border-color: #64748b; background: #f8fafc; }
    #c10-bio-portal .bp-opt.bp-sel { border-color: #0284c7; background: #f0f9ff; }
    #c10-bio-portal .bp-opt.bp-ok { border-color: #047857; background: #ecfdf5; }
    #c10-bio-portal .bp-opt.bp-bad { border-color: #dc2626; background: #fef2f2; }
    #c10-bio-portal .bp-key {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      font-weight: 700;
      min-width: 26px;
      height: 26px;
      border-radius: 6px;
      background: #f1f5f9;
      color: #334155;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    #c10-bio-portal .bp-exp {
      margin-top: 12px;
      padding: 14px 16px;
      border-radius: 10px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      font-size: 14px;
    }
    #c10-bio-portal .bp-pal {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
      gap: 6px;
      margin-top: 16px;
      padding-top: 14px;
      border-top: 1px solid #e2e8f0;
      max-height: 210px;
      overflow-y: auto;
    }
    #c10-bio-portal .bp-pbtn {
      height: 34px;
      border-radius: 6px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-size: 12px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      cursor: pointer;
    }
    #c10-bio-portal .bp-pbtn.bp-cur { border-color: #0f172a; font-weight: 700; box-shadow: inset 0 0 0 1px #0f172a; }
    #c10-bio-portal .bp-pbtn.bp-ans { background: #e0f2fe; border-color: #0284c7; color: #0369a1; }
    #c10-bio-portal .bp-pbtn.bp-ok { background: #ecfdf5; border-color: #059669; color: #065f46; }
    #c10-bio-portal .bp-pbtn.bp-bad { background: #fef2f2; border-color: #dc2626; color: #991b1b; }
    #c10-bio-portal .bp-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
    #c10-bio-portal .bp-hidden { display: none !important; }
  </style>

  <div id="bp-home">
    <div class="bp-card">
      <div class="bp-meta" style="margin-bottom:4px;">CBSE Class 10 Science &middot; NCERT Biology &middot; 5 Chapters &middot; 500 MCQs &amp; Board PYQs</div>
      <h2 style="font-size:24px;">Class 10 Biology Chapter-Wise Mock Tests</h2>
      <div class="bp-row" style="margin-top:12px;margin-bottom:0;">
        <input id="bp-name" class="bp-in" type="text" placeholder="Enter Student Name" style="flex:1;min-width:190px;" />
        <select id="bp-mode" class="bp-in">
          <option value="exam">Mock Exam Mode (Submit for Result)</option>
          <option value="practice">Practice Mode (Instant Explanation)</option>
        </select>
      </div>
    </div>
    <div id="bp-chapters" class="bp-grid"></div>
  </div>

  <div id="bp-stage" class="bp-card bp-hidden">
    <div class="bp-row">
      <div>
        <div id="bp-ch-title" style="font-size:13px;font-weight:700;color:#0f172a;"></div>
        <div id="bp-qmeta" class="bp-meta" style="margin:2px 0 0 0;"></div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <div id="bp-timer" class="bp-mono" style="font-size:14px;font-weight:700;padding:5px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;">00:00</div>
        <button id="bp-back" type="button" class="bp-btn bp-btn-sec" style="padding:6px 12px;font-size:13px;">Chapters</button>
      </div>
    </div>
    <h3 id="bp-qtext" style="font-size:18px;margin-bottom:16px;"></h3>
    <div id="bp-opts"></div>
    <div id="bp-exp" class="bp-exp bp-hidden"></div>
    <div class="bp-row" style="margin-top:18px;margin-bottom:0;">
      <div style="display:flex;gap:8px;">
        <button id="bp-prev" type="button" class="bp-btn bp-btn-sec">Previous</button>
        <button id="bp-next" type="button" class="bp-btn bp-btn-sec">Next</button>
      </div>
      <button id="bp-submit" type="button" class="bp-btn" style="background:#047857;color:#fff;">Submit Mock Test</button>
    </div>
    <div id="bp-pal" class="bp-pal"></div>
  </div>

  <div id="bp-result" class="bp-card bp-hidden">
    <div id="bp-res-ch" class="bp-meta" style="margin-bottom:4px;"></div>
    <h2 id="bp-res-name" style="font-size:22px;"></h2>
    <div id="bp-res-sub" class="bp-meta"></div>
    <div id="bp-res-score" class="bp-mono" style="font-size:28px;font-weight:700;color:#047857;margin:10px 0;"></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 18px 0;">
      <button id="bp-home-btn" type="button" class="bp-btn" style="background:#047857;color:#fff;">All 5 Chapters</button>
      <button id="bp-print" type="button" class="bp-btn bp-btn-sec">Print Scorecard</button>
    </div>
    <div id="bp-rev-list"></div>
  </div>

  <script>
  (function() {
    var root = document.getElementById('c10-bio-portal');
    if (!root) return;
    var KEY = ${CIPHER_KEY};
    var CHAPTERS = ${JSON.stringify(chaptersCompact)};
    var PAYLOADS = ${JSON.stringify(CHAPTER_PAYLOADS)};
    var LETTERS = ['A', 'B', 'C', 'D'];
    var cache = {};

    function decodeChapter(id) {
      if (cache[id]) return cache[id];
      var bin = atob(PAYLOADS[id]);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) ^ KEY;
      cache[id] = JSON.parse(new TextDecoder('utf-8').decode(bytes));
      return cache[id];
    }

    function q(id) { return root.querySelector('#' + id); }
    function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
    function fmt(s) { return String(Math.floor(s/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0'); }

    var activeCh = null, list = [], idx = 0, answers = {}, mode = 'exam', student = 'Student', sec = 0, limitSec = 0, timerId = null;

    function launchChapter(ch, pyqOnly) {
      activeCh = ch;
      var all = decodeChapter(ch.id);
      list = pyqOnly ? all.filter(function(x){ return !!x.pyqYear; }) : all.slice();
      mode = q('bp-mode').value;
      student = q('bp-name').value.trim() || 'Student';
      idx = 0; answers = {};
      limitSec = list.length * 60;
      sec = mode === 'exam' ? limitSec : 0;

      q('bp-home').classList.add('bp-hidden');
      q('bp-result').classList.add('bp-hidden');
      q('bp-stage').classList.remove('bp-hidden');
      q('bp-ch-title').textContent = ch.num + '. ' + ch.title + (pyqOnly ? ' (CBSE PYQs)' : ' (Full Mock Test)');
      q('bp-timer').textContent = fmt(sec);
      clearInterval(timerId);
      timerId = setInterval(function() {
        if (mode === 'exam') { if (sec <= 1) { sec = 0; finish(); return; } sec--; }
        else { sec++; }
        q('bp-timer').textContent = fmt(sec);
      }, 1000);
      renderStage();
    }

    function renderChapters() {
      var grid = q('bp-chapters');
      grid.innerHTML = '';
      CHAPTERS.forEach(function(ch) {
        var qs = decodeChapter(ch.id);
        var pyqs = qs.filter(function(x){ return !!x.pyqYear; }).length;
        var card = document.createElement('div');
        card.className = 'bp-ch-card';
        card.innerHTML =
          '<div>' +
            '<div class="bp-meta" style="margin-bottom:4px;">' + esc(ch.ncert) + ' &middot; ' + qs.length + ' MCQs &middot; ' + pyqs + ' CBSE PYQs</div>' +
            '<h3 style="font-size:18px;margin-bottom:6px;">' + ch.num + '. ' + esc(ch.title) + '</h3>' +
            '<div class="bp-meta">' + esc(ch.desc) + '</div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">' +
            '<button type="button" class="bp-btn bp-start-full" style="width:100%;background:' + ch.color + ';color:#fff;">Start ' + qs.length + '-MCQ Mock Test &rarr;</button>' +
            '<button type="button" class="bp-btn bp-btn-sec bp-start-pyq" style="width:100%;font-size:13px;padding:8px 12px;">CBSE PYQs Only (' + pyqs + ')</button>' +
          '</div>';
        card.querySelector('.bp-start-full').onclick = function() { launchChapter(ch, false); };
        card.querySelector('.bp-start-pyq').onclick = function() { launchChapter(ch, true); };
        grid.appendChild(card);
      });
    }

    function renderStage() {
      var item = list[idx];
      var pyqTag = item.pyqYear ? ' · ' + item.pyqYear : '';
      q('bp-qmeta').textContent = 'Q ' + (idx + 1) + '/' + list.length + ' · ' + item.topic + ' · ' + item.difficulty + ' · ' + item.ncertRef + pyqTag;
      q('bp-qtext').textContent = item.question;
      var chosen = answers[item.id];
      var revealed = (mode === 'practice' && chosen !== undefined);
      var box = q('bp-opts');
      box.innerHTML = '';
      item.options.forEach(function(opt, oi) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bp-opt';
        if (revealed) {
          if (oi === item.answer) btn.classList.add('bp-ok');
          else if (oi === chosen) btn.classList.add('bp-bad');
        } else if (chosen === oi) btn.classList.add('bp-sel');
        btn.innerHTML = '<span class="bp-key">' + LETTERS[oi] + '</span><span>' + esc(opt) + '</span>';
        btn.onclick = function() { if (revealed) return; answers[item.id] = oi; renderStage(); };
        box.appendChild(btn);
      });
      var exp = q('bp-exp');
      if (revealed) {
        var ok = chosen === item.answer;
        exp.classList.remove('bp-hidden');
        exp.innerHTML = '<strong style="color:' + (ok ? '#047857' : '#be123c') + ';">' + (ok ? 'Correct' : 'Incorrect — Answer: ' + LETTERS[item.answer]) + '</strong><div style="margin-top:4px;">' + esc(item.explanation) + '</div>';
      } else exp.classList.add('bp-hidden');

      q('bp-prev').disabled = idx === 0;
      q('bp-next').disabled = idx === list.length - 1;

      var pal = q('bp-pal');
      pal.innerHTML = '';
      list.forEach(function(it, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bp-pbtn';
        if (i === idx) b.classList.add('bp-cur');
        var c = answers[it.id];
        if (mode === 'practice' && c !== undefined) b.classList.add(c === it.answer ? 'bp-ok' : 'bp-bad');
        else if (c !== undefined) b.classList.add('bp-ans');
        b.textContent = String(i + 1);
        b.onclick = function() { idx = i; renderStage(); };
        pal.appendChild(b);
      });
    }

    function finish() {
      clearInterval(timerId);
      var ok = 0, bad = 0, skip = 0;
      list.forEach(function(it) {
        var c = answers[it.id];
        if (c === undefined) skip++;
        else if (c === it.answer) ok++;
        else bad++;
      });
      var pct = Math.round((ok / list.length) * 100);
      var spent = mode === 'exam' ? Math.max(1, limitSec - sec) : sec;
      q('bp-stage').classList.add('bp-hidden');
      q('bp-result').classList.remove('bp-hidden');
      q('bp-res-ch').textContent = activeCh.num + '. ' + activeCh.title + ' · Mock Test Result';
      q('bp-res-name').textContent = student;
      q('bp-res-sub').textContent = 'Correct: ' + ok + ' · Incorrect: ' + bad + ' · Skipped: ' + skip + ' · Time: ' + fmt(spent);
      q('bp-res-score').textContent = ok + ' / ' + list.length + ' (' + pct + '%)';

      var rev = q('bp-rev-list');
      rev.innerHTML = '';
      list.forEach(function(it, i) {
        var c = answers[it.id];
        var st = c === undefined ? 'Skipped' : (c === it.answer ? 'Correct' : 'Incorrect');
        var clr = st === 'Correct' ? '#047857' : (st === 'Skipped' ? '#475569' : '#be123c');
        var div = document.createElement('div');
        div.className = 'bp-exp';
        div.style.marginBottom = '10px';
        div.style.background = '#fff';
        div.innerHTML =
          '<div class="bp-meta" style="margin-bottom:4px;">Q' + (i + 1) + ' &middot; ' + esc(it.topic) + (it.pyqYear ? ' &middot; ' + esc(it.pyqYear) : '') + ' &middot; <strong style="color:' + clr + ';">' + st + '</strong></div>' +
          '<div style="font-weight:600;margin-bottom:4px;">' + esc(it.question) + '</div>' +
          '<div style="font-size:13px;">Your Answer: ' + (c === undefined ? 'Not answered' : LETTERS[c] + '. ' + esc(it.options[c])) + '</div>' +
          '<div style="font-size:13px;color:#047857;">Correct Answer: ' + LETTERS[it.answer] + '. ' + esc(it.options[it.answer]) + '</div>' +
          '<div style="font-size:13px;color:#475569;margin-top:4px;">' + esc(it.explanation) + '</div>';
        rev.appendChild(div);
      });
    }

    q('bp-prev').onclick = function() { if (idx > 0) { idx--; renderStage(); } };
    q('bp-next').onclick = function() { if (idx < list.length - 1) { idx++; renderStage(); } };
    q('bp-submit').onclick = finish;
    q('bp-back').onclick = function() { clearInterval(timerId); q('bp-stage').classList.add('bp-hidden'); q('bp-home').classList.remove('bp-hidden'); };
    q('bp-home-btn').onclick = function() { q('bp-result').classList.add('bp-hidden'); q('bp-home').classList.remove('bp-hidden'); };
    q('bp-print').onclick = function() { window.print(); };

    renderChapters();
  })();
  </script>
</div>
<!-- End Class 10 Biology 5-Chapter Portal -->`;
}

export function downloadBloggerSnippetFile(): void {
  const snippet = buildBloggerPostSnippet();
  const blob = new Blob([snippet], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'class10-biology-5-chapters-blogger-wordpress.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
