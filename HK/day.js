const cards = document.querySelectorAll('.card');
const stack = document.getElementById('stack');
const currencyPanel = document.getElementById('currency-panel');
let currentIndex = 0;

// --- 💱 即時網路匯率核心邏輯 ---
let currentRate = 4.1; 
let isRateFetched = false;

async function fetchRealTimeRate() {
    if (isRateFetched) return; 

    const rateDisplay = document.getElementById('rate-display');
    rateDisplay.textContent = '🔄 正在獲取最新網路匯率...';
    rateDisplay.style.color = 'var(--tech-blue)';

    try {
        const response = await fetch('https://open.er-api.com/v6/latest/HKD');
        const data = await response.json();

        if (data && data.rates && data.rates.TWD) {
            currentRate = data.rates.TWD; 
            isRateFetched = true;
            rateDisplay.textContent = `✅ 最新匯率 1 HKD = ${currentRate.toFixed(2)} TWD`;
            rateDisplay.style.color = '#2e7d32'; 
            calcCurrency(); 
        } else {
            throw new Error("API 格式不符");
        }
    } catch (error) {
        console.error("即時匯率抓取失敗，退回預設值：", error);
        rateDisplay.textContent = `⚠️ 處於離線狀態，使用預設匯率 1 : 4.1`;
        rateDisplay.style.color = '#d93025'; 
    }
}

function toggleCurrency() {
    currencyPanel.classList.toggle('show');
    if(currencyPanel.classList.contains('show')) {
        document.getElementById('hkd-input').focus();
        fetchRealTimeRate(); 
    }
}

function closeCurrencyPanel() {
    if(currencyPanel.classList.contains('show')) {
        currencyPanel.classList.remove('show');
    }
}

function calcCurrency() {
    const hkd = document.getElementById('hkd-input').value;
    document.getElementById('twd-output').textContent = hkd ? Math.round(hkd * currentRate) : 0;
}

// --- 核心導覽邏輯 ---
function timeToMins(timeStr) {
    let parts = timeStr.split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
}

// --- 🕒 更新時鐘與 AEL 儀表板 ---
function updateSystemData() {
    const now = new Date();

    // 系統時間
    const timeString = 
        String(now.getHours()).padStart(2, '0') + ':' + 
        String(now.getMinutes()).padStart(2, '0') + ':' + 
        String(now.getSeconds()).padStart(2, '0');
    document.getElementById('live-clock').textContent = timeString;

    // 機場快線 (AEL) 即時倒數邏輯
    if(document.getElementById('ael-next-time')) {
        const currentMin = now.getMinutes();
        let minsToAdd = 10 - (currentMin % 10);

        let nextTrainTime = new Date(now.getTime());
        nextTrainTime.setMinutes(currentMin + minsToAdd);
        nextTrainTime.setSeconds(0);
        nextTrainTime.setMilliseconds(0);

        let nextTrainHour = nextTrainTime.getHours();
        let nextTrainMin = nextTrainTime.getMinutes();

        let diffMs = nextTrainTime - now;
        let diffMin = Math.floor(diffMs / 60000);
        let diffSec = Math.floor((diffMs % 60000) / 1000);

        let arrTime = new Date(nextTrainTime.getTime() + 24 * 60000);
        let arrHour = arrTime.getHours();
        let arrMin = arrTime.getMinutes();

        document.getElementById('ael-next-time').textContent = 
            String(nextTrainHour).padStart(2, '0') + ':' + String(nextTrainMin).padStart(2, '0');
        document.getElementById('ael-countdown').textContent = 
            String(diffMin).padStart(2, '0') + ' 分 ' + String(diffSec).padStart(2, '0') + ' 秒';
        document.getElementById('ael-arr-time').textContent = 
            String(arrHour).padStart(2, '0') + ':' + String(arrMin).padStart(2, '0');
    }
}

function getActiveIndexByTime() {
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    let targetIndex = cards.length - 1; 
    for (let i = 0; i < cards.length; i++) {
        if (nowMins >= timeToMins(cards[i].dataset.start) && nowMins < timeToMins(cards[i].dataset.end)) {
            targetIndex = i; break;
        }
    }
    return targetIndex;
}

function renderCards() {
    cards.forEach((card, index) => {
        card.classList.remove('active', 'prev');
        if (index === currentIndex) { card.classList.add('active'); card.scrollTop = 0; } 
        else if (index < currentIndex) { card.classList.add('prev'); }
    });
    closeCurrencyPanel();
}

function goNext() { if (currentIndex < cards.length - 1) { currentIndex++; renderCards(); } }
function goPrev() { if (currentIndex > 0) { currentIndex--; renderCards(); } }
function jumpToNow() { currentIndex = getActiveIndexByTime(); renderCards(); }

document.getElementById('btn-next').addEventListener('click', goNext);
document.getElementById('btn-prev').addEventListener('click', goPrev);
document.getElementById('btn-now').addEventListener('click', jumpToNow);

// 滑動偵測
let touchStartX = 0, touchStartY = 0;
stack.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; touchStartY = e.changedTouches[0].screenY; }, {passive: true});
stack.addEventListener('touchend', e => {
    let diffX = touchStartX - e.changedTouches[0].screenX;
    let diffY = Math.abs(touchStartY - e.changedTouches[0].screenY);
    if (diffY > Math.abs(diffX) && diffY > 50) return;
    if (diffX > 50) goNext(); else if (diffX < -50) goPrev();
}, {passive: true});

updateSystemData(); setInterval(updateSystemData, 1000); jumpToNow();

// --- 🌙 深色模式邏輯 ---
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const btn = document.getElementById('theme-btn');
    btn.textContent = document.body.classList.contains('dark-mode') ? '🌜' : '🌞';
    closeCurrencyPanel();
}
