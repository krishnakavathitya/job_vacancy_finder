<?php
header("Content-Type: application/json");
echo json_encode([
    "status" => 200,
    "message" => "Job Vacancy Finder API Server is running!",
    "endpoints" => [
        "jobs" => "/api/jobs.php",
        "auth" => "/api/auth.php",
        "apply" => "/api/apply.php",
        "test" => "/api/test.php",
        "practical" => "/api/practical.php",
        "admin" => "/api/admin.php"
    ]
]);
?>
