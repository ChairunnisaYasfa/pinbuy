CREATE DATABASE IF NOT EXISTS pinbuy
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pinbuy;

-- 1. Users table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Wishlist items table
CREATE TABLE IF NOT EXISTS wishlist_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(50) DEFAULT 'Lainnya',
  priority ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',
  estimated_price DECIMAL(15, 2) DEFAULT 0,
  image_url TEXT,
  is_purchased BOOLEAN DEFAULT FALSE,
  online_stores JSON,
  offline_stores JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_wishlist_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

-- 3. Store search cache table (24-hour TTL)
CREATE TABLE IF NOT EXISTS store_search_cache (
  id INT PRIMARY KEY AUTO_INCREMENT,
  query_key VARCHAR(255) NOT NULL,
  location_key VARCHAR(100) DEFAULT 'default',
  online_results JSON,
  offline_results JSON,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_query_location (query_key, location_key)
);
