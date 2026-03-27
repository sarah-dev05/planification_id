<?php
header("Content-Type: application/json");
require "config.php";

try {

    if (isset($_GET['id'])) {

        $stmt = $pdo->prepare("SELECT * FROM services WHERE id = ?");
        $stmt->execute([$_GET['id']]);

        $data = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode($data);

    } else {

        $stmt = $pdo->query("SELECT * FROM services");

        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode($data);
    }

} catch (Exception $e) {

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}