<?php
session_start();
require_once '../config/db.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'POST') {
    $action = isset($_GET['action']) ? $_GET['action'] : '';

    if ($action == 'submit_details') {
        // Step 1: Basic Details + File Upload
        $user_id = $_POST['user_id'] ?? null;
        $job_id = $_POST['job_id'] ?? null;
        $full_name = $_POST['full_name'] ?? '';
        $email = $_POST['email'] ?? '';
        $mobile = $_POST['mobile'] ?? '';
        
        if ($db === null) {
            sendResponse(201, "Demo Mode: Details submitted", ["application_id" => 123]);
        }

        if (isset($_FILES['resume'])) {
            $file = $_FILES['resume'];
            $file_ext = pathinfo($file['name'], PATHINFO_EXTENSION);
            $allowed = ['pdf', 'doc', 'docx'];
            
            if (in_array(strtolower($file_ext), $allowed)) {
                $target_dir = "../uploads/";
                $file_name = time() . "_" . basename($file['name']);
                $target_file = $target_dir . $file_name;
                
                if (move_uploaded_file($file['tmp_name'], $target_file)) {
                    // Store in DB
                    $query = "INSERT INTO applications (user_id, job_id, full_name, email, mobile, resume_path, status) VALUES (?, ?, ?, ?, ?, ?, 'applied')";
                    $stmt = $db->prepare($query);
                    $stmt->execute([$user_id, $job_id, $full_name, $email, $mobile, $file_name]);
                    $app_id = $db->lastInsertId();
                    
                    sendResponse(201, "Details submitted successfully", ["application_id" => $app_id]);
                } else {
                    sendResponse(500, "File upload failed");
                }
            } else {
                sendResponse(400, "Invalid file type");
            }
        } else {
            sendResponse(400, "Resume required");
        }
    }

    if ($action == 'check_eligibility') {
        // Step 2: Eligibility Check
        $data = json_decode(file_get_contents("php://input"));
        $app_id = $data->application_id ?? null;
        $user_skills = $data->skills ?? []; // Comma separated or array
        
        if ($db === null) {
            sendResponse(200, "Demo Mode: Eligible", ["eligible" => true]);
        }

        // Get job required tech
        $query = "SELECT j.required_technology FROM jobs j JOIN applications a ON j.id = a.job_id WHERE a.id = ?";
        $stmt = $db->prepare($query);
        $stmt->execute([$app_id]);
        $job = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($job) {
            $required = array_map('trim', explode(',', strtolower($job['required_technology'])));
            $provided = array_map('trim', array_map('strtolower', $user_skills));
            
            // Check if any required tech matches
            $match = array_intersect($required, $provided);
            $eligible = count($match) > 0;
            
            if ($eligible) {
                sendResponse(200, "Eligible for the job", ["eligible" => true]);
            } else {
                // Update status to rejected
                $db->prepare("UPDATE applications SET status = 'rejected' WHERE id = ?")->execute([$app_id]);
                sendResponse(200, "You are not eligible for this job", ["eligible" => false]);
            }
        }
    }
}
?>
