import os
import sqlite3
from datetime import datetime
from pathlib import Path
from flask import Flask, jsonify, request

app = Flask(__name__)

# ===== Conectarse a SQLite: la base es un archivo =====
CARPETA_BD = Path(__file__).parent.parent / "basedatos"  # Tienda/basedatos

def conectar():
    conexion = sqlite3.connect(CARPETA_BD / "tienda.db")  # si no existe, lo crea
    conexion.row_factory = sqlite3.Row            # filas que se leen como diccionario
    conexion.execute("PRAGMA foreign_keys = ON")  # que respete los REFERENCES
    return conexion

def crear_base():
    # Ejecuta tienda.sql: crea lo que falte y no toca lo que ya existe
    conexion = conectar()
    conexion.executescript((CARPETA_BD / "tienda.sql").read_text(encoding="utf-8"))
    conexion.close()

crear_base()

@app.after_request
def permitir_cors(respuesta):
    respuesta.headers["Access-Control-Allow-Origin"] = "*"
    respuesta.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return respuesta

@app.get("/")
def inicio():
    return jsonify({"servicio": "catalogo-python", "estado": "ok"})

@app.get("/api/productos")
def listar_productos():
    texto = request.args.get("buscar", "")
    conexion = conectar()
    filas = conexion.execute(
        "SELECT * FROM productos WHERE nombre LIKE ? ORDER BY codigo",
        ("%" + texto + "%",),
    ).fetchall()
    conexion.close()
    return jsonify([dict(fila) for fila in filas])

def buscar_producto(conexion, codigo):
    return conexion.execute("SELECT * FROM productos WHERE codigo = ?", (codigo,)).fetchone()

# ===== Guardar el pedido en la base =====
@app.post("/api/pedidos")
def crear_pedido():
    datos = request.get_json(silent=True) or {}  # si no llega JSON, queda vacío
    items = datos.get("items", [])
    if not items:
        return jsonify({"error": "El carrito está vacío"}), 400

    conexion = conectar()
    try:
        # 1. Revisar TODO el pedido antes de tocar el stock
        for item in items:
            if not isinstance(item.get("cantidad"), int) or item["cantidad"] <= 0:
                return jsonify({"error": "La cantidad debe ser un entero mayor que 0"}), 400
            producto = buscar_producto(conexion, item.get("codigo"))
            if producto is None:
                return jsonify({"error": "No existe el producto " + str(item.get("codigo"))}), 404
            if item["cantidad"] > producto["stock"]:
                return jsonify({"error": "No hay suficiente stock de " + producto["nombre"]}), 409

        # 2. Guardar todo junto: si algo falla, no se guarda nada
        with conexion:
            fecha = datetime.now().strftime("%Y-%m-%d %H:%M")
            numero = conexion.execute("INSERT INTO pedidos (fecha) VALUES (?)", (fecha,)).lastrowid
            for item in items:
                precio = buscar_producto(conexion, item["codigo"])["precio"]
                conexion.execute(
                    "INSERT INTO detalle_pedido (numero_pedido, codigo, cantidad, precio) VALUES (?, ?, ?, ?)",
                    (numero, item["codigo"], item["cantidad"], precio),
                )
                conexion.execute(
                    "UPDATE productos SET stock = stock - ? WHERE codigo = ?",
                    (item["cantidad"], item["codigo"]),
                )
        return jsonify({"pedido": numero}), 201
    finally:
        conexion.close()

if __name__ == "__main__":
    # ===== En internet, Render dice el puerto en la variable PORT =====
    puerto = int(os.environ.get("PORT", 5000))  # en nuestra computadora: 5000
    en_render = "PORT" in os.environ
    app.run(host="0.0.0.0", port=puerto, debug=not en_render)  # debug solo en clase