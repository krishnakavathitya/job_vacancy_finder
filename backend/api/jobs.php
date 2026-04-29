<?php
require_once '../config/db.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    $lat = isset($_GET['lat']) ? $_GET['lat'] : null;
    $lng = isset($_GET['lng']) ? $_GET['lng'] : null;
    $search = isset($_GET['search']) ? $_GET['search'] : null;
    
    $query = "SELECT * FROM jobs";
    $params = [];

    if ($search) {
        $query .= " WHERE job_role LIKE :search OR company_name LIKE :search OR location LIKE :search";
        $params[':search'] = "%$search%";
    }

    $stmt = $db->prepare($query);
    foreach ($params as $key => $val) {
        $stmt->bindValue($key, $val);
    }
    
    $stmt->execute();
    $jobs = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // --- Haversine Formula (accurate great-circle distance) ---
    if ($lat && $lng) {
        $lat = (float)$lat;
        $lng = (float)$lng;
        $city_coords = [
            'nikol' => ['lat' => 23.0469, 'lng' => 72.6430],
            'iscon' => ['lat' => 23.0270, 'lng' => 72.5065],
            'ahmedabad' => ['lat' => 23.0225, 'lng' => 72.5714],
            'mumbai' => ['lat' => 19.0760, 'lng' => 72.8777],
            'bangalore' => ['lat' => 12.9716, 'lng' => 77.5946],
            'hyderabad' => ['lat' => 17.3850, 'lng' => 78.4867],
            'chennai' => ['lat' => 13.0827, 'lng' => 80.2707],
            'delhi' => ['lat' => 28.7041, 'lng' => 77.1025],
            'pune' => ['lat' => 18.5204, 'lng' => 73.8567],
        ];

        foreach ($jobs as &$job) {
            $jobLat = $job['latitude'];
            $jobLng = $job['longitude'];
            
            // Fallback for missing lat/lng using location name match
            if (empty($jobLat) || empty($jobLng)) {
                $loc_lower = strtolower($job['location']);
                foreach ($city_coords as $city => $coords) {
                    if (strpos($loc_lower, $city) !== false) {
                        $jobLat = $coords['lat'];
                        $jobLng = $coords['lng'];
                        break;
                    }
                }
            }

            if (empty($jobLat) || empty($jobLng)) {
                $job['distance'] = 999999;
            } else {
                $R = 6371; // Earth radius in km
                $dLat = deg2rad((float)$jobLat - $lat);
                $dLng = deg2rad((float)$jobLng - $lng);
                $a = sin($dLat / 2) * sin($dLat / 2)
                   + cos(deg2rad($lat)) * cos(deg2rad((float)$jobLat))
                   * sin($dLng / 2) * sin($dLng / 2);
                $c = 2 * atan2(sqrt($a), sqrt(1 - $a));
                $job['distance'] = round($R * $c, 2); // km
            }
        }
        unset($job); // break reference

        // Sort nearest first
        usort($jobs, function($a, $b) {
            return $a['distance'] <=> $b['distance'];
        });

    } else {
        // Sort by latest
        usort($jobs, function($a, $b) {
            return strtotime($b['created_at']) <=> strtotime($a['created_at']);
        });
    }

    sendResponse(200, "Jobs fetched successfully", $jobs);
}

if ($method == 'POST') {
    // Admin only - Add Job
    $data = json_decode(file_get_contents("php://input"));
    
    if(!empty($data->company_name) && !empty($data->job_role)) {
        $query = "INSERT INTO jobs (company_name, job_role, salary_package, location, latitude, longitude, required_technology, eligibility_criteria) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        $stmt = $db->prepare($query);
        
        if($stmt->execute([
            $data->company_name,
            $data->job_role,
            $data->salary_package,
            $data->location,
            $data->latitude,
            $data->longitude,
            $data->required_technology,
            $data->eligibility_criteria
        ])) {
            sendResponse(201, "Job created successfully");
        } else {
            sendResponse(500, "Unable to create job");
        }
    } else {
        sendResponse(400, "Incomplete data");
    }
}
?>
