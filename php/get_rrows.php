<?php
require "config.php";

$semaine = $_GET['semaine'] ?? null;

if ($semaine) {
    $stmt = $pdo->prepare("SELECT * FROM rows WHERE semaine = ?");
    $stmt->execute([$semaine]);
} else {
    $stmt = $pdo->query("SELECT * FROM rows");
}

echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));