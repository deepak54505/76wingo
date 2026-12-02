(function () {
  if (window.showGameResultPopup) return;

  var STYLE_ID = 'wingo-result-popup-styles';
  var OVERLAY_ID = 'wingo-result-overlay';
  var autoCloseTimer = null;
  var shownPeriods = {};

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInr(value) {
    var num = Number(value || 0);
    if (!isFinite(num)) num = 0;
    return num.toFixed(2);
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      '#' + OVERLAY_ID + ' {',
      '  position: fixed; inset: 0; z-index: 99999;',
      '  display: flex; align-items: center; justify-content: center;',
      '  padding: 20px;',
      '  background: rgba(7, 12, 30, 0.72);',
      '  backdrop-filter: blur(4px);',
      '  -webkit-backdrop-filter: blur(4px);',
      '  opacity: 0; transition: opacity 0.22s ease;',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
      '}',
      '#' + OVERLAY_ID + '.is-open { opacity: 1; }',
      '.grp-card {',
      '  position: relative; width: 100%; max-width: 330px;',
      '  border-radius: 22px; overflow: hidden;',
      '  background: #ffffff;',
      '  box-shadow: 0 24px 60px rgba(10, 18, 48, 0.45);',
      '  transform: scale(0.88) translateY(14px);',
      '  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);',
      '  text-align: center;',
      '}',
      '#' + OVERLAY_ID + '.is-open .grp-card { transform: scale(1) translateY(0); }',
      '.grp-header {',
      '  position: relative; padding: 24px 20px 20px;',
      '  color: #ffffff;',
      '}',
      '.grp-card.is-win .grp-header {',
      '  background: linear-gradient(135deg, #dc2626 0%, #ef4444 45%, #f59e0b 100%);',
      '}',
      '.grp-card.is-loss .grp-header {',
      '  background: linear-gradient(135deg, #1e293b 0%, #334155 100%);',
      '}',
      '.grp-badge-icon {',
      '  width: 64px; height: 64px; margin: 0 auto 10px;',
      '  border-radius: 50%;',
      '  display: flex; align-items: center; justify-content: center;',
      '  background: rgba(255, 255, 255, 0.2);',
      '  border: 2px solid rgba(255, 255, 255, 0.45);',
      '  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.16);',
      '}',
      '.grp-title {',
      '  margin: 0; font-size: 22px; font-weight: 800; letter-spacing: 0.3px;',
      '}',
      '.grp-subtitle {',
      '  margin: 5px 0 0; font-size: 13px; opacity: 0.92; font-weight: 500;',
      '}',
      '.grp-body { padding: 18px 20px 20px; }',
      '.grp-meta {',
      '  display: inline-block; padding: 4px 12px; border-radius: 999px;',
      '  background: #f1f5f9; color: #334155;',
      '  font-size: 12px; font-weight: 700; margin-bottom: 14px;',
      '}',
      '.grp-outcome {',
      '  display: flex; align-items: center; justify-content: center; gap: 8px;',
      '  flex-wrap: wrap; margin-bottom: 16px;',
      '}',
      '.grp-chip {',
      '  display: inline-flex; align-items: center; justify-content: center;',
      '  min-width: 30px; height: 30px; padding: 0 10px; border-radius: 999px;',
      '  font-size: 13px; font-weight: 800;',
      '  background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe;',
      '}',
      '.grp-chip.ball-red { background: #ef4444; color: #fff; border-color: #dc2626; }',
      '.grp-chip.ball-green { background: #16a34a; color: #fff; border-color: #15803d; }',
      '.grp-chip.ball-red-violet { background: linear-gradient(135deg, #ef4444 50%, #9333ea 50%); color: #fff; border-color: #9333ea; }',
      '.grp-chip.ball-green-violet { background: linear-gradient(135deg, #16a34a 50%, #9333ea 50%); color: #fff; border-color: #9333ea; }',
      '.grp-amount-box {',
      '  padding: 14px 16px; border-radius: 14px; margin-bottom: 16px;',
      '}',
      '.grp-card.is-win .grp-amount-box {',
      '  background: linear-gradient(180deg, #fffbeb 0%, #fef3c7 100%);',
      '  border: 1px solid #fcd34d;',
      '}',
      '.grp-card.is-loss .grp-amount-box {',
      '  background: #f8fafc; border: 1px solid #e2e8f0;',
      '}',
      '.grp-amount-label {',
      '  font-size: 12px; font-weight: 700; text-transform: uppercase;',
      '  letter-spacing: 0.6px; color: #64748b; margin-bottom: 4px;',
      '}',
      '.grp-amount-value {',
      '  font-size: 28px; font-weight: 900; line-height: 1.1;',
      '}',
      '.grp-card.is-win .grp-amount-value { color: #15803d; }',
      '.grp-card.is-loss .grp-amount-value { color: #dc2626; }',
      '.grp-btn {',
      '  width: 100%; border: none; border-radius: 999px; padding: 12px 18px;',
      '  font-size: 15px; font-weight: 800; color: #ffffff; cursor: pointer;',
      '  transition: opacity 0.15s ease;',
      '}',
      '.grp-card.is-win .grp-btn {',
      '  background: linear-gradient(90deg, #dc2626 0%, #1d4ed8 100%);',
      '  box-shadow: 0 8px 20px rgba(29, 78, 216, 0.28);',
      '}',
      '.grp-card.is-loss .grp-btn {',
      '  background: #334155;',
      '}',
      '.grp-btn:active { opacity: 0.85; }',
      '.grp-close-x {',
      '  position: absolute; top: 10px; right: 12px;',
      '  width: 28px; height: 28px; border-radius: 50%; border: none;',
      '  background: rgba(255, 255, 255, 0.22); color: #ffffff;',
      '  font-size: 18px; line-height: 28px; cursor: pointer;',
      '}'
    ].join('\n');

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css;
    document.head.appendChild(style);
  }

  function closePopup() {
    if (autoCloseTimer) {
      clearTimeout(autoCloseTimer);
      autoCloseTimer = null;
    }
    var el = document.getElementById(OVERLAY_ID);
    if (!el) return;
    el.classList.remove('is-open');
    setTimeout(function () {
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }, 220);
  }

  function showGameResultPopup(opts) {
    if (!opts) return;
    injectStyles();
    var existing = document.getElementById(OVERLAY_ID);
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    if (autoCloseTimer) {
      clearTimeout(autoCloseTimer);
      autoCloseTimer = null;
    }

    var isWin = Boolean(opts.isWin);
    var amount = isWin ? Number(opts.winAmount || 0) : Number(opts.lossAmount || 0);
    var iconSvg = isWin
      ? '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>'
      : '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>';

    var overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.innerHTML = [
      '<div class="grp-card ' + (isWin ? 'is-win' : 'is-loss') + '" role="dialog" aria-modal="true">',
      '  <div class="grp-header">',
      '    <button type="button" class="grp-close-x" aria-label="Close">&times;</button>',
      '    <div class="grp-badge-icon">' + iconSvg + '</div>',
      '    <h3 class="grp-title">' + (isWin ? 'Congratulations!' : 'Sorry') + '</h3>',
      '    <p class="grp-subtitle">' + (isWin ? 'Winning amount added to your wallet' : 'Better luck next round') + '</p>',
      '  </div>',
      '  <div class="grp-body">',
      '    <div class="grp-meta">' + escapeHtml(opts.gameName || 'Lottery') + ' &bull; Period ' + escapeHtml(opts.period || '') + '</div>',
      '    <div class="grp-outcome">' + (opts.outcomeHtml || '') + '</div>',
      '    <div class="grp-amount-box">',
      '      <div class="grp-amount-label">' + (isWin ? 'Total Bonus Won' : 'Bet Settled') + '</div>',
      '      <div class="grp-amount-value">' + (isWin ? '+ INR ' : '- INR ') + formatInr(amount) + '</div>',
      '    </div>',
      '    <button type="button" class="grp-btn">' + (isWin ? 'Awesome!' : 'Continue') + '</button>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay || ev.target.classList.contains('grp-close-x') || ev.target.classList.contains('grp-btn')) {
        ev.preventDefault();
        closePopup();
      }
    });

    requestAnimationFrame(function () {
      overlay.classList.add('is-open');
    });

    autoCloseTimer = setTimeout(closePopup, 7000);
  }

  function hasShown(key) {
    if (shownPeriods[key]) return true;
    try {
      return window.sessionStorage && window.sessionStorage.getItem('grp_' + key) === '1';
    } catch (e) {
      return false;
    }
  }

  function markShown(key) {
    shownPeriods[key] = true;
    try {
      if (window.sessionStorage) window.sessionStorage.setItem('grp_' + key, '1');
    } catch (e) {}
  }

  function buildWinGoOutcomeHtml(resultVal) {
    var num = Number(resultVal);
    var ballClass = 'ball-green';
    var colorLabel = 'Green';
    if (num === 0) {
      ballClass = 'ball-red-violet';
      colorLabel = 'Red + Violet';
    } else if (num === 5) {
      ballClass = 'ball-green-violet';
      colorLabel = 'Green + Violet';
    } else if (num % 2 === 0) {
      ballClass = 'ball-red';
      colorLabel = 'Red';
    }
    var sizeLabel = num < 5 ? 'Small' : 'Big';
    return (
      '<span class="grp-chip ' + ballClass + '">' + escapeHtml(num) + '</span>' +
      '<span class="grp-chip">' + escapeHtml(colorLabel) + '</span>' +
      '<span class="grp-chip">' + escapeHtml(sizeLabel) + '</span>'
    );
  }

  function build5DOutcomeHtml(resultStr) {
    var digits = String(resultStr || '').split('');
    var sum = 0;
    var chips = digits.map(function (d) {
      sum += Number(d || 0);
      return '<span class="grp-chip">' + escapeHtml(d) + '</span>';
    }).join('');
    var sizeLabel = sum <= 22 ? 'Small' : 'Big';
    var parityLabel = sum % 2 === 0 ? 'Even' : 'Odd';
    return chips + '<span class="grp-chip">Sum ' + escapeHtml(sum) + ' (' + sizeLabel + ' / ' + parityLabel + ')</span>';
  }

  function buildK3OutcomeHtml(resultStr) {
    var digits = String(resultStr || '').split('');
    var sum = 0;
    var chips = digits.map(function (d) {
      sum += Number(d || 0);
      return '<span class="grp-chip">' + escapeHtml(d) + '</span>';
    }).join('');
    var sizeLabel = sum >= 3 && sum <= 10 ? 'Small' : 'Big';
    var parityLabel = sum % 2 === 0 ? 'Even' : 'Odd';
    return chips + '<span class="grp-chip">Sum ' + escapeHtml(sum) + ' (' + sizeLabel + ' / ' + parityLabel + ')</span>';
  }

  function checkAndShowPeriodResult(opts) {
    if (!opts || !opts.period || !Array.isArray(opts.orders)) return false;
    var period = String(opts.period);
    var dedupKey = String(opts.gameKey || 'game') + ':' + period;
    if (hasShown(dedupKey)) return false;

    var matched = opts.orders.filter(function (order) {
      var status = Number(order && order.status);
      return order && String(order.stage) === period && (status === 1 || status === 2);
    });
    if (matched.length === 0) return false;

    var totalWin = 0;
    var totalLoss = 0;
    matched.forEach(function (order) {
      if (Number(order.status) === 1) {
        totalWin += Number(order.get || 0);
      } else if (Number(order.status) === 2) {
        totalLoss += Number(order.price !== undefined && order.price !== null ? order.price : (order.money || 0));
      }
    });

    markShown(dedupKey);
    showGameResultPopup({
      gameName: opts.gameName,
      period: period,
      isWin: totalWin > 0,
      winAmount: totalWin,
      lossAmount: totalLoss,
      outcomeHtml: opts.outcomeHtml || ''
    });
    return true;
  }

  window.showGameResultPopup = showGameResultPopup;
  window.checkAndShowPeriodResult = checkAndShowPeriodResult;
  window.buildWinGoOutcomeHtml = buildWinGoOutcomeHtml;
  window.build5DOutcomeHtml = build5DOutcomeHtml;
  window.buildK3OutcomeHtml = buildK3OutcomeHtml;
})();
