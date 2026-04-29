<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

class Database {
    private $db_file = __DIR__ . "/../../database.sqlite";
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO("sqlite:" . $this->db_file);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch(PDOException $exception) {
            header("Content-Type: application/json; charset=UTF-8");
            echo json_encode(["status" => 500, "message" => "Database Connection Failed: " . $exception->getMessage()]);
            exit;
        }
        return $this->conn;
    }
}

// Helper function for JSON response
function sendResponse($status, $message, $data = null) {
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode([
        "status" => $status,
        "message" => $message,
        "data" => $data
    ]);
    exit;
}
?>
