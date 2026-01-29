CREATE DATABASE IF NOT EXISTS crm_db;
USE crm_db;

CREATE TABLE interactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hcp_name VARCHAR(255) NOT NULL,
    interaction_type VARCHAR(100),
    summary TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);