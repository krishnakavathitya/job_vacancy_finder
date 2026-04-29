<?php
require 'backend/config/db.php';
\ = (new Database())->getConnection();

// Update TCS to SG Highway
\->query(\"UPDATE jobs SET location='SG Highway, Ahmedabad', latitude=23.0063, longitude=72.5283 WHERE company_name='TCS'\");

// Update Infosys to Prahlad Nagar
\->query(\"UPDATE jobs SET location='Prahlad Nagar, Ahmedabad', latitude=23.0120, longitude=72.5108 WHERE company_name='Infosys'\");

// Update Wipro to Iscon
\->query(\"UPDATE jobs SET location='Iscon, Ahmedabad', latitude=23.0270, longitude=72.5065 WHERE company_name='Wipro'\");

// Update Tech Mahindra to Satellite
\->query(\"UPDATE jobs SET location='Satellite, Ahmedabad', latitude=23.0287, longitude=72.5222 WHERE company_name='Tech Mahindra'\");

// Update Mphasis to Vastrapur
\->query(\"UPDATE jobs SET location='Vastrapur, Ahmedabad', latitude=23.0350, longitude=72.5293 WHERE company_name='Mphasis'\");

// Update Google to Bandra, Mumbai
\->query(\"UPDATE jobs SET location='Bandra, Mumbai', latitude=19.0596, longitude=72.8295 WHERE company_name='Google'\");

echo 'Locations updated successfully!';
?>
