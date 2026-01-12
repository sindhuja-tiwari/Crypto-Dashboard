const ticker = document.getElementById("ticker");
const search = document.getElementById("search");
const coinList = document.getElementById("coinList");
const alertInput = document.getElementById("alertPrice");
const alertBtn = document.getElementById("setAlert");
const alertMsg = document.getElementById("alertMsg");
const themeToggle = document.getElementById("themeToggle");
const chartCanvas = document.getElementById("chart");

let selectedCoin = "bitcoin";
let alertPrice = null;
let chart;

/* =========================
   FETCH CURRENT PRICE
   ========================= */
async function fetchPrice() {
  try {
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${selectedCoin}&vs_currencies=usd&include_24hr_change=true`;
    const res = await fetch(url);
    const data = await res.json();

    if (!data[selectedCoin]) {
      ticker.innerHTML = "❌ Coin not found";
      return;
    }

    const price = data[selectedCoin].usd;
    const change = data[selectedCoin].usd_24h_change;
    const cls = change >= 0 ? "up" : "down";

    ticker.innerHTML = `
      <div class="coin">
        <h3>${selectedCoin.toUpperCase()}</h3>
        <div class="price ${cls}">$${price.toLocaleString()}</div>
        <div class="${cls}">${change.toFixed(2)}%</div>
      </div>
    `;

    if (alertPrice && price >= alertPrice) {
      alertMsg.innerText = `🔔 ${selectedCoin.toUpperCase()} crossed $${alertPrice}`;
    }
  } catch {
    ticker.innerHTML = "⚠️ Failed to fetch price";
  }
}

/* =========================
   FETCH & DRAW CHART
   ========================= */
async function fetchChart() {
  try {
    const url = `https://api.coingecko.com/api/v3/coins/${selectedCoin}/market_chart?vs_currency=usd&days=7`;
    const res = await fetch(url);
    const data = await res.json();

    const prices = data.prices.map(p => p[1]);

    if (chart) chart.destroy();

    chart = new Chart(chartCanvas, {
      type: "line",
      data: {
        labels: prices.map((_, i) => `Day ${i + 1}`),
        datasets: [{
          label: `${selectedCoin.toUpperCase()} – 7 Day Trend`,
          data: prices,
          borderColor: "#38bdf8",
          backgroundColor: "rgba(56,189,248,0.25)",
          tension: 0.35,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        plugins: {
          tooltip: {
            callbacks: {
              label: context => {
                const value = context.raw.toFixed(2);
                const prev =
                  context.dataIndex > 0
                    ? context.dataset.data[context.dataIndex - 1]
                    : value;
                const trend =
                  value >= prev ? "📈 Rising" : "📉 Falling";
                return ` $${value} — ${trend}`;
              }
            }
          }
        },
        scales: {
          y: {
            ticks: {
              callback: val => `$${val}`
            }
          }
        }
      }
    });
  } catch {
    console.warn("Chart fetch failed");
  }
}

/* =========================
   SEARCH SUGGESTIONS
   ========================= */
async function fetchSuggestions(query) {
  if (query.length < 2) return;

  const url = `https://api.coingecko.com/api/v3/search?query=${query}`;
  const res = await fetch(url);
  const data = await res.json();

  coinList.innerHTML = "";

  data.coins.slice(0, 6).forEach(coin => {
    const option = document.createElement("option");
    option.value = coin.id;
    coinList.appendChild(option);
  });
}

/* =========================
   EVENTS
   ========================= */
search.addEventListener("input", () => {
  fetchSuggestions(search.value);
});

search.addEventListener("change", () => {
  selectedCoin = search.value.toLowerCase();
  fetchPrice();
  fetchChart();
});

alertBtn.onclick = () => {
  alertPrice = Number(alertInput.value);
  alertMsg.innerText = `🔔 Alert set at $${alertPrice}`;
};

themeToggle.onclick = () => {
  document.body.classList.toggle("dark");
  document.body.classList.toggle("light");
};

/* =========================
   INIT
   ========================= */
fetchPrice();
fetchChart();
setInterval(fetchPrice, 10000);
