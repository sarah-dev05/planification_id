<?php
require "config.php";

$method = $_SERVER['REQUEST_METHOD'];

switch($method){

    case "GET":
        $stmt = $pdo->query("SELECT * FROM planning");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case "POST":
        $data = json_decode(file_get_contents("php://input"), true);

        $stmt = $pdo->prepare("INSERT INTO planning (nom, date, debut, fin, service) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([
            $data['nom'],
            $data['date'],
            $data['debut'],
            $data['fin'],
            $data['service']
        ]);

        echo json_encode(["success" => true]);
        break;
}
?>