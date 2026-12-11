<?php
// Iniciar sesión
session_start();
require "conexion.php";

$error = "";
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $consulta = $conexion->prepare("SELECT * FROM usuarios WHERE correo = ?");
    $consulta->execute([trim($_POST["correo"])]);
    $usuario = $consulta->fetch();

    if ($usuario && password_verify($_POST["clave"], $usuario["clave"])) {
        session_regenerate_id(true); // pulsera nueva al entrar
        $_SESSION["nombre"] = $usuario["nombre"];
        header("Location: panel.php");
        exit;
    }
    $error = "Correo o contraseña incorrectos"; // no decimos cuál de los dos falló
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Iniciar sesión · Tienda</title>
  <link rel="stylesheet" href="../frontend/css/estilos.css">
</head>
<body>
  <main class="caja">
    <h2>Iniciar sesión</h2>
    <form method="post">
      <input name="correo" type="email" placeholder="Correo" required>
      <input name="clave" type="password" placeholder="Contraseña" required>
      <button class="boton">Entrar</button>
    </form>
    <p class="error"><?= $error ?></p>
    <a href="registro.php">Crear una cuenta</a>
  </main>
</body>
</html>