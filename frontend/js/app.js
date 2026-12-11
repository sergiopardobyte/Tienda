// ===== Direcciones: en nuestra computadora o en internet (Render) =====
const EN_MI_COMPUTADORA = location.hostname === "localhost" || location.hostname === "127.0.0.1";

const API_CATALOGO = EN_MI_COMPUTADORA
  ? "http://localhost:5000"
  : "https://tienda-catalogo-jordin.onrender.com"; // ← cada uno pega SU dirección de Render

const API_COTIZACION = EN_MI_COMPUTADORA
  ? "http://localhost:8083"
  : "https://tienda-cotizacion-jordin.onrender.com"; // ← cada uno pega SU dirección de Render

let productos = [];
const carrito = {};

const listaProductos = document.querySelector("#lista-productos");
function dinero(valor) {
  return "$" + valor.toFixed(2);
}

function pintarProductos(lista) {
  listaProductos.innerHTML = "";
  for (const p of lista) {
    const disponibles = p.stock - (carrito[p.codigo] || 0);
    listaProductos.innerHTML += `
      <article class="tarjeta">
        <div class="emoji">${p.emoji}</div>
        <h3>${p.nombre}</h3>
        <p class="precio">${dinero(p.precio)}</p>
        <p class="stock">Disponibles: ${disponibles}</p>
        <button class="boton" onclick="agregar('${p.codigo}')" ${disponibles === 0 ? "disabled" : ""}>Agregar</button>
      </article>`;
  }
}

// ===== 3.4 Agregar al carrito =====
const listaCarrito = document.querySelector("#lista-carrito");
const contador = document.querySelector("#contador");
const mensaje = document.querySelector("#mensaje");

function buscarProducto(codigo) {
  return productos.find((p) => p.codigo === codigo);
}

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = tipo;
}

function agregar(codigo) {
  const producto = buscarProducto(codigo);
  const cantidad = carrito[codigo] || 0;
  if (cantidad >= producto.stock) {
    mostrarMensaje("No hay más stock de " + producto.nombre, "error");
    return;
  }
  carrito[codigo] = cantidad + 1;
  mostrarMensaje("", "");
  actualizar();
}

function pintarCarrito() {
  listaCarrito.innerHTML = "";
  let unidades = 0;
  for (const codigo in carrito) {
    const p = buscarProducto(codigo);
    const cantidad = carrito[codigo];
    unidades += cantidad;
    listaCarrito.innerHTML += `
      <li>
        <span>${cantidad} × ${p.nombre}</span>
        <span>${dinero(p.precio * cantidad)}</span>
        <button class="quitar" onclick="quitar('${codigo}')">Quitar</button>
      </li>`;
  }
  if (unidades === 0) {
    listaCarrito.innerHTML = "<li>El carrito está vacío</li>";
  }
  contador.textContent = unidades;
}

function actualizar() {
  pintarProductos(filtrar());
  pintarCarrito();
  mostrarResumen();
}

// ===== 3.5 Subtotal y quitar productos =====
const resumen = document.querySelector("#resumen");
const botonConfirmar = document.querySelector("#btn-confirmar");

function calcularSubtotal() {
  let subtotal = 0;
  for (const codigo in carrito) {
    subtotal += buscarProducto(codigo).precio * carrito[codigo];
  }
  return subtotal;
}

async function mostrarResumen() {
  const subtotal = calcularSubtotal();
  botonConfirmar.disabled = subtotal === 0;

  if (subtotal === 0) {
    resumen.innerHTML = "";
    return;
  }

  try {
    const respuesta = await fetch(
      API_COTIZACION + "/api/cotizacion?subtotal=" + subtotal
    );

    const c = await respuesta.json();

    resumen.innerHTML = `
      <p>Subtotal: ${dinero(c.subtotal)}</p>
      <p>Descuento (${c.porcentaje} %): -${dinero(c.descuento)}</p>
      <p>IVA 15 %: ${dinero(c.iva)}</p>
      <p class="total">Total: ${dinero(c.total)}</p>`;
  } catch (error) {
    resumen.innerHTML = `
      <p>Subtotal: ${dinero(subtotal)}</p>
      <p class="error">No se pudo calcular el total: revisa el servicio de cotización (Java).</p>`;
  }
}

function quitar(codigo) {
  delete carrito[codigo];
  actualizar();
}

// ===== 3.6 Buscador en vivo =====
const campoBuscar = document.querySelector("#buscar");

function filtrar() {
  const texto = campoBuscar.value.toLowerCase();
  return productos.filter((p) => p.nombre.toLowerCase().includes(texto));
}

campoBuscar.addEventListener("input", actualizar);

// ===== 4.4 Pedir los productos a Python =====
async function cargarProductos() {
  try {
    const respuesta = await fetch(API_CATALOGO + "/api/productos");
    productos = await respuesta.json();
    actualizar();
  } catch (error) {
    mostrarMensaje("No se pudo conectar con el catálogo (Python)", "error");
  }
}

async function confirmarCompra() {
  const items = [];
  for (const codigo in carrito) {
    items.push({ codigo: codigo, cantidad: carrito[codigo] });
  }

  const respuesta = await fetch(API_CATALOGO + "/api/pedidos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: items }),
  });

  const datos = await respuesta.json();
  if (respuesta.ok) {
    for (const codigo in carrito) {
      delete carrito[codigo];
    }
    await cargarProductos();
    mostrarMensaje("¡Pedido #" + datos.pedido + " confirmado!", "ok");
  } else {
    mostrarMensaje(datos.error, "error");
  }
}

botonConfirmar.addEventListener("click", confirmarCompra);

cargarProductos();
