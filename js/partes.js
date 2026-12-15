// Lee los partes de ejemplo y permite añadir una prueba local desde el móvil.
var tablaPartes = document.querySelector("#tabla-partes");
var mensajePartes = document.querySelector("#mensaje-partes");

function leerFechaEspañola(texto) {
  var trozos = texto.split(" ");
  var fecha = trozos[0].split("/");
  var hora = trozos[1] || "00:00:00";
  return new Date(fecha[2], fecha[1] - 1, fecha[0], hora.split(":")[0], hora.split(":")[1]);
}

function numeroEspañol(numero) {
  return Number(numero).toLocaleString("es-ES", { maximumFractionDigits: 1 });
}

function cargarPartes() {
  if (!tablaPartes) return;
  mensajePartes.style.display = "none";

  Papa.parse("datos/partes_ejemplo.csv", {
    download: true,
    header: true,
    complete: function (resultado) {
      var partes = resultado.data.filter(function (parte) { return parte.Cliente || parte["Cliente"]; });
      var guardados = JSON.parse(sessionStorage.getItem("partesArgia") || "[]");
      partes = partes.concat(guardados);

      partes.sort(function (a, b) {
        var fechaA = leerFechaEspañola(a["Marca temporal"]);
        var fechaB = leerFechaEspañola(b["Marca temporal"]);
        return fechaB - fechaA;
      });

      tablaPartes.innerHTML = "";
      partes.slice(0, 20).forEach(function (parte) {
        var terminado = parte["¿Trabajo terminado?"] === "Sí";
        var fila = document.createElement("tr");
        if (!terminado) fila.className = "fila-pendiente";
        fila.innerHTML =
          "<td>" + parte["Marca temporal"] + "</td>" +
          "<td>" + parte["Código de técnico"] + "</td>" +
          "<td>" + parte["Cliente"] + "</td>" +
          "<td>" + parte["Tipo de intervención"] + "</td>" +
          "<td>" + numeroEspañol(parte["Horas"]) + " h</td>" +
          "<td>" + parte["Material utilizado"] + "</td>" +
          '<td><span class="etiqueta-estado ' + (terminado ? "" : "pendiente") + '">' +
          (terminado ? "Terminado" : "Sin terminar") + "</span></td>";
        tablaPartes.appendChild(fila);
      });

      var totalHoras = partes.reduce(function (total, parte) {
        return total + (parseFloat(String(parte["Horas"]).replace(",", ".")) || 0);
      }, 0);
      var abiertas = partes.filter(function (parte) { return parte["¿Trabajo terminado?"] === "No"; }).length;
      var tipos = {};
      partes.forEach(function (parte) {
        var tipo = parte["Tipo de intervención"];
        tipos[tipo] = (tipos[tipo] || 0) + 1;
      });

      var ultimaFecha = partes.length ? partes[0]["Marca temporal"].split(" ")[0] : "";
      var partesUltimoDia = partes.filter(function (parte) {
        return parte["Marca temporal"].split(" ")[0] === ultimaFecha;
      }).length;

      document.querySelector("#partes-hoy").textContent = partesUltimoDia;
      document.querySelector("#horas-totales").textContent = numeroEspañol(totalHoras) + " h";
      document.querySelector("#partes-abiertas").textContent = abiertas;
      document.querySelector("#tipos-trabajo").textContent = Object.keys(tipos).length;
    },
    error: function () {
      mensajePartes.textContent = "No se han podido cargar los partes. Comprueba el archivo CSV.";
      mensajePartes.className = "mensaje mensaje-error";
      mensajePartes.style.display = "block";
    }
  });
}

document.querySelector("#actualizar-partes").addEventListener("click", cargarPartes);
document.querySelector("#formulario-parte").addEventListener("submit", function (evento) {
  evento.preventDefault();
  var ahora = new Date();
  var parte = {
    "Marca temporal": ahora.toLocaleDateString("es-ES") + " " + ahora.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
    "Código de técnico": document.querySelector("#tecnico").value,
    "Cliente": document.querySelector("#cliente").value,
    "Tipo de intervención": document.querySelector("#tipo").value,
    "Horas": document.querySelector("#horas").value,
    "Material utilizado": document.querySelector("#material").value,
    "¿Trabajo terminado?": document.querySelector("#terminado").value,
    "Observaciones": document.querySelector("#observaciones").value
  };
  var guardados = JSON.parse(sessionStorage.getItem("partesArgia") || "[]");
  guardados.unshift(parte);
  sessionStorage.setItem("partesArgia", JSON.stringify(guardados));

  var mensaje = document.querySelector("#mensaje-parte");
  mensaje.textContent = "Parte registrado en la demo local. Pulse «Actualizar datos» para verlo.";
  mensaje.style.display = "block";
  evento.target.reset();
});

if (document.querySelector("#qr-parte") && window.QRCode) {
  new QRCode(document.querySelector("#qr-parte"), {
    text: window.location.href.split("#")[0] + "#registrar",
    width: 180,
    height: 180
  });
}

cargarPartes();
