document.addEventListener("DOMContentLoaded", () => {
 // タブ切り替え
  const tabBtns = document.querySelectorAll(".tab-btn");
  const views = document.querySelectorAll(".view-section");

 function resetToPackStandby() {
    clearRareSpinLock();
    dismissedStackIndices.clear();
    isOpening = false;
    currentPack = [];
    flippedCount = 0;
    currentStackIndex = 0;
    isStackAnimating = false;

    if (packStackStage) packStackStage.classList.add("is-hidden");
    if (stackDeck) stackDeck.innerHTML = "";

    cardGrid.classList.add("is-hidden");
    if (packShareWrap) packShareWrap.classList.add("is-hidden");
    cardGrid.innerHTML = "";

    packVisualBtn.classList.remove("is-opening", "flash-sdr", "flash-sr", "flash-io", "flash-alt-art");
    packVisualBtn.style.setProperty("--tilt-x", "0deg");
    packVisualBtn.style.setProperty("--tilt-y", "0deg");
    packStandby.classList.remove("is-hidden");

    openProgress.textContent = "0 / 9 枚開封済み";
    openAllBtn.disabled = true;
    if (shareTweetBtn) shareTweetBtn.disabled = true;
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      views.forEach((v) => v.classList.toggle("is-active", v.id === targetId));

      // ① 「パック開封」タブを押したときは未剥きのパック画面に戻す
      if (targetId === "packView") {
        resetToPackStandby();
      }
    });
  });

  // パック開封要素
const packStandby = document.getElementById("packStandby");
  const packStackStage = document.getElementById("packStackStage");
  const stackDeck = document.getElementById("stackDeck");
  const packVisualBtn = document.getElementById("packVisualBtn");
  const drawPackBtn = document.getElementById("drawPackBtn");
  const openAllBtn = document.getElementById("openAllBtn");
  const shareTweetBtn = document.getElementById("shareTweetBtn");
  const packShareWrap = document.getElementById("packShareWrap");
  const cardGrid = document.getElementById("cardGrid");
  const openProgress = document.getElementById("openProgress");

  let currentPack = [];
  let flippedCount = 0;
  let currentStackIndex = 0;
  let isStackAnimating = false;
  let isOpening = false;
  let isRevealLocked = false;
  let rareSpinTimer = null;

  function clearRareSpinLock() {
    if (rareSpinTimer) {
      clearTimeout(rareSpinTimer);
      rareSpinTimer = null;
    }
    isRevealLocked = false;
   stackDeck?.querySelectorAll(".stack-card.is-rare-spin").forEach((el) => {
      el.classList.remove("is-rare-spin");
    });
  }
  const dismissedStackIndices = new Set();
  let pendingPack = null;

  // 色に応じた仮カード画像（SVG Data URI）を生成（PNG未配置時のフォールバック用）
