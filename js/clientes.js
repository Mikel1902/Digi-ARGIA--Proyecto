// Papa Parse convierte las filas del CSV en tarjetas HTML.
const listaClientes = document.querySelector("#lista-clientes");

if (listaClientes) {
  Papa.parse("datos/clientes.csv", {
    download: true,
    header: true,
    complete: function (resultado) {
      listaClientes.innerHTML = "";

      resultado.data.forEach(function (cliente) {
        if (!cliente.cliente) {
          return;
        }

        const piloto = cliente.servicio_monitorizacion &&
          cliente.servicio_monitorizacion.includes("Sí");
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta cliente" + (piloto ? " piloto" : "");

        tarjeta.innerHTML =
          "<h3>" + cliente.cliente + "</h3>" +
          "<p>" + cliente.tipo + "</p>" +
          "<div class=\"cliente-detalle\">" +
            "<span>" + cliente.municipio + "</span>" +
            "<span>" + cliente.potencia_contratada_kw + " kW</span>" +
          "</div>" +
          (piloto
            ? "<span class=\"piloto-etiqueta\">Proyecto piloto · monitorizado</span>"
            : "<span class=\"piloto-etiqueta sin-monitorizacion\">Sin monitorización</span>");

        listaClientes.appendChild(tarjeta);
      });
    },
    error: function () {
      listaClientes.innerHTML = "<p>No se han podido cargar los clientes.</p>";
    }
  });
}
