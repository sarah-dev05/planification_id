<?php
header("Content-Type: application/json");
require "config.php";

try {
    $serviceId = $_GET['service_id'] ?? null;

    if ($serviceId) {
        $stmt = $pdo->prepare("
            SELECT employees.*, services.nom AS service_nom
            FROM employees
            LEFT JOIN services ON employees.service_id = services.id
            WHERE employees.service_id = ?
            ORDER BY employees.nom ASC
        ");
        $stmt->execute([$serviceId]);
    } else {
        $stmt = $pdo->query("
            SELECT employees.*, services.nom AS service_nom
            FROM employees
            LEFT JOIN services ON employees.service_id = services.id
            ORDER BY employees.nom ASC
        ");
    }

    $employees = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($employees);

} catch (PDOException $e) {
    echo json_encode([
        "error" => "Erreur SQL : " . $e->getMessage()
    ]);
}