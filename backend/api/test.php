<?php
session_start();
require_once '../config/db.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    $action = isset($_GET['action']) ? $_GET['action'] : '';

    if ($action == 'submit_test') {
        $app_id = $data->application_id ?? null;
        $score = $data->score ?? 0;
        
        $passed = ($score >= 75);
        $status = $passed ? 'test_passed' : 'rejected';
        
        if ($db === null) {
            sendResponse(200, "Demo Mode: Test Result Saved", ["passed" => $passed]);
        }

        $query = "INSERT INTO test_results (application_id, score, passed) VALUES (?, ?, ?)";
        $stmt = $db->prepare($query);
        $stmt->execute([$app_id, $score, $passed]);
        
        $db->prepare("UPDATE applications SET status = ? WHERE id = ?")->execute([$status, $app_id]);
        
        if ($passed) {
            sendResponse(200, "Test passed!", ["passed" => true]);
        } else {
            sendResponse(200, "You did not clear the test", ["passed" => false]);
        }
    }
}
?>
