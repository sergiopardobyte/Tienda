# Uso:  python basedatos/consulta.py "SELECT * FROM productos"
import sqlite3
import sys
from pathlib import Path

conexion = sqlite3.connect(Path(__file__).parent / "tienda.db")
for fila in conexion.execute(sys.argv[1]).fetchall():
    print(fila)
conexion.commit()  # para que también se guarden UPDATE, INSERT y DELETE
if conexion.total_changes:
    print("Filas cambiadas:", conexion.total_changes)
conexion.close()