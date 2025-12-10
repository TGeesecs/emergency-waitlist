const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { Pool } = require('pg'); // Import pg module

const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- DATABASE CONNECTION ---
// Configuration matches Lab 12 instructions
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'emergency_waitlist',
    password: 'xy2lbybs', 
    port: 5432,
});

// --- API ENDPOINTS ---

// 1. GET: Retrieve queue from Database
// Uses SELECT query
app.get('/api/queue', async (req, res) => {
    try {
        const client = await pool.connect(); // Connect to DB
        const result = await client.query('SELECT * FROM patients ORDER BY id ASC');
        const patients = result.rows; // Get rows from result
        
        // Calculate stats
        const urgentCount = patients.filter(p => p.priority >= 8).length;
        
        res.json({
            queue: patients,
            stats: {
                waiting: patients.length,
                urgent: urgentCount,
                avgWait: '12m'
            }
        });
        client.release(); // Release connection back to pool
    } catch (err) {
        console.error(err);
        res.status(500).send("Database Error");
    }
});

// 2. POST: Add new patient
// Uses INSERT query
app.post('/api/check-in', async (req, res) => {
    const { injury, pain } = req.body;
    const priority = parseInt(pain); // Default priority = pain

    try {
        const client = await pool.connect();
        // Uses parameterized query ($1, $2, etc) for security
        const queryText = 'INSERT INTO patients (injury, pain, priority, status) VALUES ($1, $2, $3, $4) RETURNING *';
        const result = await client.query(queryText, [injury, pain, priority, 'Waiting']);
        
        res.status(201).json({ message: 'Patient added', patient: result.rows[0] });
        client.release();
    } catch (err) {
        console.error(err);
        res.status(500).send("Database Error");
    }
});

// 3. PATCH: Update PRIORITY Only
// Uses UPDATE query
app.patch('/api/patient/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { change } = req.body; 

    try {
        const client = await pool.connect();
        
        // 1. Get current priority
        const checkRes = await client.query('SELECT priority FROM patients WHERE id = $1', [id]);
        if (checkRes.rows.length === 0) {
            client.release();
            return res.status(404).json({ error: 'Patient not found' });
        }

        // 2. Calculate new priority
        let newPrio = checkRes.rows[0].priority + change;
        if (newPrio < 0) newPrio = 0;
        if (newPrio > 20) newPrio = 20;

        // 3. Update DB
        await client.query('UPDATE patients SET priority = $1 WHERE id = $2', [newPrio, id]);
        
        res.json({ success: true });
        client.release();
    } catch (err) {
        console.error(err);
        res.status(500).send("Database Error");
    }
});

// 4. DELETE: Discharge Patient
// Uses DELETE query
app.delete('/api/patient/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    try {
        const client = await pool.connect();
        const result = await client.query('DELETE FROM patients WHERE id = $1', [id]);
        
        if (result.rowCount > 0) {
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'Patient not found' });
        }
        client.release();
    } catch (err) {
        console.error(err);
        res.status(500).send("Database Error");
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});