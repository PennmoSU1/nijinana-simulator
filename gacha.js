// レアリティごとの基本重み（仮設定：公式の封入率判明後にここを調整）
const RARITY_WEIGHTS = {
  "N": 50,
  "R": 18,
  "CH": 5.5,
  "CH★": 1.1,
  "CH★★": 0.4,
  "SR": 9.3,
  "SR★": 2.1,
  "SR★★": 0.6,
  "SDR": 10,
  "IO": 2.6,
  "IO★": 0.4
};

function pickWeightedCard(pool) {
  if (!pool.length) return CARD_DATA[0];

  const weighted = pool.map((card) => ({
    card,
    weight: RARITY_WEIGHTS[card.rarity] ?? 5
  }));

  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  let rand = Math.random() * totalWeight;

  for (const item of weighted) {
    rand -= item.weight;
    if (rand <= 0) return item.card;
  }
  return weighted[weighted.length - 1].card;
}

/**
 * 1パック9枚を生成する
 * 将来的に「8枚目はR以上確定」「9枚目はSR/CH/IO枠」のようにスロット別制御へ拡張しやすい構造
 */
function drawOnePack(allCards, targetSet = "NJ-BP01") {
  // 指定されたセット（デフォルトは「虹の幕開け(NJ-BP01)」）のカードだけを抽出
  const filteredCards = allCards.filter((card) => card.set === targetSet);
  // 万が一対象カードが0件だった場合の保険として元の配列を使う
  const pool = filteredCards.length > 0 ? filteredCards : allCards;

  const pack = [];

  for (let slot = 0; slot < 9; slot++) {
    // 例：9枚目（slot === 8）をレア枠にしたい場合は以下のように分岐可能
    // if (slot === 8) {
    //   const rarePool = pool.filter(c => c.rarity !== "N");
    //   pack.push(pickWeightedCard(rarePool));
    //   continue;
    // }
    pack.push(pickWeightedCard(pool));
  }

  return pack;
}
