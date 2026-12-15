// Agrupa las 8064 lecturas por hora para que los gráficos sean rápidos.
var datosLecturas = [];
var graficoTemperatura;
var graficoPotencia;

function numeroEspañol(numero, decimales) {
  return Number(numero).toLocaleString("es-ES", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales
  });
}

function aplicarFiltro() {
  var cuadro = document.querySelector("#selector-cuadro").value;
  var desde = document.querySelector("#fecha-desde").value;
  var hasta = document.querySelector("#fecha-hasta").value;
  var filtradas = datosLecturas.filter(function (fila) {
    var fecha = fila.fecha_hora.slice(0, 10);
    return fila.cuadro === cuadro && fecha >= desde && fecha <= hasta;
  });

  if (!filtradas.length) {
    var mensaje = document.querySelector("#mensaje-datos");
    mensaje.textContent = "No hay datos para ese cuadro y esas fechas.";
    mensaje.className = "mensaje mensaje-error";
    mensaje.style.display = "block";
    return;
  }
  document.querySelector("#mensaje-datos").style.display = "none";

  var energia = filtradas.reduce(function (total, fila) {
    return total + (parseFloat(fila.energia_kwh) || 0);
  }, 0);
  var potenciaMaxima = Math.max.apply(null, filtradas.map(function (fila) {
    return parseFloat(fila.potencia_kw);
  }));
  var temperaturaMaxima = Math.max.apply(null, filtradas.map(function (fila) {
    return parseFloat(fila.temperatura_borne_c);
  }));
  var factorMedio = filtradas.reduce(function (total, fila) {
    return total + (parseFloat(fila.factor_potencia) || 0);
  }, 0) / filtradas.length;

  document.querySelector("#dato-temperatura").textContent = numeroEspañol(temperaturaMaxima, 1) + " °C";
  document.querySelector("#dato-energia").textContent = numeroEspañol(energia, 1) + " kWh";
  document.querySelector("#dato-potencia").textContent = numeroEspañol(potenciaMaxima, 1) + " kW";
  document.querySelector("#dato-factor").textContent = numeroEspañol(factorMedio, 3);

  var ultima = filtradas[filtradas.length - 1];
  var temperaturaUltima = parseFloat(ultima.temperatura_borne_c);
  var semaforo = document.querySelector("#semaforo");
  var bola = semaforo.querySelector(".semaforo-bola");
  var texto = semaforo.querySelector("span:last-child");
  bola.className = "semaforo-bola";
  if (temperaturaUltima > 70) {
    bola.className += " rojo";
    texto.textContent = "Rojo · " + numeroEspañol(temperaturaUltima, 1) + " °C · intervención";
  } else if (temperaturaUltima >= 50) {
    bola.className += " amarillo";
    texto.textContent = "Amarillo · " + numeroEspañol(temperaturaUltima, 1) + " °C · revisar";
  } else {
    texto.textContent = "Verde · " + numeroEspañol(temperaturaUltima, 1) + " °C · correcto";
  }

  var agrupadas = {};
  filtradas.forEach(function (fila) {
    var hora = fila.fecha_hora.slice(0, 13) + ":00";
    if (!agrupadas[hora]) agrupadas[hora] = { temperatura: [], potencia: [] };
    agrupadas[hora].temperatura.push(parseFloat(fila.temperatura_borne_c));
    agrupadas[hora].potencia.push(parseFloat(fila.potencia_kw));
  });
  var horas = Object.keys(agrupadas).sort();
  var temperaturas = horas.map(function (hora) {
    var valores = agrupadas[hora].temperatura;
    return Math.max.apply(null, valores);
  });
  var potencias = horas.map(function (hora) {
    var valores = agrupadas[hora].potencia;
    return Math.max.apply(null, valores);
  });
  var etiquetas = horas.map(function (hora) {
    var parte = hora.split(" ");
    var fecha = parte[0].split("-");
    return fecha[2] + "/" + fecha[1] + " " + hora.slice(11, 13) + ":00";
  });

  pintarGrafico("grafico-temperatura", graficoTemperatura, function (gra) { graficoTemperatura = gra; },
    etiquetas, temperaturas, "Temperatura (°C)", "#d64a36", [50, 70]);
  pintarGrafico("grafico-potencia", graficoPotencia, function (gra) { graficoPotencia = gra; },
    etiquetas, potencias, "Potencia (kW)", "#3d47ff", [80]);
}

function pintarGrafico(id, anterior, guardar, etiquetas, valores, unidad, color, limites) {
  if (anterior) anterior.destroy();
  var datasets = [{
    label: unidad,
    data: valores,
    borderColor: color,
    backgroundColor: color + "22",
    fill: false,
    tension: 0.2,
    pointRadius: 0
  }];

  limites.forEach(function (limite, indice) {
    datasets.push({
      label: limite + " " + unidad.split(" ")[1],
      data: etiquetas.map(function () { return limite; }),
      borderColor: indice === 0 ? "#f4c542" : "#d64a36",
      borderWidth: 2,
      borderDash: [6, 4],
      pointRadius: 0
    });
  });

  var nuevo = new Chart(document.querySelector("#" + id), {
    type: "line",
    data: { labels: etiquetas, datasets: datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { font: { size: 11 } } },
        tooltip: { callbacks: { label: function (context) {
          return context.dataset.label + ": " + numeroEspañol(context.parsed.y, 1);
        } } }
      },
      scales: { x: { ticks: { maxTicksLimit: 10, maxRotation: 0 } } }
    }
  });
  guardar(nuevo);
}

Papa.parse("datos/lecturas_cuadros.csv", {
  download: true,
  header: true,
  complete: function (resultado) {
    datosLecturas = resultado.data.filter(function (fila) { return fila.cuadro; });
    datosLecturas.sort(function (a, b) { return a.fecha_hora.localeCompare(b.fecha_hora); });
    aplicarFiltro();
  },
  error: function () {
    var mensaje = document.querySelector("#mensaje-datos");
    mensaje.textContent = "No se han podido cargar los datos del analizador.";
    mensaje.className = "mensaje mensaje-error";
    mensaje.style.display = "block";
  }
});

document.querySelector("#aplicar-filtro").addEventListener("click", aplicarFiltro);
