<?php
require "config.php";

$data = json_decode(file_get_contents("php://input"), true);

$stmt = $pdo->prepare("
UPDATE rows SET 
nom=?, fonction=?, contrat=?
WHERE id=?
");

$stmt->execute([
    $data['nom'],
    $data['fonction'],
    $data['contrat'],
    $data['id']
]);

echo json_encode(["success" => true]);