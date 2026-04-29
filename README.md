# Job Vacancy Finder Platform

A production-ready job portal with built-in skill testing, camera proctoring, and automated hiring pipelines.

## Features
- **Geolocation**: Automatically detects your location and shows nearest jobs.
- **Authentication**: Secure registration and login for users and admins.
- **Multi-step Application**:
  1. Basic Details & Resume Upload.
  2. Skill-based Eligibility Check.
  3. Proctored Online MCQ Test (Camera & Screen Share required).
  4. Practical Coding Round.
  5. HR Round Scheduling.
- **Admin Panel**: Manage jobs and track applicant progress.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Lucide Icons, Framer Motion.
- **Backend**: Core PHP (REST API).
- **Database**: MySQL.

## Setup Instructions

### 1. Database Setup
- Open your MySQL management tool (e.g., phpMyAdmin).
- Import the database or run `init_db.php` from the terminal:
  ```bash
  php init_db.php
  ```
- Seed sample jobs:
  ```bash
  php seed_jobs.php
  ```
- **Note**: If you get "Access Denied", update your credentials in `backend/config/db.php`.

### 2. Backend Configuration
- Ensure your PHP server is running (e.g., using XAMPP Apache).
- The API is accessible at `http://localhost/job-vacancy-finder/backend/api/`.

### 3. Frontend Setup
- Navigate to the `frontend` directory:
  ```bash
  cd frontend
  ```
- Install dependencies:
  ```bash
  npm install
  ```
- Start the development server:
  ```bash
  npm run dev
  ```

## Security & Proctored Test
The proctored test uses the browser's `getUserMedia` and `getDisplayMedia` APIs to monitor the candidate. Please ensure you grant camera and screen-sharing permissions when prompted.
