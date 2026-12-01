CREATE DATABASE IF NOT EXISTS easyshop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE easyshop;

CREATE TABLE IF NOT EXISTS users (user_id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(100) NOT NULL,email VARCHAR(150) NOT NULL UNIQUE,password_hash VARCHAR(255) NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS products (product_id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(150) NOT NULL,price DECIMAL(10,2) NOT NULL,image LONGTEXT NOT NULL,brand VARCHAR(100) NOT NULL DEFAULT 'eZyshop',category VARCHAR(50) NOT NULL,subcategory VARCHAR(50) NULL,stock INT NOT NULL DEFAULT 20,is_active TINYINT(1) NOT NULL DEFAULT 1,description TEXT NULL,color VARCHAR(50) NULL,discount INT NOT NULL DEFAULT 10,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS cart (cart_id INT AUTO_INCREMENT PRIMARY KEY,user_id INT NOT NULL,product_id INT NOT NULL,quantity INT NOT NULL DEFAULT 1,added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,UNIQUE KEY uq_user_product(user_id,product_id),CONSTRAINT fk_cart_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE,CONSTRAINT fk_cart_product FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS orders (order_id INT AUTO_INCREMENT PRIMARY KEY,user_id INT NOT NULL,total_amount DECIMAL(10,2) NOT NULL,address TEXT NOT NULL,payment_method VARCHAR(30) NOT NULL DEFAULT 'COD',status VARCHAR(30) NOT NULL DEFAULT 'Placed',created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,CONSTRAINT fk_orders_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS order_items (order_item_id INT AUTO_INCREMENT PRIMARY KEY,order_id INT NOT NULL,product_id INT NOT NULL,quantity INT NOT NULL,price DECIMAL(10,2) NOT NULL,CONSTRAINT fk_items_order FOREIGN KEY(order_id) REFERENCES orders(order_id) ON DELETE CASCADE,CONSTRAINT fk_items_product FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE);

INSERT INTO products(product_id,name,price,image,brand,category,subcategory) VALUES
(1,'Men Polo Collar T-shirt',374,'tshirt.png','SZN','Men','T-Shirts'),
(2,'Moda Rapido Saree',925,'saree.png','Moda Rapido','Women','Sarees'),
(3,'Girls Oversize Shirt',275,'ktop.png','KEESOR','Kids','Shirts'),
(4,'MABISH Dress',1262,'dress.png','MABISH','Women','Dresses'),
(5,'RARE RABBIT Formal Plain Shirt',1819,'shirt.png','RARE RABBIT','Men','Shirts'),
(6,'One Shoulder Dress',262,'kfrok.png','ER LIFE style','Kids','Dresses'),
(7,'Mesh Running Shoes',1319,'shoes.png','bacca bucci','Men','Shoes'),
(8,'Men Relaxed Fit Jeans',767,'pent.png','The Indian Garage Co','Men','Jeans'),
(9,'Girls Fisherman Sandals',435,'kshoes.png','BAESD','Kids','Shoes'),
(10,'Boys Printed T-shirt',649,'ktshirt.png','NEXT','Kids','T-Shirts'),
(11,'Women Ethnic Kurta',6299,'frok.png','HERE&NOW','Women','Kurtas'),
(12,'Block Mules',549,'heels.png','CHINRAAG','Women','Footwear'),
(13,'Printed Nightdress',549,'knight.png','KEESOR','Kids','Nightwear'),
(14,'SF Jeans',999,'mtisht.png','SF JEANS','Men','T-Shirts'),
(15,'PERCH Shirt',899,'mshirtt.png','PERCH','Men','Shirts'),
(16,'Bata Shoes',1199,'mshoess.png','Bata','Men','Shoes'),
(17,'FABRIPPLE Bottomwear',799,'mpent.png','FABRIPPLE','Men','Jeans'),
(18,'Women Rimeline',1299,'wcholi.png','Women Rimeline','Women','Dresses'),
(19,'Paramparik Textile Saree',1599,'wsaresss.png','Paramparik Textile','Women','Sarees'),
(20,'Denill Women Shoes',1099,'wshoess.png','Denill','Women','Footwear'),
(21,'Rain & Rainbow Dress',1499,'wdress.png','Rain & Rainbow','Women','Dresses'),
(22,'ASIAN Kids Shoes',699,'kbshoes.png','ASIAN','Kids','Shoes'),
(23,'Sahu Trendz Nightwear',599,'kbnight.png','Sahu Trendz','Kids','Nightwear'),
(24,'Purple United Kids Shirt',649,'kbshirt.png','Purple United Kids','Kids','Shirts')
ON DUPLICATE KEY UPDATE name=VALUES(name),price=VALUES(price),image=VALUES(image),brand=VALUES(brand),category=VALUES(category),subcategory=VALUES(subcategory);
UPDATE products SET stock=20 WHERE stock IS NULL OR stock < 0;
UPDATE products SET brand='eZyshop' WHERE brand='EasyShop';
UPDATE products SET category='Kids' WHERE category='Kids';
UPDATE products SET discount=35 WHERE product_id=20 AND brand='Denill' AND category='Women' AND subcategory='Footwear';
UPDATE products SET discount=CASE product_id WHEN 1 THEN 10 WHEN 2 THEN 15 WHEN 3 THEN 5 WHEN 4 THEN 20 WHEN 5 THEN 10 WHEN 6 THEN 15 WHEN 7 THEN 20 WHEN 8 THEN 5 WHEN 9 THEN 10 WHEN 10 THEN 15 WHEN 11 THEN 20 WHEN 12 THEN 10 WHEN 13 THEN 5 WHEN 14 THEN 15 WHEN 15 THEN 20 WHEN 16 THEN 10 WHEN 17 THEN 5 WHEN 18 THEN 15 WHEN 19 THEN 20 WHEN 20 THEN 35 WHEN 21 THEN 10 WHEN 22 THEN 15 WHEN 23 THEN 5 WHEN 24 THEN 20 ELSE discount END WHERE product_id BETWEEN 1 AND 24;
UPDATE products SET color=CASE product_id WHEN 1 THEN 'Blue' WHEN 2 THEN 'Pink' WHEN 3 THEN 'Black' WHEN 4 THEN 'Red' WHEN 5 THEN 'Green' WHEN 6 THEN 'Purple' WHEN 7 THEN 'Black' WHEN 8 THEN 'Blue' WHEN 9 THEN 'Black' WHEN 10 THEN 'Teal' WHEN 11 THEN 'Pink' WHEN 12 THEN 'Brown' WHEN 13 THEN 'Purple' WHEN 14 THEN 'Blue' WHEN 15 THEN 'Green' WHEN 16 THEN 'Black' WHEN 17 THEN 'Blue' WHEN 18 THEN 'Pink' WHEN 19 THEN 'Red' WHEN 20 THEN 'Black' WHEN 21 THEN 'Pink' WHEN 22 THEN 'Black' WHEN 23 THEN 'Teal' WHEN 24 THEN 'Green' ELSE color END WHERE product_id BETWEEN 1 AND 24;

CREATE TABLE IF NOT EXISTS categories (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(50) NOT NULL,
  subcategory VARCHAR(50) NOT NULL,
  UNIQUE KEY uq_category_subcategory(category, subcategory)
);
-- Normalize legacy Child rows before syncing category pairs so the unique
-- category/subcategory key cannot fail on Child-Shirts -> Kids-Shirts.
UPDATE products SET category='Kids' WHERE LOWER(category)='child';
INSERT IGNORE INTO categories(category,subcategory)
SELECT DISTINCT category,subcategory FROM products WHERE category IS NOT NULL AND subcategory IS NOT NULL;


CREATE TABLE IF NOT EXISTS store_banners (
  banner_id INT AUTO_INCREMENT PRIMARY KEY,
  banner_key VARCHAR(30) NOT NULL UNIQUE,
  image LONGTEXT NULL,
  eyebrow VARCHAR(100) NULL,
  title VARCHAR(200) NULL,
  text VARCHAR(300) NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
INSERT IGNORE INTO store_banners(banner_key,image,eyebrow,title,text) VALUES
('hero1','/images/easter.jpg','NEW SEASON','Big Fashion Sale','Fresh styles with up to 70% OFF'),
('hero2','/images/online.jpg','eZyshop SPECIAL','Shop More, Save More','Fresh styles • Great prices • Easy shopping'),
('hero3','/images/big.avif','BIG SALE','Fashion For Everyone','Men • Women • Kids • New arrivals'),
('offer','','LIMITED TIME OFFER','Up to 70% OFF','Fresh fashion • Easy returns • Secure shopping');


CREATE TABLE IF NOT EXISTS product_thumbnails (
  thumbnail_id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  image LONGTEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_product_thumbnail_order(product_id,display_order),
  CONSTRAINT fk_thumbnail_product FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE
);
INSERT IGNORE INTO product_thumbnails(product_id,image,display_order) VALUES
(1,'/images/thumbs/1-1.jpg',1),(1,'/images/thumbs/1-2.jpg',2),(1,'/images/thumbs/1-3.jpg',3),
(2,'/images/thumbs/2-1.jpg',1),(2,'/images/thumbs/2-2.jpg',2),(2,'/images/thumbs/2-3.jpg',3),
(3,'/images/thumbs/3-1.jpg',1),(3,'/images/thumbs/3-2.jpg',2),(3,'/images/thumbs/3-3.jpg',3),
(4,'/images/thumbs/4-1.jpg',1),(4,'/images/thumbs/4-2.jpg',2),(4,'/images/thumbs/4-3.jpg',3),
(5,'/images/thumbs/5-1.jpg',1),(5,'/images/thumbs/5-2.jpg',2),(5,'/images/thumbs/5-3.jpg',3),
(6,'/images/thumbs/6-1.jpg',1),(6,'/images/thumbs/6-2.jpg',2),(6,'/images/thumbs/6-3.jpg',3),
(7,'/images/thumbs/7-1.jpg',1),(7,'/images/thumbs/7-2.jpg',2),(7,'/images/thumbs/7-3.jpg',3),
(8,'/images/thumbs/8-1.jpg',1),(8,'/images/thumbs/8-2.jpg',2),(8,'/images/thumbs/8-3.jpg',3),
(9,'/images/thumbs/9-1.jpg',1),(9,'/images/thumbs/9-2.jpg',2),(9,'/images/thumbs/9-3.jpg',3),
(10,'/images/thumbs/10-1.jpg',1),(10,'/images/thumbs/10-2.jpg',2),(10,'/images/thumbs/10-3.jpg',3),
(11,'/images/thumbs/11-1.jpg',1),(11,'/images/thumbs/11-2.jpg',2),(11,'/images/thumbs/11-3.jpg',3),
(12,'/images/thumbs/12-1.jpg',1),(12,'/images/thumbs/12-2.jpg',2),(12,'/images/thumbs/12-3.jpg',3),
(13,'/images/thumbs/13-1.jpg',1),(13,'/images/thumbs/13-2.jpg',2),(13,'/images/thumbs/13-3.jpg',3),
(14,'/images/thumbs/14-1.jpg',1),(14,'/images/thumbs/14-2.jpg',2),(14,'/images/thumbs/14-3.jpg',3),
(15,'/images/thumbs/15-1.jpg',1),(15,'/images/thumbs/15-2.jpg',2),(15,'/images/thumbs/15-3.jpg',3),
(16,'/images/thumbs/16-1.jpg',1),(16,'/images/thumbs/16-2.jpg',2),(16,'/images/thumbs/16-3.jpg',3),
(17,'/images/thumbs/17-1.jpg',1),(17,'/images/thumbs/17-2.jpg',2),(17,'/images/thumbs/17-3.jpg',3),
(18,'/images/thumbs/18-1.jpg',1),(18,'/images/thumbs/18-2.jpg',2),(18,'/images/thumbs/18-3.jpg',3),
(19,'/images/thumbs/19-1.jpg',1),(19,'/images/thumbs/19-2.jpg',2),(19,'/images/thumbs/19-3.jpg',3),
(20,'/images/thumbs/20-1.jpg',1),(20,'/images/thumbs/20-2.jpg',2),(20,'/images/thumbs/20-3.jpg',3),
(21,'/images/thumbs/21-1.jpg',1),(21,'/images/thumbs/21-2.jpg',2),(21,'/images/thumbs/21-3.jpg',3),
(22,'/images/thumbs/22-1.jpg',1),(22,'/images/thumbs/22-2.jpg',2),(22,'/images/thumbs/22-3.jpg',3),
(23,'/images/thumbs/23-1.jpg',1),(23,'/images/thumbs/23-2.jpg',2),(23,'/images/thumbs/23-3.jpg',3),
(24,'/images/thumbs/24-1.jpg',1),(24,'/images/thumbs/24-2.jpg',2),(24,'/images/thumbs/24-3.jpg',3);

-- Customer Contact Us messages (admin can view these in Contact Messages)
CREATE TABLE IF NOT EXISTS contact_messages (
  message_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'New',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contact_created(created_at),
  INDEX idx_contact_status(status)
);
