CREATE TABLE IF NOT EXISTS orders (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(180) NOT NULL,
  airline_id INT NULL,
  from_airport_id INT NULL,
  to_airport_id INT NULL,
  travel_date DATE NOT NULL,
  passengers INT NOT NULL,
  amount_cents INT NOT NULL,          
  currency CHAR(3) NOT NULL DEFAULT 'MXN',
  status ENUM('CREATED','PAID','FAILED') NOT NULL DEFAULT 'CREATED',
  payment_id VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);


