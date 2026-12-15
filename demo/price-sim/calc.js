/* 料金の計算（画面とテストで同じものを使います）
   sel = { counts: { ac: 2, kitchen: 1, ... }, options: { hood: true, ... }, weekday: true, area: 'a' } */
(function (root) {
  function calc(sel, T) {
    var lines = [], places = {}, subtotal = 0, minutes = 0;
    T.items.forEach(function (it) {
      var n = Math.max(0, Math.min(it.max, Math.floor(+((sel.counts || {})[it.id]) || 0)));
      if (!n) return;
      places[it.place] = true;
      lines.push({ name: it.name, qty: n, unit: it.unit || '', price: it.price, amount: it.price * n });
      subtotal += it.price * n; minutes += it.minutes * n;
      (it.options || []).forEach(function (op) {
        if ((sel.options || {})[op.id]) {
          lines.push({ name: op.name, qty: 1, unit: '', price: op.price, amount: op.price, option: true });
          subtotal += op.price; minutes += op.minutes;
        }
      });
    });
    var nPlaces = Object.keys(places).length;
    var discounts = [], rate = 0;
    if (subtotal > 0) {
      for (var i = 0; i < T.setDiscount.length; i++) {
        var d = T.setDiscount[i];
        if (nPlaces >= d.places) { discounts.push({ label: d.label, rate: d.rate }); rate += d.rate; break; }
      }
      if (sel.weekday) { discounts.push({ label: T.weekdayDiscount.label, rate: T.weekdayDiscount.rate }); rate += T.weekdayDiscount.rate; }
    }
    var discount = Math.floor(subtotal * Math.round(rate * 1000) / 1000);
    discounts.forEach(function (d) { d.amount = Math.floor(subtotal * Math.round(d.rate * 1000) / 1000); });
    // 表示用の割引額の合計を、実際の割引額と必ず合わせる
    if (discounts.length) discounts[discounts.length - 1].amount += discount - discounts.reduce(function (s, d) { return s + d.amount; }, 0);
    var work = subtotal - discount, minimumAdded = 0;
    if (subtotal > 0 && work < T.minimumCharge) { minimumAdded = T.minimumCharge - work; work = T.minimumCharge; }
    var area = T.areas.filter(function (a) { return a.id === sel.area; })[0] || T.areas[0];
    var travel = subtotal > 0 ? area.fee : 0;
    return { lines: lines, places: nPlaces, subtotal: subtotal, discounts: discounts, discount: discount, minimumAdded: minimumAdded,
             work: work, area: area, travel: travel, total: work + travel, minutes: minutes, hours: Math.ceil(minutes / 30) / 2 };
  }
  if (typeof module !== 'undefined') module.exports = calc; else root.calcPrice = calc;
})(this);
