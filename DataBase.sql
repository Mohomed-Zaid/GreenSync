-- GreenSync Database Schema
-- Sri Lanka's Smart Energy & Water Tracker

-- Drop existing database to clear all previous data
DROP DATABASE IF EXISTS greensync;
CREATE DATABASE greensync;
USE greensync;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  district VARCHAR(50) NOT NULL,
  household_size INT DEFAULT 1,
  electricity_provider ENUM('CEB', 'LECO') DEFAULT 'CEB',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Electricity Consumption Table
CREATE TABLE IF NOT EXISTS electricity_consumption (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  month DATE NOT NULL,
  units_consumed DECIMAL(10, 2) NOT NULL,
  bill_amount DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_month (user_id, month)
);

-- Water Consumption Table
CREATE TABLE IF NOT EXISTS water_consumption (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  month DATE NOT NULL,
  cubic_meters_consumed DECIMAL(10, 2) NOT NULL,
  bill_amount DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_month (user_id, month)
);

-- CEB Electricity Tariff Rates (2024)
CREATE TABLE IF NOT EXISTS ceb_tariff (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category VARCHAR(50) NOT NULL,
  min_units INT NOT NULL,
  max_units INT,
  rate_per_unit DECIMAL(10, 4) NOT NULL,
  fixed_charge DECIMAL(10, 2) DEFAULT 0,
  effective_from DATE NOT NULL
);

-- LECO Electricity Tariff Rates (2024)
CREATE TABLE IF NOT EXISTS leco_tariff (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category VARCHAR(50) NOT NULL,
  min_units INT NOT NULL,
  max_units INT,
  rate_per_unit DECIMAL(10, 4) NOT NULL,
  fixed_charge DECIMAL(10, 2) DEFAULT 0,
  effective_from DATE NOT NULL
);

-- NWSDB Water Tariff Rates (2024)
CREATE TABLE IF NOT EXISTS nwsdb_tariff (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category VARCHAR(50) NOT NULL,
  min_cubic_meters INT NOT NULL,
  max_cubic_meters INT,
  rate_per_cubic_meter DECIMAL(10, 4) NOT NULL,
  fixed_charge DECIMAL(10, 2) DEFAULT 0,
  effective_from DATE NOT NULL
);

-- Energy Efficiency Scores
CREATE TABLE IF NOT EXISTS efficiency_scores (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  month DATE NOT NULL,
  electricity_score INT DEFAULT 0,
  water_score INT DEFAULT 0,
  overall_score INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_month (user_id, month)
);

-- Insert CEB Tariff Data (Domestic - D-2025/06 rates)
-- Based on official CEB rates: 0-60 units @ 12.75, 61-90 @ 18.50, 91-120 @ 24.00, 121+ @ 41.00
-- Fixed charge: LKR 1,500.00 per month
INSERT INTO ceb_tariff (category, min_units, max_units, rate_per_unit, fixed_charge, effective_from) VALUES
('Domestic', 0, 60, 12.75, 1500.00, '2025-01-01'),
('Domestic', 61, 90, 18.50, 0, '2025-01-01'),
('Domestic', 91, 120, 24.00, 0, '2025-01-01'),
('Domestic', 121, NULL, 41.00, 0, '2025-01-01');

-- Insert LECO Tariff Data (Similar structure to CEB - D-2025/06)
INSERT INTO leco_tariff (category, min_units, max_units, rate_per_unit, fixed_charge, effective_from) VALUES
('Domestic', 0, 60, 12.75, 1500.00, '2025-01-01'),
('Domestic', 61, 90, 18.50, 0, '2025-01-01'),
('Domestic', 91, 120, 24.00, 0, '2025-01-01'),
('Domestic', 121, NULL, 41.00, 0, '2025-01-01');

-- Insert NWSDB Water Tariff Data (2024 rates)
INSERT INTO nwsdb_tariff (category, min_cubic_meters, max_cubic_meters, rate_per_cubic_meter, fixed_charge, effective_from) VALUES
('Domestic', 0, 10, 25.00, 100, '2024-01-01'),
('Domestic', 11, 20, 45.00, 100, '2024-01-01'),
('Domestic', 21, 30, 65.00, 100, '2024-01-01'),
('Domestic', 31, 40, 90.00, 100, '2024-01-01'),
('Domestic', 41, NULL, 110.00, 100, '2024-01-01');

-- Create indexes for better performance
CREATE INDEX idx_user_month ON electricity_consumption(user_id, month);
CREATE INDEX idx_user_month_water ON water_consumption(user_id, month);
CREATE INDEX idx_district ON users(district);


USE greensync;
SHOW TABLES;