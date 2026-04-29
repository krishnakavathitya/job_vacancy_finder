<?php
session_start();
require_once '../config/db.php';

// Simple middleware check (In a real app, verify user role)
// if (!isset($_SESSION['role']) || $_SESSION['role'] !== 'admin') {
//     sendResponse(403, "Access denied");
// }

$database = new Database();
$db = $database->getConnection();

$action = $_GET['action'] ?? '';

if ($action == 'get_applicants') {
    $query = "SELECT a.*, j.job_role FROM applications a JOIN jobs j ON a.job_id = j.id ORDER BY a.created_at DESC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $applicants = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    sendResponse(200, "Applicants fetched", $applicants);
}

if ($action == 'update_status') {
    $data = json_decode(file_get_contents("php://input"));
    $app_id = $data->application_id ?? null;
    $status = $data->status ?? '';
    
    if ($app_id && $status) {
        $db->prepare("UPDATE applications SET status = ? WHERE id = ?")->execute([$status, $app_id]);
        sendResponse(200, "Status updated");
    }
}
?>
