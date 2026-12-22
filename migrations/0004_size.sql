-- Bytes a visitor's file takes up, so uploads stop before the free storage is full.
ALTER TABLE posts ADD COLUMN size INT DEFAULT 0;
