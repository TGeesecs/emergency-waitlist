# Hospital Triage System

A full-stack web application designed to streamline the triage process in emergency waiting rooms. This system decouples "Pain Level" from "Medical Priority," allowing medical staff to manage patient queue order independently of reported pain.

## 💻 Tech Stack

* **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
* **Backend:** Node.js, Express.js
* **Database:** PostgreSQL
* **Design System:** Custom CSS using Roboto font and a medical-grade color palette (Teal, Amber, Red).

---

## 🛠 Developer Guide: Setup & Installation

Follow these steps to run the application locally on your machine.

### 1. Prerequisites
* **Node.js** (v14 or higher)
* **PostgreSQL** (v12 or higher)
* **pgAdmin 4** (Recommended for database management)

### 2. Database Setup
Before running the server, you must configure the PostgreSQL database.

1.  Open **pgAdmin 4** (or your SQL Shell).
2.  Create a new database named `emergency_waitlist`.
3.  Open the **Query Tool** for this new database and run the following SQL script to create the required table:

```
DROP TABLE IF EXISTS patients;

CREATE TABLE patients (
    id SERIAL PRIMARY KEY,
    injury VARCHAR(255) NOT NULL,
    pain INT NOT NULL,
    priority INT NOT NULL,
    status VARCHAR(50) DEFAULT 'Waiting'
);

-- Insert dummy data for testing
INSERT INTO patients (injury, pain, priority) VALUES 
('Chest', 9, 9),
('Limbs', 7, 7),
('Skin', 3, 3);
```
### 3. Application Setup
1.Clone/Download this project folder.

2.Open your terminal in the project root directory.

3.Install the required dependencies (Express, PostgreSQL driver, Body-Parser):

```
npm install
```
Important: Open server.js and locate the database connection pool configuration. Then update the password field to match your local PostgreSQL password:

```
JavaScript

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'emergency_waitlist',
    password: 'YOUR_PASSWORD_HERE', // <--- Update this!
    port: 5432,
});
```
### 4. Running the Application
Start the Node.js server:

```
node server.js
```
Open your web browser and navigate to: http://localhost:3000

## 🏥 User Guide
The application features a single-page interface with a toggle button in the top-right corner to switch between the Patient View and the Admin View.


## 👤 For Patients (Check-In Kiosk)
The patient interface is designed to be calm and simple, using large touch targets and a wizard-style workflow.

**Step 1: Select Injury**

Tap the card that best represents your injury (e.g., Head, Chest, Limbs).

Click Next to proceed.

**Step 2: Report Pain Level**

Use the slider to indicate your current pain level from 1 (Mild) to 10 (Severe).

Visual Feedback: The slider changes color (Green → Yellow → Red) as the intensity increases.

**Step 3: Submit**

Click Submit Check-In. You will see a confirmation screen asking you to wait for a nurse.

## 👨‍⚕️ For Admins (Triage Dashboard)
The Admin Dashboard provides a real-time overview of the waiting room.

**Dashboard Features:**

**Live Stats Bar:** Shows the total number of waiting patients and how many are "Urgent" (Priority 8+).

**Sortable Filters:** Click any table header (ID, Injury, Pain, Priority) to sort the list.

Example: Click "Triage Priority" to see the most critical cases at the top.

Example: Click "Injury" to group patients by injury type.

**Managing Patients:**

Adjust Priority: Use the [+] and [-] buttons to change a patient's priority score.

**Visuals:** If a patient's priority becomes critical (8-10), their row will turn Red.

**Discharge:** Click the Discharge button to remove a patient from the queue once they have been treated.