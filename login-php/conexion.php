<?php
// Conexión a la MISMA base que usa Python
$conexion = new PDO("sqlite:" . __DIR__ . "/../basedatos/tienda.db");
$conexion->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);      // si algo falla, que avise
$conexion->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC); // filas como arreglos con nombres
$conexion->exec("PRAGMA foreign_keys = ON");                              // que respete los REFERENCES