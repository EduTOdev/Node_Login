const API_URL = "http://localhost:3000/api";

// Verificacion inicial de token
const token = localStorage.getItem("token");

if(!token){
    window.location.href = "/sitio/Login/";
}

// Asignacion de Datos del usuario
const user = document.getElementById("user");
user.textContent = localStorage.getItem("user");

const btnCerrarSesion = document.getElementById("btn-cerrarSesion");
btnCerrarSesion.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/sitio/Login/";
});

// recuperar todos los productos
let data = "";

async function cargarAPI_Productos() {
    try {
        const response = await fetch(`${API_URL}/productos`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        data = await response.json();
        
        cargarProductos();
    } catch (error) {
        console.log(error);
        // window.location.href = "/sitio/Login/";
    }
}

cargarAPI_Productos();
obtenerPedidos();

// Mostrar productos
const datos = document.getElementById("datos");

function cargarProductos() {
    let texto = "";
    data.productos.forEach(producto => {
        texto += `
            <div class="col">
                <div class="card shadow-sm p-3 mb-5 bg-body-tertiary rounded" style="margin: 1rem;">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <h5 class="card-title m-0">${producto.nombre}</h5>
                            <span class="fw-bold">$${producto.precio}</span>
                        </div>

                        <h6>Descripción:</h6>
                        <span>${producto.descripcion}</span>

                        <div class="d-flex gap-2 mt-3">
                            <button class="btn btn-success btn-agregar" data-id="${producto.id}">
                                Agregar
                            </button>

                            <button class="btn btn-danger btn-quitar" data-id="${producto.id}">
                                Quitar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    datos.innerHTML = texto;

    document.querySelectorAll(".btn-agregar")
    .forEach(btn => {
        btn.addEventListener("click", () => {
            agregarProducto(btn.dataset.id);
        });
    });

    document.querySelectorAll(".btn-quitar")
    .forEach(btn => {
        btn.addEventListener("click", () => {
            quitarProducto(btn.dataset.id);
        });
    });
}

// buscar productos
const inputBuscar = document.getElementById("input-buscar");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnBuscar = document.getElementById("btn-buscar");
const spanMsg = document.getElementById("msg");

btnReiniciar.addEventListener("click", () => {
    cargarProductos();
    spanMsg.style.display = "none";
    inputBuscar.value = "";
    inputBuscar.focus();
});

btnBuscar.addEventListener("click", async () => {
    const data_busqueda = await cargarAPI_Busqueda(inputBuscar.value);

    let texto = "";
    if(data_busqueda.message){
        spanMsg.textContent = data_busqueda.message;
        spanMsg.style.display = "block";
        datos.innerHTML = "";
    } else {
        spanMsg.style.display = "none";
        data_busqueda.productos.forEach(producto => {
            texto += `
                <div class="col">
                    <div class="card shadow-sm p-3 mb-5 bg-body-tertiary rounded" style=" margin: 1rem;">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <h5 class="card-title m-0">${producto.nombre}</h5>
                                <span class="fw-bold">$${producto.precio}</span>
                            </div>
                            <h6>Descripción:</h6>
                            <span>${producto.descripcion}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        datos.innerHTML = texto;
    }
});

async function cargarAPI_Busqueda(busqueda) {
    try {
        const response = await fetch(`${API_URL}/productos/buscar?nombre=${busqueda}`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        return await response.json();
    } catch (error) {
        console.log(error);
    }
}

// recuperar sus pedidos
let pedidoActual = "";

let data_pedidos = "";
const pedidos = document.getElementById("pedidos");

async function obtenerPedidos() {
    try {
        const response = await fetch(`${API_URL}/pedidos`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        data_pedidos = await response.json();

        let texto = "";
        data_pedidos.pedidos.forEach((pedido, index) => {
            texto += `
                <div class="col">
                    <div class="card" style="margin: 1rem;">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center">
                                <h5 class="card-title">Pedido ${index + 1}</h5>
                                <button class="btn btn-primary btn-editar" data-id="${pedido.id}">Editar</button>
                            </div>
                        </div>
                        <ul class="list-group list-group-flush">
            `;
            data_pedidos.detalles.forEach(detalle => {
                if (pedido.id === detalle.idPedido) {
                    texto += `
                            <li class="list-group-item d-flex justify-content-between align-items-center mb-2">
                                <span>${detalle.nombre}</span>
                                <span>${detalle.cantidad}</span>
                            </li>
                    `
                }
            });
            texto += `
                        </ul>
                    </div>
                </div>
            `;
        });
        pedidos.innerHTML = texto;
        document.querySelectorAll(".btn-editar")
        .forEach(btn => {
            btn.addEventListener("click", () => {
                editarPedido(btn.dataset.id);
            });
        });
        
    } catch (error) {
        console.log(error);
    }
}

// crear un nuevo pedido
const btnCrearPedido = document.getElementById("btn-nuevoPedido");
btnCrearPedido.addEventListener("click", () => {
    crearPedido();
});

async function crearPedido() {
    try {
        const response = await fetch(`${API_URL}/pedidos`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if(response.ok){
            obtenerPedidos();
        }

    } catch (error) {
        console.log(error);
    }
}

async function editarPedido(idPedido){
    pedidoActual = idPedido;
    console.log("Pedido Actual:", idPedido);
}

async function agregarProducto(idProducto){
    if(!pedidoActual){
        alert("Selecciona un pedido");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/pedidos/agregar`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    idPedido: pedidoActual,
                    idProducto
                })
            }
        );

        const data = await response.json();

        obtenerPedidos();
    } catch(error){
        console.log(error);
    }
}

async function quitarProducto(idProducto){
    if(!pedidoActual){
        alert("Selecciona un pedido");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/pedidos/quitar`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    idPedido: pedidoActual,
                    idProducto
                })
            }
        );

        const data = await response.json();

        obtenerPedidos();
    } catch(error){
        console.log(error);
    }
}