// Abrir y cerrar el menú en una pantalla pequeña.
const botonMenu = document.querySelector(".boton-menu");
const menuPrincipal = document.querySelector("#menu-principal");

if (botonMenu && menuPrincipal) {
  botonMenu.addEventListener("click", function () {
    const abierto = menuPrincipal.classList.toggle("abierto");
    botonMenu.setAttribute("aria-expanded", abierto ? "true" : "false");
  });
}
