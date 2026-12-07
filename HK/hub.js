const currencyPanel = document.getElementById('currency-panel');

// --- 💱 即時網路匯率 ---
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
        }
    } catch (error) {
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
    if(currencyPanel.classList.contains('show')) currencyPanel.classList.remove('show');
}

function calcCurrency() {
    const hkd = document.getElementById('hkd-input').value;
    document.getElementById('twd-output').textContent = hkd ? Math.round(hkd * currentRate) : 0;
}

// --- 系統時鐘 ---
function updateSystemData() {
    const now = new Date();
    document.getElementById('live-clock').textContent = 
        String(now.getHours()).padStart(2, '0') + ':' + 
        String(now.getMinutes()).padStart(2, '0') + ':' + 
        String(now.getSeconds()).padStart(2, '0');
}
setInterval(updateSystemData, 1000); 
updateSystemData();

// --- 🌙 深色模式 ---
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const btn = document.getElementById('theme-btn');
    btn.textContent = document.body.classList.contains('dark-mode') ? '🌜' : '🌞';
    closeCurrencyPanel();
}
