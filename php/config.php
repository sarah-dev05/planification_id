<?php
header("Content-Type: application/json");

$host = "127.0.0.1";
$port = "3306";
$dbname = "planif_db";
$username = "root";
$password = "";

try {
    $pdo = new PDO(
        "mysql:host=$host;port=$port;dbname=$dbname;charset=utf8",
        $username,
        $password
    );

    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Compatibilité avec tes anciens fichiers
    $conn = $pdo;

} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "message" => "Erreur connexion : " . $e->getMessage()
    ]);
    exit;
}
?>