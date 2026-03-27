<?php
require "config.php";

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['employee_id']) || empty($data['date'])) {
    echo json_encode(["success"=>false, "message"=>"employee_id ou date manquant"]);
    exit;
}

try {
    $stmt = $pdo->prepare("
        INSERT INTO presence (employee_id, date_presence, statut)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE statut = VALUES(statut)
    ");

    $stmt->execute([
        $data['employee_id'],
        $data['date'],
        $data['statut']
    ]);

    echo json_encode(["success"=>true]);

} catch (Exception $e) {
    echo json_encode([
        "success"=>false,
        "error"=>$e->getMessage()
    ]);
}
?>