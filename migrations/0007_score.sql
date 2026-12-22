-- How much the AI thinks a story would lift someone's day, 1 to 5. Unused stories are read again to get one.
ALTER TABLE posts ADD COLUMN score INT;
UPDATE posts SET checked = 0 WHERE visitor = 0 AND status = 'live' AND NOT EXISTS (SELECT 1 FROM editions e WHERE e.post = posts.id);
