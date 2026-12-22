-- status: wait (file still uploading), new (needs approval), live, no
CREATE TABLE posts (id TEXT PRIMARY KEY, kind TEXT, source TEXT, url TEXT, embed TEXT, image TEXT, text TEXT, place TEXT, country TEXT, animal INT DEFAULT 0, trust INT DEFAULT 0, status TEXT, visitor INT DEFAULT 0, question INT, at TEXT);
CREATE INDEX posts_status ON posts (status, at);
CREATE INDEX posts_country ON posts (country, status);
CREATE TABLE editions (day TEXT, post TEXT, pos REAL, PRIMARY KEY (day, post));
CREATE TABLE reactions (post TEXT, who TEXT, face INT, day TEXT, PRIMARY KEY (post, who));
CREATE INDEX reactions_day ON reactions (day);
CREATE TABLE replies (id TEXT PRIMARY KEY, post TEXT, text TEXT, status TEXT, at TEXT);
CREATE INDEX replies_post ON replies (post, status);
