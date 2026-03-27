<?php
header("Content-Type: application/json");
require_once "config.php";

try {
    $data = json_decode(file_get_contents("php://input"), true);

    $id = $data['id'] ?? null; // récupère l'id ou null

    if ($id === null) {
        throw new Exception("ID manquant");
    }

    // Supprimer l'employé
    $stmt = $pdo->prepare("DELETE FROM employees WHERE id = ?");
    $stmt->execute([$id]);

    echo json_encode(["success" => true]);

} catch (Exception $e) {
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}