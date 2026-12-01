-- Run this only if the server has not already created these columns.
SET @c := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='color');
SET @sql := IF(@c=0, 'ALTER TABLE products ADD COLUMN color VARCHAR(50) NULL AFTER description', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @d := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='discount');
SET @sql := IF(@d=0, 'ALTER TABLE products ADD COLUMN discount INT NOT NULL DEFAULT 10 AFTER color', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
UPDATE products SET category='Kids' WHERE category='Child';
UPDATE products SET discount=35 WHERE product_id=20 AND brand='Denill' AND category='Women' AND subcategory='Footwear';
