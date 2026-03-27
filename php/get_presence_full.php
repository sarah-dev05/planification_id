<?php
header("Content-Type: application/json");
require_once "config.php";

try {
    $date = $_GET['date'] ?? date('Y-m-d');
    $service_id = $_GET['service_id'] ?? "";

    $sql = "
    SELECT 
        e.id,
        e.nom,
        e.fonction,
        e.horaire,
        s.nom AS service_nom,
        COALESCE(p.statut, '-') AS statut
    FROM employees e
    LEFT JOIN services s ON e.service_id = s.id
    LEFT JOIN presence p 
        ON p.employee_id = e.id 
        AND p.date_presence = ?
    ";

    $params = [$date];

    if (!empty($service_id)) {
        $sql .= " WHERE e.service_id = ?";
        $params[] = $service_id;
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));

} catch (Exception $e) {
    echo json_encode(["error" => $e->getMessage()]);
}