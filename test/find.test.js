import test from 'node:test';
import assert from 'node:assert/strict';
import { isGood, isAnimal, country, caption, parseVideos } from '../src/find.js';

// Real titles from the feeds, 22 Dec 2026, sorted by hand.
test('general news: keeps the good, drops the grim', () => {
  for (const t of ['People raise $170k for elderly delivery driver.', 'Airman surprises sons with heartwarming Christmas homecoming', '10-year-old becomes Morgan State’s youngest donor, gets surprise pre-admission', 'World War II veteran Dominick Critelli, 105, performed "The Star-Spangled Banner"', 'Santa rappels from bridge to give Guatemalan kids gifts'])
    assert.ok(isGood(t, 0), t);
  for (const t of ['4-month-old baby mauled by pet raccoon at daycare', 'Judge\'s emotional speech to man who served 16 years for a murder he didn\'t commit', 'Thailand rescues 240 migrants off Krabi as police probe human trafficking', 'Aussie fashion retailer Cue will shut down for good with remaining staff set to lose their jobs', '\'Avengers: Doomsday\' sets box office records', 'Holiday air travel rush begins'])
    assert.ok(!isGood(t, 0), t);
});
test('even good-news sources are blocked on cruelty and adverts', () => {
  assert.ok(!isGood('Woman Witnesses Man Dragging His Dog And Steps In', 1));
  assert.ok(!isGood('Your donations save lives.', 1));
  assert.ok(isGood('School community gives its biggest supporter a moment in the spotlight', 1));
});
test('country and animals', () => {
  assert.equal(country('A firefighter in Guatemala City rappelled from a bridge'), 'Guatemala');
  assert.equal(country('Someone in Da Nang'), 'Vietnam');
  assert.equal(country('Leeds'), 'United Kingdom');
  assert.equal(country('He tells us it was lovely'), null);
  assert.ok(isAnimal('Paddleboarder rescues sheep from river bank'));
  assert.ok(!isAnimal('School community gives its biggest supporter a moment'));
});
test('caption prefers a plain sentence over a teaser, never channel boilerplate', () => {
  assert.equal(caption('Santa rappels from bridge', 'A firefighter in Guatemala City rappelled from a bridge to deliver gifts to children. \n\nFor more context'), 'A firefighter in Guatemala City rappelled from a bridge to deliver gifts to children.');
  assert.equal(caption('Haaland dresses up as Santa #shorts', '"CBS Evening News" delivers the day\'s most important stories, delivering context and depth.'), 'Haaland dresses up as Santa');
});
test('a channel name after the title does not hide the description from the filter', () => {
  const [p] = parseVideos('<entry><yt:videoId>a</yt:videoId><title>Dream come true | RTÉ News</title><published>2026-12-21</published><media:description>A mother from Co Cork got a new home after a fatal attack.</media:description></entry>', ['RTÉ News', 'x', 0]);
  assert.equal(country(p.about), 'Ireland');
  assert.ok(!isGood(p.about, 0));
});
