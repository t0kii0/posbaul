const API_URL = "https://script.google.com/macros/s/AKfycbzonnlzrw_25FP8hBflJPtsTe4DYstd5iDveeHn9VL4hon1SSKNXb_8sktgekCvXLxhYA/exec";

function actualizarReloj() {

    const ahora = new Date();

    const dia = String(ahora.getDate()).padStart(2, "0");
    const mes = String(ahora.getMonth() + 1).padStart(2, "0");
    const anio = ahora.getFullYear();

    const horas = String(ahora.getHours()).padStart(2, "0");
    const minutos = String(ahora.getMinutes()).padStart(2, "0");
    const segundos = String(ahora.getSeconds()).padStart(2, "0");

    document.getElementById("clock").textContent =
        `${dia}/${mes}/${anio} ${horas}:${minutos}:${segundos}`;

}

actualizarReloj();

setInterval(actualizarReloj, 1000);



const scannerInput =
document.getElementById("scanner-input");

scannerInput.focus();

document.addEventListener("click", () => {

    scannerInput.focus();

});

scannerInput.addEventListener(
    "keydown",
    function(e){

        if(e.key === "Enter"){

            const codigo =
                scannerInput.value.trim();

            buscarProducto(codigo);

            scannerInput.value = "";

        }

    }
);

function buscarProducto(codigo){

    fetch(
        `${API_URL}?codigo=${codigo}`
    )

    .then(r => r.json())

    .then(producto => {

        console.log(producto);

        agregarFila(producto);

    });

}

function agregarFila(producto){

    const tbody =
        document.getElementById(
            "ventas-body"
        );

    const fila =
        document.createElement("tr");

    fila.innerHTML = `
        <td>
            <input type="checkbox">
        </td>
        <td>${producto.codigo}</td>
        <td>${producto.nombre}</td>
        <td>${producto.precio}</td>
        <td>1</td>
    `;

    tbody.appendChild(fila);
    actualizarVoucher();

}

function actualizarVoucher(){

    const ventasBody =
        document.getElementById("ventas-body");

    const voucherBody =
        document.getElementById("voucher-body");

    const totalGeneral =
        document.getElementById("total-general");

    const filas =
        ventasBody.querySelectorAll("tr");

    const resumen = {};

    let total = 0;

    filas.forEach(fila => {

        const celdas = fila.querySelectorAll("td");

        if(celdas.length < 5) return;

        const codigo = celdas[1].textContent;
        const nombre = celdas[2].textContent;
        const precio = Number(celdas[3].textContent);

        if(!codigo) return;

        if(!resumen[codigo]){

            resumen[codigo] = {

                nombre,
                precio,
                cantidad:0

            };

        }

        resumen[codigo].cantidad++;

        total += precio;

    });

    voucherBody.innerHTML = "";

    Object.values(resumen).forEach(prod => {

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${prod.nombre}</td>
            <td>$${prod.precio}</td>
            <td>${prod.cantidad}</td>
            <td>$${prod.precio * prod.cantidad}</td>
        `;

        voucherBody.appendChild(fila);

    });

    totalGeneral.textContent =
        `$${total.toLocaleString("es-CL")}`;

}

function eliminarSeleccionados(){

    const filas =
        document.querySelectorAll(
            "#ventas-body tr"
        );

    filas.forEach(fila => {

        const check =
            fila.querySelector(
                'input[type="checkbox"]'
            );

        if(check && check.checked){

            fila.remove();

        }

    });

    actualizarVoucher();

}

document
.getElementById("btn-delete")
.addEventListener(
    "click",
    eliminarSeleccionados
);

function limpiarTodo(){

    document.getElementById(
        "ventas-body"
    ).innerHTML = "";

    document.getElementById(
        "voucher-body"
    ).innerHTML = "";

    document.getElementById(
        "total-general"
    ).textContent = "$0";

}

document
.getElementById("btn-clear")
.addEventListener(
    "click",
    limpiarTodo
);

function registrarVenta(){

    const filas =
        document.querySelectorAll(
            "#ventas-body tr"
        );

    const carrito = [];

    filas.forEach(fila => {

        const celdas =
            fila.querySelectorAll("td");

        if(celdas.length < 5) return;

        carrito.push({

            codigo: celdas[1].textContent,
            nombre: celdas[2].textContent,
            precio: Number(
                celdas[3].textContent
            ),
            cantidad: 1

        });

    });

    fetch(API_URL,{
    method:"POST",
    body:JSON.stringify(carrito)
})

    .then(r => r.json())

    .then(data => {

        alert(
            "Venta registrada"
        );

        limpiarTodo();

    });

}

document
.getElementById("btn-register")
.addEventListener(
    "click",
    registrarVenta
);
