-- Runs once, on an empty MySQL data directory.
-- A separate test schema keeps the demo data intact, and the application user
-- gets grants on both. Neither database is reachable from outside the compose
-- network except through the published port on this machine.
CREATE DATABASE IF NOT EXISTS neri CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
CREATE DATABASE IF NOT EXISTS neri_test CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
GRANT ALL PRIVILEGES ON neri.* TO 'neri'@'%';
GRANT ALL PRIVILEGES ON neri_test.* TO 'neri'@'%';
FLUSH PRIVILEGES;
