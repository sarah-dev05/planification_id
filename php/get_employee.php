<?php
header("Content-Type: application/json");
require_once "config.php";

try {
    $id = $_GET['id'] ?? null;

    if (!$id) {
        throw new Exception("ID manquant");
    }

    $stmt = $pdo->prepare("SELECT * FROM employees WHERE id = ?");
    $stmt->execute([$id]);

    $emp = $stmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode($emp ?: []);

} catch (Exception $e) {
    echo json_encode(["error" => $e->getMessage()]);
}