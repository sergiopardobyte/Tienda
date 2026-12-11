<?php
// Crear una cuenta
require "conexion.php";

$error = "";
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $nombre = trim($_POST["nombre"]);
    $correo = trim($_POST["correo"]);
    $clave = $_POST["clave"];

    if (strlen($clave) < 6) {
        $error = "La contraseña debe tener al menos 6 caracteres";
    } else {
        try {
            $consulta = $conexion->prepare("INSERT INTO usuarios (nombre, correo, clave) VALUES (?, ?, ?)");
            $consulta->execute([$nombre, $correo, password_hash($clave, PASSWORD_DEFAULT)]);
            header("Location: login.php");
            exit;
        } catch (PDOException $e) {
            $error = "Ese correo ya está registrado";
        }
    }
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Crear cuenta · Tienda</title>
  <link rel="stylesheet" href="../frontend/css/estilos.css">
</head>
<body>
  <main class="caja">
    <h2>Crear cuenta</h2>
    <form method="post">
      <input name="nombre" placeholder="Nombre" required>
      <input name="correo" type="email" placeholder="Correo" required>
      <input name="clave" type="password" placeholder="Contraseña (mínimo 6)" required>
      <button class="boton">Crear cuenta</button>
    </form>
    <p class="error"><?= $error ?></p>
    <a href="login.php">Ya tengo cuenta</a>
  </main>
</body>
</html>