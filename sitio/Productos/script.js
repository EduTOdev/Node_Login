const token = localStorage.getItem("token");

if(!token){
    window.location.href = "/sitio/Login/";
}

let data = "";

async function cargarAPI() {
    try {
        const response = await fetch("http://localhost:3000/api/productos", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        data = await response.json();
        
        console.log(data, data.productos[0]);
        cargarProductos();
    } catch (error) {
        console.log(error);
        // window.location.href = "/sitio/Login/";
    }
}

cargarAPI();

function cargarProductos() {
    let datos = document.getElementById("datos");
    let texto = "";
    data.productos.forEach(producto => {
        texto += `
            <div class="col">
                <div class="card shadow-sm p-3 mb-5 bg-body-tertiary rounded" style="width: 18rem; margin: 1rem;">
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

function cargarBusqueda() {

}