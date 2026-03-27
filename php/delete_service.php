<?php
require "config.php";

$data = json_decode(file_get_contents("php://input"), true);

try {

    // 🔥 1. supprimer employés liés
    $stmt = $pdo->prepare("DELETE FROM employees WHERE service_id=?");
    $stmt->execute([$data['id']]);

    // 🔥 2. supprimer service
    $stmt = $pdo->prepare("DELETE FROM services WHERE id=?");
    $stmt->execute([$data['id']]);

    echo json_encode(["success"=>true]);

} catch (Exception $e) {
    echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
}