<?php
header("Content-Type: application/json");
require "config.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["nom"])) {
    echo json_encode([
        "success" => false,
        "message" => "Nom manquant"
    ]);
    exit;
}

try {
    $stmt = $pdo->prepare("INSERT INTO services (nom) VALUES (?)");
    $stmt->execute([$data["nom"]]);

    echo json_encode(["success" => true]);

} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}