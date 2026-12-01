USE easyshop;
SET @brand_exists := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='brand');
SET @sql := IF(@brand_exists=0,'ALTER TABLE products ADD COLUMN brand VARCHAR(100) NOT NULL DEFAULT ''eZyshop'' AFTER image','SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

UPDATE products SET brand='SZN' WHERE product_id=1;
UPDATE products SET brand='Moda Rapido' WHERE product_id=2;
UPDATE products SET brand='KEESOR' WHERE product_id=3;
UPDATE products SET brand='MABISH' WHERE product_id=4;
UPDATE products SET brand='RARE RABBIT' WHERE product_id=5;
UPDATE products SET brand='ER LIFE style', category='Child', subcategory='Dresses' WHERE product_id=6;
UPDATE products SET brand='bacca bucci' WHERE product_id=7;
UPDATE products SET brand='The Indian Garage Co' WHERE product_id=8;
UPDATE products SET brand='BAESD' WHERE product_id=9;
UPDATE products SET brand='NEXT' WHERE product_id=10;
UPDATE products SET brand='HERE&NOW' WHERE product_id=11;
UPDATE products SET brand='CHINRAAG' WHERE product_id=12;
UPDATE products SET brand='KEESOR' WHERE product_id=13;
UPDATE products SET brand='SF JEANS' WHERE product_id=14;
UPDATE products SET brand='PERCH' WHERE product_id=15;
UPDATE products SET brand='Bata' WHERE product_id=16;
UPDATE products SET brand='FABRIPPLE' WHERE product_id=17;
UPDATE products SET brand='Women Rimeline' WHERE product_id=18;
UPDATE products SET brand='Paramparik Textile' WHERE product_id=19;
UPDATE products SET brand='Denill' WHERE product_id=20;
UPDATE products SET brand='Rain & Rainbow' WHERE product_id=21;
UPDATE products SET brand='ASIAN' WHERE product_id=22;
UPDATE products SET brand='Sahu Trendz' WHERE product_id=23;
UPDATE products SET brand='Purple United Kids' WHERE product_id=24;

-- Safe category repair for older eZyshop databases. This avoids the
-- Child-Shirts/Kids-Shirts duplicate-key error from older versions.
UPDATE products SET category='Kids' WHERE LOWER(TRIM(category))='child';
CREATE TABLE IF NOT EXISTS categories (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(50) NOT NULL,
  subcategory VARCHAR(50) NOT NULL,
  UNIQUE KEY uq_category_subcategory(category,subcategory)
);
DELETE FROM categories;
INSERT IGNORE INTO categories(category,subcategory)
SELECT category,subcategory FROM products
WHERE category IS NOT NULL AND TRIM(category)<>'' AND subcategory IS NOT NULL AND TRIM(subcategory)<>''
GROUP BY category,subcategory;
