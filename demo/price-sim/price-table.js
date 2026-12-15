/* ============================================================
   料金表（お店の人が直すのは、このファイルだけです）
   ・金額はすべて税込（円）。数字だけを書きかえてください
   ・minutes は作業時間の目安（分）です
   ・メモ帳で開いて直し、上書き保存 → ページを読みこみ直すと反映されます
   ============================================================ */
window.PRICE_TABLE = {
  shop: {
    name: 'おそうじ屋 ぴかぴか',
    tel: '0120-000-000',
    mail: 'info@example.com',
    hours: '受付 9:00〜18:00（日曜はお休み）'
  },

  // メニュー（place が同じものは、セット割で「1か所」と数えます）
  items: [
    { id: 'ac',      place: 'エアコン', name: 'エアコン（壁かけ・ふつう）',       unit: '台', max: 5,  price: 11000, minutes: 90 },
    { id: 'ac_auto', place: 'エアコン', name: 'エアコン（壁かけ・お掃除機能つき）', unit: '台', max: 5,  price: 19800, minutes: 150 },
    { id: 'kitchen', place: 'キッチン', name: 'キッチン',  max: 1, price: 16500, minutes: 150,
      options: [{ id: 'hood', name: 'レンジフード（換気扇）', price: 5500, minutes: 60 }] },
    { id: 'bath',    place: '浴室',     name: '浴室',      max: 1, price: 15400, minutes: 120,
      options: [{ id: 'apron', name: 'エプロン内部（浴そうの側面の中）', price: 4400, minutes: 30 }] },
    { id: 'toilet',  place: 'トイレ',   name: 'トイレ',    max: 1, price: 8800,  minutes: 60 },
    { id: 'wash',    place: '洗面所',   name: '洗面所',    max: 1, price: 7700,  minutes: 45 },
    { id: 'window',  place: '窓・網戸', name: '窓・網戸', unit: '枚', max: 10, price: 2200, minutes: 15 },
    { id: 'veranda', place: 'ベランダ', name: 'ベランダ',  max: 1, price: 4400,  minutes: 30 }
  ],

  // セット割：選んだ場所の数が「places」以上なら、作業料金から「rate」引き（上から順に見ます）
  setDiscount: [
    { places: 5, rate: 0.15, label: 'セット割（5か所以上）' },
    { places: 3, rate: 0.10, label: 'セット割（3か所以上）' }
  ],

  // 平日割：平日を選ぶと、作業料金から「rate」引き（セット割と足して計算します）
  weekdayDiscount: { rate: 0.05, label: '平日割' },

  // 出張費（エリアごと）
  areas: [
    { id: 'a', name: 'みどり市内',           fee: 0 },
    { id: 'b', name: 'あおば市・さくら町', fee: 1100 },
    { id: 'c', name: 'そのほかの地域',        fee: 2200 }
  ],

  // 最低料金：割引のあとの作業料金がこれより少ないときは、この金額になります（出張費は別）
  minimumCharge: 8800
};