const COLOR_MAP = {
    "R": "#e03131",
    "O": "#f76707",
    "Y": "#f59f00",
    "G": "#2f9e44",
    "B": "#1971c2",
    "I": "#364fc7",
    "V": "#7048e8",
    "無": "#495057"
  };

  function createFallbackImage(card) {
    const mainColor = (card.colors && card.colors[0]) || "無";
    const colorLabel = (card.colors && card.colors.length) ? card.colors.join("・") : "無";
    const classLabel = card.class ? ` / ${card.class}` : "";
    const bg = COLOR_MAP[mainColor] || "#343a40";

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="315" height="440" viewBox="0 0 315 440">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${bg}"/>
            <stop offset="100%" stop-color="#141824"/>
          </linearGradient>
        </defs>
        <rect width="315" height="440" fill="url(#g)"/>
        <rect x="14" y="14" width="287" height="412" rx="14" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
        <text x="28" y="48" fill="#fff" font-family="sans-serif" font-size="18" font-weight="bold">${card.rarity}</text>
        <text x="287" y="48" text-anchor="end" fill="rgba(255,255,255,0.8)" font-family="sans-serif" font-size="14">${card.id}</text>
        <text x="157" y="215" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="22" font-weight="bold">${card.name}</text>
        <text x="157" y="248" text-anchor="middle" fill="rgba(255,255,255,0.75)" font-family="sans-serif" font-size="14">${card.type}${classLabel} / ${colorLabel}</text>
      </svg>
    `.trim();
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

 const ALT_ART_RARITIES = new Set(["CH★★", "SR★★", "IO", "IO★"]);

function isAltArtRarity(rarity = "") {
  return ALT_ART_RARITIES.has(rarity);
}

function hasAltArtCard(cards = []) {
  return cards.some((card) => isAltArtRarity(card.rarity || ""));
}

const TIER_RANK = {
    none: 0,
    sdr: 1,
    sr: 2,
    io: 3,
  };

  function getRarityTierInfo(rarity = "") {
    const isParallel = rarity.includes("★");
    let tier = "none";

    if (rarity.startsWith("IO")) {
      tier = "io";
    } else if (rarity.startsWith("SR")) {
      tier = "sr";
    } else if (rarity.startsWith("SDR")) {
      tier = "sdr";
    }

    return { tier, isParallel };
  }

  function getPackHighlightTier(cards = []) {
    let highestTier = "none";
    for (const card of cards) {
      const { tier } = getRarityTierInfo(card.rarity || "");
      if (TIER_RANK[tier] > TIER_RANK[highestTier]) {
        highestTier = tier;
      }
    }
    return highestTier;
  }

  function getCardFaceClasses(card) {
    const classes = ["card-face", `rarity-${card.rarity}`];
    const { tier, isParallel } = getRarityTierInfo(card.rarity || "");

    if (tier !== "none") {
      classes.push(`tier-${tier}`);
    }
    if (isParallel) {
      classes.push("is-parallel");
    }
    if (isAltArtRarity(card.rarity || "")) {
      classes.push("is-alt-art");
    }
    if (card.type === "チャンネル") {
      classes.push("is-horizontal");
    }
    return classes.join(" ");
  }

  function isGoldOrRainbowCard(card) {
    const rarity = card?.rarity || "";
    const { tier } = getRarityTierInfo(rarity);
    return tier === "sr" || tier === "io" || isAltArtRarity(rarity);
  }

  function triggerRareSpinLockForIndex(index, durationMs = 1650) {
    if (!stackDeck) return;
    const cardData = currentPack[index];
    const cardEl = stackDeck.querySelector(`.stack-card[data-index="${index}"]`);
    if (!cardData || !cardEl || !isGoldOrRainbowCard(cardData)) return;

    clearRareSpinLock();
    isRevealLocked = true;
    cardEl.classList.add("is-rare-spin");

    const finish = () => {
      clearRareSpinLock();
    };

    const glint = cardEl.querySelector(".rare-glint");
    glint?.addEventListener(
      "animationend",
      (e) => {
        if (e.animationName === "rareShockwaveRing") finish();
      },
      { once: true }
    );

    rareSpinTimer = setTimeout(finish, 1600);
  }

  function updateProgress() {
    openProgress.textContent = `${flippedCount} / 9 枚開封済み`;
    openAllBtn.disabled = currentPack.length === 0 || flippedCount >= 9;
    if (shareTweetBtn) {
      shareTweetBtn.disabled = !(currentPack.length === 9 && flippedCount >= 9);
    }
  }


  function clearFlashClasses() {
    packVisualBtn.classList.remove("flash-sdr", "flash-sr", "flash-io", "flash-alt-art");
  }

 function showResultGrid() {
    if (packStackStage) packStackStage.classList.add("is-hidden");
    cardGrid.classList.remove("is-hidden");
    if (packShareWrap) packShareWrap.classList.remove("is-hidden");
    updateProgress();
  }

 function updateStackVisuals(dragProgress = 0) {
    if (!stackDeck) return;
    const cards = stackDeck.querySelectorAll(".stack-card");
    const clampedProgress = Math.min(1, Math.max(0, dragProgress));

    cards.forEach((el) => {
      if (el.classList.contains("is-dismissed-left") || el.classList.contains("is-dismissed-right")) {
        return;
      }
      const idx = Number(el.dataset.index);
      const offset = idx - currentStackIndex;
      if (offset < 0) return;

      el.classList.toggle("is-under", offset > 0);

      if (offset === 0) {
        el.style.zIndex = 30;
        el.style.opacity = "1";
        if (!el.classList.contains("is-dragging")) {
          el.style.transform = "translate3d(0, 0, 0) rotate(0deg) scale(1)";
        }
      } else {
        // ドラッグ中は次のカードが少しずつ手前・中央へ繰り上がってくる
        const effectiveDepth = Math.max(0, Math.min(offset, 3) - clampedProgress);
        const yOffset = effectiveDepth * 8;
        const scale = 1 - effectiveDepth * 0.035;
        el.style.zIndex = 30 - offset;
        el.style.filter = "none";
        el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = offset <= 3 ? "1" : "0";
      }
    });
  }

 function triggerSrRevealPulse(cardEl) {
    const face = cardEl?.querySelector(".card-face.tier-sr:not(.is-alt-art)");
    if (!face) return;
    face.classList.remove("is-reveal-pulse");
    void face.offsetWidth; // アニメーション再発火用
    face.classList.add("is-reveal-pulse");
  }

  function advanceStackCard(direction = -1) {
    if (isStackAnimating || !stackDeck) return;
    if (dismissedStackIndices.has(currentStackIndex)) return;

    const activeCard = stackDeck.querySelector(`.stack-card[data-index="${currentStackIndex}"]`);
    if (!activeCard) return;

    dismissedStackIndices.add(currentStackIndex);
    isStackAnimating = true;
    activeCard.classList.remove("is-dragging");
    activeCard.classList.add("is-revealed");
    activeCard.classList.add(direction >= 0 ? "is-dismissed-right" : "is-dismissed-left");
    triggerSrRevealPulse(activeCard);

    flippedCount = Math.min(9, currentStackIndex + 1);
    currentStackIndex += 1;
    updateProgress();
    updateStackVisuals(1);

    setTimeout(() => {
      activeCard.remove();
      isStackAnimating = false;

      if (currentStackIndex >= currentPack.length) {
        dismissedStackIndices.clear();
        clearRareSpinLock();
        showResultGrid();
      } else {
        updateStackVisuals(0);
        triggerRareSpinLockForIndex(currentStackIndex);
      }
    }, 320);
  }

  function buildResultGridCards(packCards) {
    cardGrid.innerHTML = "";
    packCards.forEach((card, index) => {
      const slot = document.createElement("div");
      slot.className = isAltArtRarity(card.rarity || "")
        ? "pack-slot is-alt-art is-flipped"
        : "pack-slot is-flipped";
      slot.dataset.index = index;

      const fallbackSrc = createFallbackImage(card);

      slot.innerHTML = `
        <div class="card-slot-inner" role="button" tabindex="0" aria-label="${index + 1}枚目のカードを見る">
          <div class="${getCardFaceClasses(card)}">
            <img src="${card.image}" alt="${card.name}" loading="lazy" />
            <div class="card-meta-bar">
              <span class="card-name">${card.name}</span>
              <span class="rarity-pill">${card.rarity}</span>
            </div>
          </div>
        </div>
      `;

      const img = slot.querySelector("img");
      img.onerror = () => {
        img.onerror = null;
        img.src = fallbackSrc;
      };

      cardGrid.appendChild(slot);
    });
  }

 
 // 実際の9枚生成・束ステージ描画処理（演出完了後に呼ばれる）
  function renderNewPackCards(preDrawnPack = null) {
    currentPack = preDrawnPack || drawOnePack(CARD_DATA);
    pendingPack = null;
    dismissedStackIndices.clear();
    flippedCount = 0;
    currentStackIndex = 0;
    isStackAnimating = false;

    packStandby.classList.add("is-hidden");
    packVisualBtn.classList.remove("is-opening");
    clearFlashClasses();

    cardGrid.classList.add("is-hidden");
    if (packShareWrap) packShareWrap.classList.add("is-hidden");
    buildResultGridCards(currentPack);

    if (packStackStage && stackDeck) {
      stackDeck.innerHTML = "";
      currentPack.forEach((card, index) => {
        const cardEl = document.createElement("div");
        cardEl.className = isAltArtRarity(card.rarity || "")
          ? "stack-card is-alt-art"
          : "stack-card";
        cardEl.dataset.index = index;

        const fallbackSrc = createFallbackImage(card);
        const isRare = isGoldOrRainbowCard(card);
        cardEl.innerHTML = `
          <div class="rare-flip-shell ${isRare ? "is-rare-shell" : ""}">
            <div class="${getCardFaceClasses(card)}">
              <span class="rare-glint" aria-hidden="true"></span>
              <img src="${card.image}" alt="${card.name}" loading="eager" />
              <div class="card-meta-bar">
                <span class="card-name">${card.name}</span>
                <span class="rarity-pill">${card.rarity}</span>
              </div>
            </div>
            ${
              isRare
                ? `
              <div class="rare-card-back" aria-hidden="true">
                <div class="rare-card-back-inner">
                  <span class="rare-back-mark">7 COLORS</span>
                  <span class="rare-back-sub">HIGH RARITY</span>
                </div>
              </div>
            `
                : ""
            }
          </div>
        `;

        const img = cardEl.querySelector("img");
        img.onerror = () => {
          img.onerror = null;
          img.src = fallbackSrc;
        };

        stackDeck.appendChild(cardEl);
      });

     updateStackVisuals();
      packStackStage.classList.remove("is-hidden");
      triggerRareSpinLockForIndex(0);
    } else {
      showResultGrid();
    }
   
    updateProgress();
    isOpening = false;
  }

  // パック封切り演出を挟んで開封する関数
  function startNewPack() {
    if (isOpening) return;
    isOpening = true;

    pendingPack = drawOnePack(CARD_DATA);
    const highlightTier = getPackHighlightTier(pendingPack);
    const hasAltArt = hasAltArtCard(pendingPack);

    cardGrid.classList.add("is-hidden");
   if (packShareWrap) packShareWrap.classList.add("is-hidden");
    packStandby.classList.remove("is-hidden");
    openAllBtn.disabled = true;
    if (shareTweetBtn) shareTweetBtn.disabled = true;
    openProgress.textContent = "開封中...";

// 封切り閃光の色をパック内の最高レア（IO > SR > SDR）＋絵柄違い有無に連動
    packVisualBtn.classList.remove("is-opening");
    clearFlashClasses();
    if (highlightTier !== "none") {
      packVisualBtn.classList.add(`flash-${highlightTier}`);
    }
    if (hasAltArt) {
      packVisualBtn.classList.add("flash-alt-art");
    }
    void packVisualBtn.offsetWidth;
    packVisualBtn.classList.add("is-opening");

    const packToShow = pendingPack;
    setTimeout(() => {
      renderNewPackCards(packToShow);
    }, 580);
  }

  // パックのスワイプ（横なぞり）でも開封できるようにする
  let pointerStartX = null;
  let swipeTriggered = false;

  packVisualBtn.addEventListener("pointerdown", (e) => {
    pointerStartX = e.clientX;
    swipeTriggered = false;
  });
  packVisualBtn.addEventListener("pointermove", (e) => {
    if (pointerStartX === null || swipeTriggered) return;
    if (Math.abs(e.clientX - pointerStartX) > 35) {
      swipeTriggered = true;
      pointerStartX = null;
      startNewPack();
    }
  });
  packVisualBtn.addEventListener("pointerup", () => {
    pointerStartX = null;
  });
  packVisualBtn.addEventListener("pointercancel", () => {
    pointerStartX = null;
  });

  // 「新しいパックを剥く」を押したときは自動開封せず、待機パック画面に戻してタップ待ちにする
  drawPackBtn.addEventListener("click", resetToPackStandby);

  // パック本体（タップ / キー操作）で剥く
  packVisualBtn.addEventListener("click", () => {
    if (swipeTriggered) {
      swipeTriggered = false;
      return;
    }
    startNewPack();
  });

  packVisualBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      startNewPack();
    }
  });
  
  // 「すべてめくる」押下時は束演出をスキップして一気に9枚グリッド（リザルト）へ
  openAllBtn.addEventListener("click", () => {
    if (!currentPack.length) return;
    clearRareSpinLock();
    isStackAnimating = false;
    currentStackIndex = currentPack.length;
    flippedCount = currentPack.length;
    if (stackDeck) stackDeck.innerHTML = "";
    showResultGrid();
  });

// 束の指追従ドラッグ＆タップで1枚ずつ送る
  let stackStartX = null;
  let stackStartY = null;
  let stackDeltaX = 0;
  let isDraggingStackCard = false;

  if (stackDeck) {
   stackDeck.addEventListener("pointerdown", (e) => {
      if (isStackAnimating || isRevealLocked) return;
      const activeCard = stackDeck.querySelector(`.stack-card[data-index="${currentStackIndex}"]`);
      if (!activeCard) return;

      stackStartX = e.clientX;
      stackStartY = e.clientY;
      stackDeltaX = 0;
      isDraggingStackCard = false;
      activeCard.classList.add("is-dragging");
      stackDeck.setPointerCapture?.(e.pointerId);
    });

    stackDeck.addEventListener("pointermove", (e) => {
      if (stackStartX === null || isStackAnimating || isRevealLocked) return;
      const activeCard = stackDeck.querySelector(`.stack-card[data-index="${currentStackIndex}"]`);
      if (!activeCard) return;

      const dx = e.clientX - stackStartX;
      const dy = (e.clientY - stackStartY) * 0.25;
      stackDeltaX = dx;

      if (Math.abs(dx) > 6) {
        isDraggingStackCard = true;
      }

      const rotateDeg = Math.max(-16, Math.min(16, dx * 0.08));
      activeCard.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rotateDeg.toFixed(1)}deg)`;

      const progress = Math.min(1, Math.abs(dx) / 90);
      updateStackVisuals(progress);
    });

    const finishStackPointer = (e) => {
      if (stackStartX === null) return;
      const activeCard = stackDeck.querySelector(`.stack-card[data-index="${currentStackIndex}"]`);
      if (stackDeck.hasPointerCapture?.(e.pointerId)) {
        stackDeck.releasePointerCapture(e.pointerId);
      }

      const dx = stackDeltaX;
      const wasDragging = isDraggingStackCard;

      stackStartX = null;
      stackStartY = null;
      stackDeltaX = 0;
      isDraggingStackCard = false;

      if (!activeCard || isStackAnimating || isRevealLocked) return;
      activeCard.classList.remove("is-dragging");

      // 75px以上動かしたらその方向へ送り出す
      if (Math.abs(dx) >= 75) {
        advanceStackCard(dx >= 0 ? 1 : -1);
        return;
      }

      // ほとんど動かしていないタップの場合は左へ送る（少し溜めを作って見やすくする）
      if (!wasDragging || Math.abs(dx) < 12) {
        advanceStackCard(-1);
        return;
      }

      // 少し動かしたけどしきい値に届かなかった場合は元の位置へ戻す
      activeCard.style.transform = "translate3d(0, 0, 0) rotate(0deg) scale(1)";
      updateStackVisuals(0);
    };

    stackDeck.addEventListener("pointerup", finishStackPointer);
    stackDeck.addEventListener("pointercancel", finishStackPointer);
  }

 // 3D風パックのポインター傾き演出（PCのマウス操作のみ）
  packVisualBtn.addEventListener("pointermove", (e) => {
    if (isOpening || e.pointerType !== "mouse") return;
    const rect = packVisualBtn.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    packVisualBtn.style.setProperty("--tilt-y", `${(nx * 10).toFixed(1)}deg`);
    packVisualBtn.style.setProperty("--tilt-x", `${(-ny * 10).toFixed(1)}deg`);
  });

  packVisualBtn.addEventListener("pointerleave", () => {
    packVisualBtn.style.setProperty("--tilt-x", "0deg");
    packVisualBtn.style.setProperty("--tilt-y", "0deg");
  });

  // レア度ランク（N / C < R < CH < SDR < SR < IO、★付きはベースと同ランク扱い）
  function getRarityRank(rarity = "") {
    const base = rarity.replace(/★+$/, "");
    const rankMap = {
      "N": 1,
      "C": 1,
      "R": 2,
      "CH": 3,
      "SDR": 4,
      "SR": 5,
      "IO": 6,
    };
    return rankMap[base] || 0;
  }

  function buildTweetText(cards = []) {
    if (!cards.length) return "";

    let maxRank = -1;
    for (const card of cards) {
      const r = getRarityRank(card.rarity || "");
      if (r > maxRank) maxRank = r;
    }

    const topCards = cards.filter((card) => getRarityRank(card.rarity || "") === maxRank);
    const topSummary = `${topCards.map((card) => `[${card.rarity}] ${card.name}`).join(" / ")} …`;
    const pageUrl = window.location.href;

    return [
      "NIJISANJI 7 Colors パック開封結果",
      topSummary,
      "▼もう一度シミュレーション",
      pageUrl,
    ].join("\n");
  }

  if (shareTweetBtn) {
    shareTweetBtn.addEventListener("click", () => {
      if (currentPack.length !== 9 || flippedCount < 9) return;
      const text = buildTweetText(currentPack);
      const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
      window.open(intentUrl, "_blank", "noopener,noreferrer");
    });
  }

