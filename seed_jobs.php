<?php
require_once 'backend/config/db.php';

$database = new Database();
$db = $database->getConnection();

$jobs = [
    [
        'Google', 'Frontend Developer', '20LPA - 35LPA', 'Mumbai, India', 19.0760, 72.8777, 
        'React, JavaScript, HTML, CSS', 'B.Tech/BE, 2+ Years Experience'
    ],
    [
        'Microsoft', 'Backend Developer', '25LPA - 40LPA', 'Bangalore, India', 12.9716, 77.5946, 
        'PHP, Laravel, MySQL, Node.js', 'B.Tech/BE, 3+ Years Experience'
    ],
    [
        'Meta', 'Full Stack Engineer', '30LPA - 50LPA', 'Hyderabad, India', 17.3850, 78.4867, 
        'React, Node.js, PHP, MySQL', 'B.Tech/BE, 4+ Years Experience'
    ],
    [
        'Amazon', 'SDE-1', '15LPA - 25LPA', 'Chennai, India', 13.0827, 80.2707, 
        'JavaScript, React, SQL', 'Fresher/1 Year Experience'
    ]
];

foreach ($jobs as $job) {
    $query = "INSERT INTO jobs (company_name, job_role, salary_package, location, latitude, longitude, required_technology, eligibility_criteria) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
    $stmt = $db->prepare($query);
    $stmt->execute($job);
}

echo "Sample jobs added to SQLite successfully!";
?>
