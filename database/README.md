# Ruai Family Hospital — Database Setup Guide

Because the Django backend uses `managed = False` models to connect to an existing MySQL database, schema updates are tracked here as numbered `.sql` scripts.

## Setup & Import Order

1. Start **Apache** and **MySQL** in XAMPP.
2. Open **phpMyAdmin** (`http://localhost/phpmyadmin`).
3. Create a new database named **`ruai_family_hospital`** (collation: `utf8mb4_general_ci`).
4. Select `ruai_family_hospital`, go to the **Import** tab, and run the SQL files **in numerical order**:
   - `01_initial_schema.sql` — Base database schema and core tables.
   - `02_career_opportunities.sql` — Adds the `career_opportunities` table and sample job/internship listings.

## Local MySQL Port Note

- XAMPP's default MySQL port is **`3306`** (some local setups use **`3307`**).
- Make sure `DB_PORT` in your local `backend/.env` matches the port displayed next to **MySQL** in your XAMPP Control Panel.