// ==================== カード一覧＆フィルター ====================
  const filterKeyword = document.getElementById("filterKeyword");
  const filterSet = document.getElementById("filterSet");
  const filterClass = document.getElementById("filterClass");
  const filterColor = document.getElementById("filterColor");
  const filterRarity = document.getElementById("filterRarity");
  const filterType = document.getElementById("filterType");
  const resetFilterBtn = document.getElementById("resetFilterBtn");
  const listCount = document.getElementById("listCount");
  const catalogGrid = document.getElementById("catalogGrid");
  const loadMoreCatalogBtn = document.getElementById("loadMoreCatalogBtn");

  const CATALOG_PAGE_SIZE = 36; // 1回に表示・追加する件数
  let visibleCatalogCount = CATALOG_PAGE_SIZE;
  let currentFilteredCards = [];

  function appendCatalogCards(cardsToAdd) {
    const fragment = document.createDocumentFragment();

    cardsToAdd.forEach((card) => {
      const item = document.createElement("article");
      item.className = "catalog-card";

      const fallbackSrc = createFallbackImage(card);
      const colorText = (card.colors || []).join("/") || "無";
      const classText = card.class ? `${card.class} / ` : "";

      item.innerHTML = `
        <div class="${getCardFaceClasses(card)}">
          <img src="${card.image}" alt="${card.name}" loading="lazy" />
          <div class="card-meta-bar">
            <span class="card-name">${card.name}</span>
            <span class="rarity-pill">${card.rarity}</span>
          </div>
        </div>
        <div class="catalog-sub">
          <span>${card.id}</span>
          <span>${classText}${colorText} / ${card.type}</span>
        </div>
      `;

      const img = item.querySelector("img");
      img.onerror = () => {
        img.onerror = null;
        img.src = fallbackSrc;
      };

      item.style.cursor = "pointer";
      item.addEventListener("click", () => openCardModal(card));
      fragment.appendChild(item);
    });

    catalogGrid.appendChild(fragment);
  }

  function updateCatalogControls() {
    const totalFiltered = currentFilteredCards.length;
    const shownCount = Math.min(visibleCatalogCount, totalFiltered);

    listCount.textContent = `表示中：${shownCount} / ${totalFiltered} 件（全 ${CARD_DATA.length} 件）`;

    if (loadMoreCatalogBtn) {
      if (shownCount < totalFiltered) {
        loadMoreCatalogBtn.classList.remove("is-hidden");
        const remaining = totalFiltered - shownCount;
        loadMoreCatalogBtn.textContent = `もっと見る（残り ${remaining} 件）`;
      } else {
        loadMoreCatalogBtn.classList.add("is-hidden");
      }
    }
  }

  function renderCatalog({ resetCount = true } = {}) {
    const kw = filterKeyword.value.trim().toLowerCase();
    const setVal = filterSet.value;
    const colorVal = filterColor.value;
    const rarityVal = filterRarity.value;
    const typeVal = filterType.value;

    currentFilteredCards = CARD_DATA.filter((card) => {
      if (setVal && card.set !== setVal) return false;
      if (filterClass && filterClass.value && card.class !== filterClass.value) return false;
      if (colorVal && !(card.colors || []).includes(colorVal)) return false;
      if (rarityVal && card.rarity !== rarityVal) return false;
      if (typeVal && card.type !== typeVal) return false;
      if (kw) {
        const target = `${card.name} ${card.id} ${card.number}`.toLowerCase();
        if (!target.includes(kw)) return false;
      }
      return true;
    });

    if (resetCount) {
      visibleCatalogCount = CATALOG_PAGE_SIZE;
    }

    catalogGrid.innerHTML = "";
    appendCatalogCards(currentFilteredCards.slice(0, visibleCatalogCount));
    updateCatalogControls();
  }

  if (loadMoreCatalogBtn) {
    loadMoreCatalogBtn.addEventListener("click", () => {
      visibleCatalogCount += CATALOG_PAGE_SIZE;
      const nextSlice = currentFilteredCards.slice(
        catalogGrid.children.length,
        visibleCatalogCount
      );
      appendCatalogCards(nextSlice);
      updateCatalogControls();
    });
  }

  [filterKeyword, filterSet, filterClass, filterColor, filterRarity, filterType].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => renderCatalog({ resetCount: true }));
    el.addEventListener("change", () => renderCatalog({ resetCount: true }));
  });

  resetFilterBtn.addEventListener("click", () => {
    filterKeyword.value = "";
    filterSet.value = "";
    if (filterClass) filterClass.value = "";
    filterColor.value = "";
    filterRarity.value = "";
    filterType.value = "";
    renderCatalog({ resetCount: true });
  });

  // 初期描画
  renderCatalog({ resetCount: true });

  // ==================== カード詳細拡大モーダル ====================
  const cardModal = document.getElementById("cardModal");
  const cardModalBackdrop = document.getElementById("cardModalBackdrop");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalCardPreview = document.getElementById("modalCardPreview");
  const modalCardId = document.getElementById("modalCardId");
  const modalCardName = document.getElementById("modalCardName");
  const modalCardMeta = document.getElementById("modalCardMeta");

  function openCardModal(card) {
    if (!card || !cardModal) return;
    const fallbackSrc = createFallbackImage(card);

    modalCardPreview.innerHTML = `
      <div class="${getCardFaceClasses(card)}">
        <img src="${card.image}" alt="${card.name}" />
        <div class="card-meta-bar">
          <span class="card-name">${card.name}</span>
          <span class="rarity-pill">${card.rarity}</span>
        </div>
      </div>
    `;

    const img = modalCardPreview.querySelector("img");
    img.onerror = () => {
      img.onerror = null;
      img.src = fallbackSrc;
    };

    const colorText = (card.colors || []).join("・") || "無";
    const classText = card.class || "なし";

    modalCardId.textContent = `${card.set} / ${card.id}`;
    modalCardName.textContent = card.name;
    modalCardMeta.textContent = `レアリティ: ${card.rarity} ／ クラス: ${classText} ／ 色: ${colorText} ／ 種類: ${card.type}`;

    cardModal.classList.remove("is-hidden");
  }

  function closeCardModal() {
    if (!cardModal) return;
    cardModal.classList.add("is-hidden");
  }

  if (cardModalBackdrop) cardModalBackdrop.addEventListener("click", closeCardModal);
  if (closeModalBtn) closeModalBtn.addEventListener("click", closeCardModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cardModal && !cardModal.classList.contains("is-hidden")) {
      closeCardModal();
    }
  });

  // 開封済みカードをクリックしたら拡大表示（1回目のクリックはめくる処理）
  cardGrid.addEventListener("click", (e) => {
    const slot = e.target.closest(".pack-slot");
    if (!slot || !slot.classList.contains("is-flipped")) return;
    const idx = Number(slot.dataset.index);
    if (!Number.isNaN(idx) && currentPack[idx]) {
      openCardModal(currentPack[idx]);
    }
    
  });

 // 初期表示時のパック待機状態を確実に整える
  resetToPackStandby();
  
});
