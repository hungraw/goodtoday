-- When each source last answered, so a dead one shows up on the approval page.
CREATE TABLE checks (feed TEXT PRIMARY KEY, name TEXT, ok TEXT, error TEXT);
