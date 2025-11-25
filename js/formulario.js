let bd;
let idEditando = null;

const solicitud = indexedDB.open("Noticias", 1);

solicitud.onupgradeneeded = function(e) {
    bd = e.target.result;
    if (!bd.objectStoreNames.contains("noticia")) {
        bd.createObjectStore("noticia", {keyPath: "id", autoIncrement: true});
    }
};

solicitud.onsuccess = function(e) {
    bd = e.target.result;
    mostrarDatos();
};

solicitud.onerror = () => console.log("Error abriendo IndexedDB")

document.getElementById("form").addEventListener("submit", function(e) {
    e.preventDefault();

    const titulo = document.getElementById("titulo").value;
    const contenido = document.getElementById("contenido").value;

    const transaccion = bd.transaction(["noticia"], "readwrite");
    const almacen = transaccion.objectStore("noticia");

    if(idEditando !== null) {
        almacen.put({ id: idEditando, titulo, contenido });
        idEditando = null;
    }
    else {
        almacen.add({ titulo, contenido });
    }

    transaccion.oncomplete = () => {
        form.reset();
        mostrarDatos();
    };
});

function mostrarDatos(filtro = "") {
    const lista = document.getElementById("lista");
    lista.innerHTML = "";

    const transaccion = bd.transaction(["noticia"], "readonly");
    const almacen = transaccion.objectStore("noticia")

    almacen.openCursor().onsuccess= function(e) {
        const cursor = e.target.result;

        if (cursor) {
            const item = cursor.value;

            if(
                item.titulo.toLowerCase().includes(filtro.toLowerCase()) ||
                item.contenido.toLowerCase().includes(filtro.toLowerCase())
            ) {
                lista.innerHTML += `
                    <li>
                        <strong>${item.titulo}<strong> -${item.contenido}
                        <button onclick="editar(${item.id})">Editar</button>
                        <button onclick="eliminar(${item.id})">Eliminar</button>
                    </li>
                `;
            }
            cursor.continue();
        }
    };
}

function eliminar(id) {
    const transaccion = bd.transaction(["noticia"], "readwrite");
    const almacen = transaccion.objectStore("noticia");

    almacen.delete(id);

    transaccion.oncomplete = () => mostrarDatos();
}

function editar(id) {
    const transaccion = bd.transaction(["noticia"], "readonly");
    const almacen = transaccion.objectStore("noticia");

    const solicitud = almacen.get(id);

    solicitud.onsuccess= function() {
        const datos = solicitud.result;

        document.getElementById("titulo").value = datos.titulo;
        document.getElementById("contenido").value = datos.contenido;
        idEditando = id;
    };
}

