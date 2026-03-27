<?php
header("Content-Type: application/json");
require_once "config.php";

try {
    $nom = $_POST['nom'] ?? "";
    if (!$nom) throw new Exception("Nom obligatoire");

    $fonction = $_POST['fonction'] ?? "";
    $horaire = $_POST['horaire'] ?? "";
    $profil = $_POST['profil'] ?? "";
    $contrat = $_POST['contrat'] ?? "";
    $agence = $_POST['agence'] ?? "";
    $service_id = $_POST['service_id'] ?? null;

    $photoName = null;

    if (!empty($_FILES['photo']['name'])) {
        $photoName = time() . "_" . basename($_FILES['photo']['name']);
        move_uploaded_file($_FILES['photo']['tmp_name'], "../images/" . $photoName);
    }

    $stmt = $pdo->prepare("
        INSERT INTO employees (nom, fonction, horaire, profil, contrat, agence, service_id, photo)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");

    $stmt->execute([
        $nom,
        $fonction,
        $horaire,
        $profil,
        $contrat,
        $agence,
        $service_id,
        $photoName
    ]);

    echo json_encode(["success" => true]);

} catch (Exception $e) {
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}