let movimentacoes = JSON.parse(localStorage.getItem("movimentacoes")) || [];
let limiteGastos = Number(localStorage.getItem("limiteGastos")) || 0;
let graficoLinhas;

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function salvarLimite() {
    limiteGastos = Number(document.getElementById("limite").value);

    localStorage.setItem("limiteGastos", limiteGastos);

    atualizarTela();
}

function adicionarMovimentacao() {
    const descricao = document.getElementById("descricao").value;
    const valor = Number(document.getElementById("valor").value);
    const tipo = document.getElementById("tipo").value;
    const categoria = document.getElementById("categoria").value;
    const data = document.getElementById("data").value;

    if (descricao === "" || valor <= 0 || data === "") {
        alert("Preencha todos os campos corretamente.");
        return;
    }

    const movimentacao = {
        descricao,
        valor,
        tipo,
        categoria,
        data
    };

    movimentacoes.push(movimentacao);
    localStorage.setItem("movimentacoes", JSON.stringify(movimentacoes));

    limparCampos();
    atualizarTela();
}

function limparCampos() {
    document.getElementById("descricao").value = "";
    document.getElementById("valor").value = "";
    document.getElementById("data").value = "";
}

function atualizarTela() {
    let totalEntradas = 0;
    let totalGastos = 0;

    movimentacoes.forEach((item) => {
        if (item.tipo === "entrada") {
            totalEntradas += item.valor;
        } else {
            totalGastos += item.valor;
        }
    });

    const saldo = totalEntradas - totalGastos;

    document.getElementById("saldo").innerText = formatarMoeda(saldo);
    document.getElementById("entradas").innerText = formatarMoeda(totalEntradas);
    document.getElementById("gastos").innerText = formatarMoeda(totalGastos);

    document.getElementById("limite").value = limiteGastos;

    if (limiteGastos > 0) {
        const restante = limiteGastos - totalGastos;

        if (restante >= 0) {
            document.getElementById("statusLimite").innerText =
                "Restam " + formatarMoeda(restante) + " do seu limite";
        } else {
            document.getElementById("statusLimite").innerText =
                "Limite ultrapassado em " + formatarMoeda(Math.abs(restante));
        }
    } else {
        document.getElementById("statusLimite").innerText =
            "Nenhum limite definido";
    }

    atualizarGrafico();
}

const lista = document.getElementById("listaMovimentacoes");

if (lista) {
    lista.innerHTML = "";

    movimentacoes.forEach((item) => {
        const li = document.createElement("li");

        li.innerHTML = `
            <strong>${item.descricao}</strong><br>
            <span class="${item.tipo}">
                ${item.tipo === "entrada" ? "+" : "-"} ${formatarMoeda(item.valor)}
            </span><br>
            Categoria: ${item.categoria}<br>
            Data: ${item.data}
        `;

        lista.appendChild(li);
    });
}


function atualizarGrafico() {
    const ctx = document.getElementById("graficoLinhas");

    if (!ctx) {
        return;
    }

    const datas = [];
    const valores = [];

    movimentacoes.forEach((item) => {
        datas.push(item.data);

        if (item.tipo === "entrada") {
            valores.push(item.valor);
        } else {
            valores.push(-item.valor);
        }
    });

    if (graficoLinhas) {
        graficoLinhas.destroy();
    }

    graficoLinhas = new Chart(ctx, {
        type: "line",
        data: {
            labels: datas,
            datasets: [{
                label: "Movimentações",
                data: valores,
                borderColor: "#d4af37",
                backgroundColor: "rgba(212,175,55,0.2)",
                borderWidth: 3,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: {
                        color: "white"
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: "white"
                    },
                    grid: {
                        color: "#333"
                    }
                },
                y: {
                    ticks: {
                        color: "white"
                    },
                    grid: {
                        color: "#333"
                    }
                }
            }
        }
    });
}

function mostrarAbaMovimentacoes() {
    const aba = document.getElementById("abaMovimentacoes");
    aba.classList.toggle("aba-aberta");
}
atualizarTela();

function resetarTudo() {

    const confirmar = confirm(
        "Tem certeza que deseja apagar todas as movimentações e o limite?"
    );

    if (!confirmar) {
        return;
    }

    movimentacoes = [];
    limiteGastos = 0;

    localStorage.removeItem("movimentacoes");
    localStorage.removeItem("limiteGastos");

    atualizarTela();

    alert("Dados apagados com sucesso!");
}