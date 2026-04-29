<?php
session_start();
require_once '../config/db.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));
$action = isset($_GET['action']) ? $_GET['action'] : '';

if ($action == 'login') {
    if(!empty($data->email) && !empty($data->password)) {
        $query = "SELECT * FROM users WHERE email = ?";
        $stmt = $db->prepare($query);
        $stmt->execute([$data->email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if($user && password_verify($data->password, $user['password'])) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['role'] = $user['role'];
            
            unset($user['password']);
            sendResponse(200, "Login successful", $user);
        } else {
            sendResponse(401, "Invalid credentials");
        }
    }
}

if ($action == 'register') {
    if(!empty($data->name) && !empty($data->email) && !empty($data->password)) {
        $query = "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";
        $stmt = $db->prepare($query);
        $hashed_password = password_hash($data->password, PASSWORD_DEFAULT);
        
        try {
            $stmt->execute([$data->name, $data->email, $hashed_password, 'user']);
            sendResponse(201, "User registered successfully");
        } catch(PDOException $e) {
            sendResponse(400, "Email already exists");
        }
    }
}

if ($action == 'logout') {
    session_destroy();
    sendResponse(200, "Logged out successfully");
}
?>
