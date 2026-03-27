<?php
header("Content-Type: application/json");
require_once "config.php";

try {
    if (empty($_POST['id'])) {
        throw new Exception("ID manquant");
    }

    $id = $_POST['id'];
    $nom = $_POST['nom'] ?? "";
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

    if ($photoName) {
        $sql = "UPDATE employees 
                SET nom=?, fonction=?, horaire=?, profil=?, contrat=?, agence=?, service_id=?, photo=? 
                WHERE id=?";
        $params = [$nom, $fonction, $horaire, $profil, $contrat, $agence, $service_id, $photoName, $id];
    } else {
        $sql = "UPDATE employees 
                SET nom=?, fonction=?, horaire=?, profil=?, contrat=?, agence=?, service_id=? 
                WHERE id=?";
        $params = [$nom, $fonction, $horaire, $profil, $contrat, $agence, $service_id, $id];
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    echo json_encode(["success" => true]);

} catch (Exception $e) {
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}