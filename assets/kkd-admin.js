/* 꿈꾸는 교리문답 site — admin/ (관리자만). One view: 꿈꾸답 출석 (list + 「출석 처음부터」).
 * Member approval stays on the homepage admin page (link below).
 * The page itself is public; every call is checked on the server (RLS + is_admin() inside the RPCs).
 * Taken from the homepage admin.js 「꿈꾸답 출석」 tab (2026-12-22), plus a stale-answer guard. */
(function () {
  'use strict';
  var A = window.FWLAuth, box = document.getElementById('admin'); if (!A || !box) return;
  var h = A.h, PROG = 'kkumkkudap';
  var HOME = (window.FWL_CONFIG && window.FWL_CONFIG.homeUrl) || 'https://www.faithwithlife.com/';
  var n = 0;   // paint counter: an answer that arrives after a repaint or a login change is dropped
  var busy = false;   // one reset at a time, page-wide: every reset button stays disabled while one is in flight
  function lockResets(on) { Array.prototype.forEach.call(document.querySelectorAll('button.kreset'), function (b) { b.disabled = on; }); }
  function stamp() { var t = ++n, g = A.gen ? A.gen() : 0; return function () { return t === n && g === (A.gen ? A.gen() : 0); }; }
  function fail(er) { if (er && er.message === 'stale') return; alert(A.msg(er)); }

  function attendance(pane) {
    var list = h('div');
    function load() {
      var ok = stamp();
      A.api('POST', '/rest/v1/rpc/admin_parent_progress', { p_program: PROG }).then(function (rows) {
        if (!ok()) return;
        list.textContent = '';
        var fin = rows.filter(function (r) { return r.finished; }).length;
        list.appendChild(h('p', { class: 'meta', text: rows.length ? '출석한 회원 ' + rows.length + '명 · 20일 완주 ' + fin + '명' : '아직 출석한 회원이 없습니다.' }));
        rows.forEach(function (r) {
          list.appendChild(h('div', { class: 'arow' },
            h('p', null, h('b', { text: r.display_name }), ' · ' + r.church + ' · ' + r.dept + (r.status !== 'approved' ? ' · ' + ({ pending: '승인 대기', suspended: '정지' }[r.status] || r.status) : '')),
            h('p', { class: 'meta', text: '출석 ' + r.checked + ' / 20 · 마지막 체크 ' + (r.last_date ? r.last_date.replace(/-/g, '.') : '없음') + ' · 완주 ' + (r.finished ? '예' : '아니오') }),
            r.checked ? h('button', { class: 'btn ghost kreset', type: 'button', text: '출석 처음부터', disabled: busy, onclick: function () {
              if (busy) return;
              if (!confirm(r.display_name + ' 님의 꿈꾸답 출석 ' + r.checked + '일을 모두 지우고 처음부터 시작하게 할까요? 되돌릴 수 없습니다.')) return;
              if (busy || !ok()) return;   // another reset started, or the list was repainted / the login changed meanwhile
              busy = true; lockResets(true);
              var err = null;
              A.api('POST', '/rest/v1/rpc/admin_reset_parent_progress', { p_id: r.id, p_program: PROG })
                .then(function (x) { if (!x || !x.ok) throw { message: (x && x.error) || 'not_allowed' }; })
                .catch(function (er) { err = er; })
                .then(function () {         // settled: unlock, then reload the list once (fresh buttons, current counts)
                  busy = false;
                  if (err && ok()) fail(err);
                  if (box.isConnected) paint();
                });
            } }) : null));
        });
      }, function (er) { if (ok()) fail(er); });
    }
    pane.appendChild(h('p', null, '꿈꾸는 교리문답 20일 「오늘 읽었어요 ✓」 기록입니다. 회원은 하루에 한 날씩 차례로 체크하고, 스스로 되돌릴 수 없습니다.'));
    pane.appendChild(list); load();
  }

  function paint() {
    n++;
    box.textContent = '';
    if (!A.configured) { box.appendChild(h('p', { class: 'wait', text: '회원 기능 설정 전입니다.' })); return; }
    var p = A.profile();
    if (!A.user()) { box.appendChild(h('button', { class: 'btn', type: 'button', text: '관리자 로그인', onclick: function () { A.openModal(); } })); return; }
    if (!p || p.role !== 'admin') { box.appendChild(h('p', { class: 'flag', text: '관리자만 쓸 수 있는 화면입니다.' })); return; }
    box.appendChild(h('p', { class: 'meta' }, '회원 승인 · 글 관리 · 명단은 홈페이지 관리 화면에서 합니다. ',
      h('a', { href: HOME + 'admin/', target: '_blank', rel: 'noopener', text: '홈페이지 관리 화면 열기' })));
    var pane = h('div', { class: 'apane' });
    pane.appendChild(h('h2', { text: '꿈꾸답 출석' }));
    box.appendChild(pane);
    attendance(pane);
  }
  A.ready.then(paint); A.onChange(paint);
})();
