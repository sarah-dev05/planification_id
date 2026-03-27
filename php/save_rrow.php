<?php
require "config.php";

$data = json_decode(file_get_contents("php://input"), true);

$stmt = $pdo->prepare("
INSERT INTO rows 
(nom, fonction, contrat, day1, day2, day3, day4, day5, day6, day7, semaine)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
");

$stmt->execute([
    $data['nom'],
    $data['fonction'],
    $data['contrat'],
    $data['day1'],
    $data['day2'],
    $data['day3'],
    $data['day4'],
    $data['day5'],
    $data['day6'],
    $data['day7'],
    $data['semaine']
]);

echo json_encode(["success" => true]);