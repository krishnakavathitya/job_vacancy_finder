<?php
$db_file = __DIR__ . "/database.sqlite";

try {
    $pdo = new PDO("sqlite:" . $db_file);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Users table
    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )");
    
    // Jobs table
    $pdo->exec("CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_name TEXT NOT NULL,
        job_role TEXT NOT NULL,
        salary_package TEXT,
        location TEXT,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        required_technology TEXT,
        eligibility_criteria TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )");
    
    // Applications table
    $pdo->exec("CREATE TABLE IF NOT EXISTS applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        job_id INTEGER,
        full_name TEXT,
        email TEXT,
        mobile TEXT,
        resume_path TEXT,
        status TEXT DEFAULT 'applied',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (job_id) REFERENCES jobs(id)
    )");
    
    // Test Results
    $pdo->exec("CREATE TABLE IF NOT EXISTS test_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        application_id INTEGER,
        score INTEGER,
        passed BOOLEAN,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (application_id) REFERENCES applications(id)
    )");

    echo "SQLite Database initialized successfully!\n";
    
    // Add a default user
    $pass = password_hash('password123', PASSWORD_DEFAULT);
    $pdo->exec("INSERT OR IGNORE INTO users (name, email, password, role) VALUES ('Admin', 'admin@original.com', '$pass', 'admin')");
    echo "Default user created: admin@original.com / password123\n";

} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
