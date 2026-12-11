<?php
// El panel: solo entra quien inició sesión
session_start();
if (!isset($_SESSION["nombre"])) {
    header("Location: login.php");
    exit;
}
require "conexion.php";

// Cambiar el stock desde el panel
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $stock = filter_var($_POST["stock"], FILTER_VALIDATE_INT, ["options" => ["min_range" => 0]]);
    if ($stock !== false) {
        $consulta = $conexion->prepare("UPDATE productos SET stock = ? WHERE codigo = ?");
        $consulta->execute([$stock, $_POST["codigo"]]);
    }
    header("Location: panel.php"); // volver a cargar sin reenviar el formulario
    exit;
}

$productos = $conexion->query("SELECT * FROM productos ORDER BY codigo")->fetchAll();
?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Panel · Tienda</title>
  <link rel="stylesheet" href="../frontend/css/estilos.css">
</head>
<body>
  <header class="encabezado">
    <h1>🛍️ Panel de la tienda</h1>
    <nav>
      <a href="../frontend/index.html">Ver tienda</a>
      <a href="salir.php">Salir</a>
    </nav>
  </header>
  <main class="caja">
    <h2>Hola, <?= htmlspecialchars($_SESSION["nombre"]) ?> 👋</h2>
    <table class="tabla">
      <tr><th></th><th>Producto</th><th>Precio</th><th>Stock</th></tr>
      <?php foreach ($productos as $p): ?>
        <tr>
          <td><?= $p["emoji"] ?></td>
          <td><?= htmlspecialchars($p["nombre"]) ?></td>
          <td>$<?= number_format($p["precio"], 2) ?></td>
          <td>
            <form method="post">
              <input type="hidden" name="codigo" value="<?= $p["codigo"] ?>">
              <input type="number" name="stock" min="0" value="<?= $p["stock"] ?>">
              <button class="boton">Guardar</button>
            </form>
          </td>
        </tr>
      <?php endforeach; ?>
    </table>
  </main>
</body>
</html>