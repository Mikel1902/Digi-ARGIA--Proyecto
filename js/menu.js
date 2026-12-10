// Este archivo abre y cierra el menú en pantallas pequeñas.
const botonMenu = document.querySelector(".boton-menu");
const menuPrincipal = document.querySelector("#menu-principal");

if (botonMenu && menuPrincipal) {
  botonMenu.addEventListener("click", function () {
    const estaAbierto = menuPrincipal.classList.toggle("abierto");
    botonMenu.setAttribute("aria-expanded", estaAbierto ? "true" : "false");
    botonMenu.textContent = estaAbierto ? "×" : "☰";
  });
}
