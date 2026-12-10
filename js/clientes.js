// Papa Parse lee el CSV como si fueran filas de una tabla.
// Cada fila se convierte en una tarjeta HTML para que no tengamos que escribir los datos a mano.
const contenedorClientes = document.querySelector("#lista-clientes");

if (contenedorClientes) {
  Papa.parse("datos/clientes.csv", {
    download: true,
    header: true,
    complete: function (resultado) {
      contenedorClientes.innerHTML = "";

      resultado.data.forEach(function (cliente) {
        if (!cliente.cliente) {
          return;
        }

        const esPiloto = cliente.servicio_monitorizacion &&
          cliente.servicio_monitorizacion.includes("Sí");
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta" + (esPiloto ? " cliente-piloto" : "");

        tarjeta.innerHTML =
          "<h3>" + cliente.cliente + "</h3>" +
          "<p>" + cliente.tipo + "</p>" +
          "<div class=\"cliente-detalle\">" +
            "<span>" + cliente.municipio + "</span>" +
            "<span>" + cliente.potencia_contratada_kw + " kW</span>" +
          "</div>" +
          (esPiloto ? "<span class=\"piloto\">Proyecto piloto</span>" : "");

        contenedorClientes.appendChild(tarjeta);
      });
    },
    error: function () {
      contenedorClientes.innerHTML = "<p>No se ha podido cargar la lista de clientes.</p>";
    }
  });
}
