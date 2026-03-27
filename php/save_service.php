<?php
require "config.php";

$data = json_decode(file_get_contents("php://input"), true);

$date = $data['date'];
$service_id = $data['service_id'];
$rows = $data['rows'];

foreach ($rows as $row) {

    // 1. INSERER EMPLOYE
    $stmt = $pdo->prepare("
        INSERT INTO employees (nom, prenom, profil, contrat, agence, photo)
        VALUES (?, ?, ?, ?, ?, ?)
    ");

    $stmt->execute([
        $row['nom'],
        '', // prenom optionnel
        $row['profil'],
        $row['contrat'],
        $row['agence'],
        $row['photo']
    ]);

    $employee_id = $pdo->lastInsertId();

    // 2. AFFECTATION
    $stmt = $pdo->prepare("
        INSERT INTO affectations (employee_id, service_id, fonction, equipe, date_affectation)
        VALUES (?, ?, ?, ?, ?)
    ");

    $stmt->execute([
        $employee_id,
        $service_id,
        $row['fonction'],
        $row['equipe'],
        $date
    ]);

    // 3. PRESENCE JOUR PAR JOUR
    foreach ($row['jours'] as $jour => $statut) {

        $stmt = $pdo->prepare("
            INSERT INTO presence (employee_id, date_presence, statut)
            VALUES (?, ?, ?)
        ");

        $stmt->execute([
            $employee_id,
            $jour,
            $statut
        ]);
    }
}

echo json_encode(["status" => "success"]);