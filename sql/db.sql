-- Test sql code for the database (not really needed but I still included it here)
CREATE DATABASE IF NOT EXISTS test_db
USE test_db

DROP TABLE IF EXISTS subscribers

CREATE TABLE subscribers (
    id int AUTO_INCREMENT PRIMARY KEY,
    status ENUM("active", "inactive") DEFAULT "active",
    phone_number VARCHAR(15) UNIQUE NOT NULL 
)