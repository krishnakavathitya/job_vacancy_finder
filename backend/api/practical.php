<?php
session_start();
require_once '../config/db.php';

$database = new Database();
$db = $database->getConnection();

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    $app_id = $data->application_id ?? null;
    $all_correct = $data->all_correct ?? false;
    
    if ($db === null) {
        sendResponse(200, "Demo Mode: Practical round cleared!", ["passed" => true]);
    }

    $status = $all_correct ? 'practical_passed' : 'rejected';
    
    $db->prepare("UPDATE applications SET status = ? WHERE id = ?")->execute([$status, $app_id]);
    
    if ($all_correct) {
        sendResponse(200, "Practical round cleared!", ["passed" => true]);
    } else {
        sendResponse(200, "Practical round not cleared", ["passed" => false]);
    }
}
?>
