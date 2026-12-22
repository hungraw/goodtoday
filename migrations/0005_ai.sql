-- Whether the AI has read it, and its reason when it wasn't a plain yes.
ALTER TABLE posts ADD COLUMN checked INT DEFAULT 0;
ALTER TABLE posts ADD COLUMN why TEXT;
ALTER TABLE replies ADD COLUMN checked INT DEFAULT 0;
ALTER TABLE replies ADD COLUMN why TEXT;
