-- A one-way code for one person on one post, so replies can be told apart but never traced across posts.
ALTER TABLE replies ADD COLUMN who TEXT;
