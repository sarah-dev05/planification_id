<?php
header("Content-Type: application/json");
require "config.php";

try {
    $service_id = $_GET['service_id'] ?? null;
    $week_start = $_GET['date'] ?? null;

    if (!$service_id || !$week_start) {
        throw new Exception("service_id ou date manquant");
    }

    $start = new DateTime($week_start);
    $end = clone $start;
    $end->modify('+6 days');

    // 1. Récupérer les employés du service
    $stmt = $pdo->prepare("
        SELECT id, nom, fonction, profil, contrat, agence
        FROM employees
        WHERE service_id = ?
        ORDER BY nom ASC
    ");
    $stmt->execute([$service_id]);
    $employees = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 2. Pour chaque employé, récupérer ses présences de la semaine
    foreach ($employees as &$emp) {
        $stmtPres = $pdo->prepare("
            SELECT date_presence, statut
            FROM presence
            WHERE employee_id = ?
            AND date_presence BETWEEN ? AND ?
        ");
        $stmtPres->execute([
            $emp['id'],
            $start->format('Y-m-d'),
            $end->format('Y-m-d')
        ]);

        $presences = $stmtPres->fetchAll(PDO::FETCH_ASSOC);

        $emp['presence'] = [];
        foreach ($presences as $p) {
            $emp['presence'][$p['date_presence']] = $p['statut'];
        }
    }

    echo json_encode([
        "success" => true,
        "employees" => $employees
    ]);

} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>