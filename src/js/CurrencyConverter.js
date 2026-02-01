export function initCurrencyConverter() {
  const amountInput = document.getElementById("currency-amount");
  const fromSelect = document.getElementById("currency-from");
  const toSelect = document.getElementById("currency-to");
  const convertBtn = document.getElementById("convert-btn");
  const resultBox = document.getElementById("currency-result");
  const swapBtn = document.getElementById("swap-currencies-btn");

  async function convertCurrency() {
    const amount = amountInput.value;
    const from = fromSelect.value;
    const to = toSelect.value;

    if (!amount || amount <= 0) return;

    const url = `https://v6.exchangerate-api.com/v6/1c577d93574d1ca393d7fe26/pair/${from}/${to}/${amount}`;
    try {
      const res = await fetch(url);
      const data = await res.json();

      renderResult(data, amount, from, to);
    } catch (error) {
      resultBox.innerHTML = " <p>Failed to convert </p>";
    }
  }

  function renderResult(data, amount, from, to) {
    resultBox.innerHTML = `
      <div class="conversion-display">
        <div class="conversion-from">
          <span class="amount">${Number(amount).toFixed(2)}</span>
          <span class="currency-code">${from}</span>
        </div>

        <div class="conversion-equals">
          <i class="fa-solid fa-equals"></i>
        </div>

        <div class="conversion-to">
          <span class="amount">${data.conversion_result.toFixed(2)}</span>
          <span class="currency-code">${to}</span>
        </div>
      </div>

      <div class="exchange-rate-info">
        <p>1 ${from} = ${data.conversion_rate} ${to}</p>
        <small>Last updated: ${formatDate(data.time_last_update_utc)}</small>
      </div>
    `;
  }

  function formatDate(dateString) {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  convertBtn.addEventListener("click", convertCurrency);
}
