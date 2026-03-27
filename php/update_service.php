<?php
require "config.php";

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['id']) || empty($data['nom'])) {
    echo json_encode(["success"=>false]);
    exit;
}

try {
    $stmt = $pdo->prepare("UPDATE services SET nom=? WHERE id=?");
    $stmt->execute([trim($data['nom']), $data['id']]);

    echo json_encode(["success"=>true]);

} catch (Exception $e) {
    echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
}