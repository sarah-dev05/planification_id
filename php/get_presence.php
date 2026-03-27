<?php
header("Content-Type: application/json");

try {
    // Connexion PDO
    $pdo = new PDO(
        "mysql:host=localhost;dbname=planif_db;charset=utf8",
        "root",
        "",
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    // Récupérer la date et le service_id
    $date = $_GET['date'] ?? date('Y-m-d');
    $service_id = isset($_GET['service_id']) ? intval($_GET['service_id']) : null;

    // Requête principale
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
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}