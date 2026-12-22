-- Keep the timed job cheap however many posts build up.
CREATE INDEX posts_text ON posts (lower(text));
CREATE INDEX editions_post ON editions (post);
