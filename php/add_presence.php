<?php
require "config.php";

$data = json_decode(file_get_contents("php://input"), true);

$employee_id = $data['employee_id'];
$date = $data['date'];
$statut = $data['statut'];

$stmt = $pdo->prepare("
    INSERT INTO presence (employee_id, date_presence, statut)
    VALUES (?, ?, ?)
");

$stmt->execute([$employee_id, $date, $statut]);

echo json_encode(["success" => true]);