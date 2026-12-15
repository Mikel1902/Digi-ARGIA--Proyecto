// Calcula los meses necesarios para recuperar una inversión.
var botonCalcular = document.querySelector("#calcular-retorno");

botonCalcular.addEventListener("click", function () {
  var inversion = parseFloat(document.querySelector("#inversion").value);
  var ahorro = parseFloat(document.querySelector("#ahorro").value);
  var resultado = document.querySelector("#resultado-retorno");

  if (!isFinite(inversion) || !isFinite(ahorro) || inversion < 0 || ahorro <= 0) {
    resultado.textContent = "Introduce una inversión válida y un ahorro mensual mayor que cero.";
    return;
  }

  var meses = inversion / ahorro;
  var mesesTexto = meses.toLocaleString("es-ES", { maximumFractionDigits: 1 });
  var eurosTexto = inversion.toLocaleString("es-ES", { maximumFractionDigits: 0 });
  resultado.innerHTML =
    "<span>Invertir " + eurosTexto + " € se recupera en " + mesesTexto +
    " meses con " + ahorro.toLocaleString("es-ES", { maximumFractionDigits: 0 }) +
    " € de ahorro al mes.</span>";
});
