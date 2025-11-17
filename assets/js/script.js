const API_URL = "https://mindicador.cl/api/";
const convertBtn = document.getElementById("convertBtn");
const amountInput = document.getElementById("amount");
const currencySelect = document.getElementById("currency");
const resultDiv = document.getElementById("result");
const ctx = document.getElementById("chart");
let chart; // variable global para el gráfico

convertBtn.addEventListener("click", async () => {
    const amount = Number(amountInput.value);
    const currency = currencySelect.value;

    if (!amount || amount <= 0 || !currency) {
        resultDiv.innerHTML = "⚠️ Ingresa un monto y selecciona una moneda.";
        return;
    }

    try {
        // Fetch datos desde API
        const res = await fetch(`${API_URL}${currency}`);
        if (!res.ok) throw new Error("Error al consultar la API.");

        const data = await res.json();

        // Calcular conversión
        const valorActual = data.serie[0].valor;
        const conversion = (amount / valorActual).toFixed(2);

        // Mostrar resultado
        resultDiv.innerHTML = `
            💵 ${amount.toLocaleString("es-CL")} CLP = 
            <strong>${conversion} ${currency.toUpperCase()}</strong><br>
            (1 ${currency.toUpperCase()} = ${valorActual.toLocaleString("es-CL")} CLP)
        `;

        // Generar gráfico histórico (últimos 10 días)
        const ultimos10 = data.serie.slice(0, 10).reverse();
        const labels = ultimos10.map(d => new Date(d.fecha).toLocaleDateString("es-CL"));
        const valores = ultimos10.map(d => d.valor);

        renderChart(labels, valores, currency);

    } catch (error) {
        resultDiv.innerHTML = `❌ Error al obtener los datos: ${error.message}`;
    }
});

// Función para renderizar el gráfico
function renderChart(labels, data, currency) {
    if (chart) chart.destroy(); // destruir gráfico anterior

    chart = new Chart(ctx, {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: `Historial últimos 10 días (${currency.toUpperCase()})`,
                data,
                borderColor: "#00c2cb",
                backgroundColor: "rgba(0, 194, 203, 0.2)",
                fill: true,
                tension: 0.3,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });
}