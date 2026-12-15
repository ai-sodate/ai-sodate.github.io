/* 画面の動き（料金を変えるときは price-table.js を直します） */
(function () {
  var T = window.PRICE_TABLE, calc = window.calcPrice;
  var $ = function (id) { return document.getElementById(id); };
  var yen = function (n) { return n.toLocaleString('ja-JP') + '円'; };
  var state = { counts: {}, options: {}, weekday: false, area: T.areas[0].id };

  // お店の情報
  ['shop-name', 'foot-name'].forEach(function (id) { $(id).textContent = T.shop.name; });
  $('foot-tel').textContent = 'TEL ' + T.shop.tel; $('foot-hours').textContent = T.shop.hours;

  // メニューの部品を作る
  var box = $('items');
  T.items.forEach(function (it) {
    var card = document.createElement('div'); card.className = 'item'; card.id = 'card-' + it.id;
    var head = '<div class="item-main"><div class="item-name">' + it.name + '</div><div class="item-price">' + yen(it.price) + (it.unit ? '<small>／1' + it.unit + '</small>' : '') + '</div></div>';
    var ctrl;
    if (it.max > 1) {
      ctrl = '<div class="stepper" role="group" aria-label="' + it.name + 'の数">' +
        '<button type="button" class="minus" aria-label="へらす">−</button>' +
        '<output id="n-' + it.id + '" aria-live="polite">0</output><span class="u">' + it.unit + '</span>' +
        '<button type="button" class="plus" aria-label="ふやす">＋</button></div>';
    } else {
      ctrl = '<label class="check"><input type="checkbox" id="c-' + it.id + '"><span>選ぶ</span></label>';
    }
    var ops = (it.options || []).map(function (op) {
      return '<label class="opt"><input type="checkbox" id="o-' + op.id + '" disabled><span>＋ ' + op.name + '<b>' + yen(op.price) + '</b></span></label>';
    }).join('');
    card.innerHTML = '<div class="item-row">' + head + ctrl + '</div>' + (ops ? '<div class="opts">' + ops + '</div>' : '');
    box.appendChild(card);
    if (it.max > 1) {
      card.querySelector('.minus').addEventListener('click', function () { setCount(it, (state.counts[it.id] || 0) - 1); });
      card.querySelector('.plus').addEventListener('click', function () { setCount(it, (state.counts[it.id] || 0) + 1); });
    } else {
      $('c-' + it.id).addEventListener('change', function (e) { setCount(it, e.target.checked ? 1 : 0); });
    }
    (it.options || []).forEach(function (op) {
      $('o-' + op.id).addEventListener('change', function (e) { state.options[op.id] = e.target.checked; render(); });
    });
  });
  function setCount(it, n) {
    n = Math.max(0, Math.min(it.max, n)); state.counts[it.id] = n;
    if (it.max > 1) $('n-' + it.id).textContent = n; else $('c-' + it.id).checked = n > 0;
    (it.options || []).forEach(function (op) {
      var el = $('o-' + op.id); el.disabled = !n; if (!n) { el.checked = false; state.options[op.id] = false; }
    });
    $('card-' + it.id).classList.toggle('on', n > 0);
    render();
  }

  // 曜日と地域
  document.querySelectorAll('input[name="day"]').forEach(function (r) {
    r.addEventListener('change', function () { state.weekday = r.value === 'weekday' && r.checked; render(); });
  });
  $('area').innerHTML = T.areas.map(function (a) { return '<option value="' + a.id + '">' + a.name + '（出張費 ' + (a.fee ? yen(a.fee) : '無料') + '）</option>'; }).join('');
  $('area').addEventListener('change', function (e) { state.area = e.target.value; render(); });

  function hoursText(h) { return h < 1 ? '約30分' : '約' + (h % 1 ? h.toFixed(1) : h) + '時間'; }
  function text(r) {
    var L = ['【料金の目安】' + T.shop.name];
    r.lines.forEach(function (l) { L.push('・' + l.name + (l.unit ? ' ×' + l.qty + l.unit : '') + '　' + yen(l.amount)); });
    r.discounts.forEach(function (d) { L.push('・' + d.label + '　−' + yen(d.amount)); });
    if (r.minimumAdded) L.push('・最低料金に合わせる調整　＋' + yen(r.minimumAdded));
    L.push('・出張費（' + r.area.name + '）　' + (r.travel ? yen(r.travel) : '無料'));
    L.push('合計（税込）　' + yen(r.total));
    L.push('ご希望の曜日：' + (state.weekday ? '平日' : '土日・祝日') + '／作業時間の目安：' + hoursText(r.hours) + '（1人分の合計）');
    return L.join('\n');
  }
  var last = null;
  function render() {
    var r = last = calc(state, T), out;
    if (!r.lines.length) {
      out = '<p class="empty">おそうじする場所を選ぶと、ここに料金が出ます。</p>';
    } else {
      out = '<table class="lines"><tbody>' + r.lines.map(function (l) {
        return '<tr' + (l.option ? ' class="op"' : '') + '><th>' + l.name + (l.unit ? ' <span>×' + l.qty + l.unit + '</span>' : '') + '</th><td>' + yen(l.amount) + '</td></tr>';
      }).join('') + '<tr class="sub"><th>作業料金</th><td>' + yen(r.subtotal) + '</td></tr>' +
        r.discounts.map(function (d) { return '<tr class="disc"><th>' + d.label + '</th><td>−' + yen(d.amount) + '</td></tr>'; }).join('') +
        (r.minimumAdded ? '<tr class="adj"><th>最低料金（' + yen(T.minimumCharge) + '）に合わせる調整</th><td>＋' + yen(r.minimumAdded) + '</td></tr>' : '') +
        '<tr><th>出張費<span>（' + r.area.name + '）</span></th><td>' + (r.travel ? yen(r.travel) : '無料') + '</td></tr></tbody></table>' +
        '<div class="total"><span>合計（税込）</span><strong>' + yen(r.total) + '</strong></div>' +
        '<p class="time">作業時間の目安：' + hoursText(r.hours) + '（スタッフ1人分の合計）</p>';
      var nextSet = T.setDiscount.slice().reverse().filter(function (d) { return d.places > r.places; })[0];
      if (nextSet) out += '<p class="tip">あと' + (nextSet.places - r.places) + 'か所で' + nextSet.label.replace(/（.*）/, '') + Math.round(nextSet.rate * 100) + '%引きになります</p>';
    }
    $('result').innerHTML = out;
    $('bar-total').textContent = yen(r.total);
    var has = r.lines.length > 0;
    ['copy', 'print'].forEach(function (id) { $(id).disabled = !has; });
    $('mail').href = has ? 'mailto:' + T.shop.mail + '?subject=' + encodeURIComponent('おそうじの見積もりの相談') + '&body=' + encodeURIComponent(text(r) + '\n\nお名前：\nご住所：\nご希望の日にち：\n') : '#';
    $('mail').classList.toggle('off', !has);
    $('copied').textContent = '';
  }
  $('copy').addEventListener('click', function () {
    var t = text(last);
    var done = function () { $('copied').textContent = 'コピーしました。メールやLINEに貼りつけて送れます。'; };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
    function fallback() { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) {} a.remove(); }
  });
  $('mail').addEventListener('click', function (e) { if (this.classList.contains('off')) e.preventDefault(); });
  $('print').addEventListener('click', function () { window.print(); });
  $('reset').addEventListener('click', function () {
    T.items.forEach(function (it) { setCount(it, 0); });
    document.querySelector('input[name="day"][value="holiday"]').checked = true; state.weekday = false;
    $('area').value = T.areas[0].id; state.area = T.areas[0].id; render();
  });
  // スマホ：内訳が見えているときは、下の帯をかくす
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { $('bar').classList.toggle('hide', es[0].isIntersecting); }).observe($('result'));
  render();
  window.__sim = { state: state, setCount: function (id, n) { setCount(T.items.filter(function (i) { return i.id === id; })[0], n); } };
})();
