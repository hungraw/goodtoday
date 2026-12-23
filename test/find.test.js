import test from 'node:test';
import assert from 'node:assert/strict';
import { isGood, isAnimal, country, caption, parseVideos, parseArticles, parseReddit, find } from '../src/find.js';
import { videoIn } from '../src/unfurl.js';
import { turn } from '../src/turn.js';
import { judgeStories } from '../src/editor.js';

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
  assert.equal(country('Coral Gardening in French Polynesia'), 'French Polynesia');
  assert.equal(country('He tells us it was lovely'), null);
  assert.ok(isAnimal('Paddleboarder rescues sheep from river bank'));
  assert.ok(!isAnimal('School community gives its biggest supporter a moment'));
});
test('caption prefers a plain sentence over a teaser, never channel boilerplate', () => {
  assert.equal(caption('Santa rappels from bridge', 'A firefighter in Guatemala City rappelled from a bridge to deliver gifts to children. \n\nFor more context'), 'A firefighter in Guatemala City rappelled from a bridge to deliver gifts to children.');
  assert.equal(caption('copy: 53,000+ wild animals have been released'), '53,000+ wild animals have been released');
  assert.equal(caption('Haaland dresses up as Santa #shorts', '"CBS Evening News" delivers the day\'s most important stories, delivering context and depth.'), 'Haaland dresses up as Santa');
});
test('a channel name after the title does not hide the description from the filter', () => {
  const [p] = parseVideos('<entry><yt:videoId>a</yt:videoId><title>Dream come true | RTÉ News</title><published>2026-12-21</published><media:description>A mother from Co Cork got a new home after a fatal attack.</media:description></entry>', ['RTÉ News', 'x', 0]);
  assert.equal(country(p.about), 'Ireland');
  assert.ok(!isGood(p.about, 0));
});
// Real markup from Good News Network and Nice News, 21 Dec 2026.
test('an article built around a reel or TikTok plays it', async () => {
  assert.equal(await videoIn('<blockquote data-instgrm-permalink="https://www.instagram.com/reel/DguQ_z1JZpz/?utm_source=ig_embed&amp;utm_campaign=loading">'), 'ig:DguQ_z1JZpz');
  assert.equal(await videoIn('<figcaption class="wp-element-caption"><a href="https://www.tiktok.com/@louisalexanderexplorer/video/7651004827434044694">William La'), 'tt:7651004827434044694');
  assert.equal(await videoIn('<a href="https://www.instagram.com/p/Dgh-9hCIJgy/?hl=en">'), null);
});
// Found in the live feed, 22 Dec 2026: bad news with a hopeful word in it, and Sunny Skyz's broken apostrophes.
test('missing out is not good news', () => assert.ok(!isGood('Families to miss out on free Christmas holiday clubs', 0)));
test('Sunny Skyz apostrophes are repaired', () => {
  const [p] = parseArticles('<item><title>Delivery Driver Stops to Sing Christmas Carol on Familyand#039;s Doorbell Camera</title><link>https://x.test/1</link><pubDate>Tue, 09 Dec 2026 10:00:00 GMT</pubDate></item>', ['Sunny Skyz', 'x', 1]);
  assert.equal(p.text, 'Delivery Driver Stops to Sing Christmas Carol on Family’s Doorbell Camera');
});
// Both links are in Good Good Good articles; only the first is the video the story is about.
test('a linked video plays only when its title matches the headline', async t => {
  const titles = { 'bp0u-O5MwoY': 'SAVAGE LANDS - Blind Architects (Official Music Video) - THIS SONG CAN HELP SAVE FORESTS', WGk524KoTTw: 'Savanna Woods Blind Audition on The Voice (Season 20) - Zombie by The Cranberries' };
  t.mock.method(globalThis, 'fetch', async u => Response.json({ title: titles[decodeURIComponent(u).slice(-11)], width: 200, height: 113 }));
  assert.equal(await videoIn('<a href="https://www.youtube.com/watch?v=bp0u-O5MwoY">', 'Thanks to Megadeth drummer, a heavy metal song is set to save forests'), 'yw:bp0u-O5MwoY');
  assert.equal(await videoIn('<a href="https://www.youtube.com/watch?v=WGk524KoTTw">', 'Mother of 6 finds new hope as FDA approves first treatment for rare muscle disease'), null);
});
// Real headlines, 22 Dec 2026. A wrong suggestion under a story is worse than none.
test('suggests something like the story, or nothing', () => {
  assert.equal(turn('NYPD officers rescue child from the Harlem River').label, 'Learn hands-only CPR');
  assert.equal(turn('53,000+ wild animals have been released back into the wild from here!').label, 'Record the wildlife near you');
  for (const t of ['Shelter dog outlives cancer prognosis by 7 years', 'Santa rappels from bridge', 'The Voice blind audition goes viral']) assert.equal(turn(t), null, t);
});
// Real answers from the AI, 22 Dec 2026: it called a story a repeat of itself, spotted a true one, and missed another.
test('a repeat must really match another story, and a yes carries its score', async () => {
  const stories = [[1, 'repeat'], [2, 'repeat'], [3, 'no'], [4, 'yes', 9], [5, 'repeat'], [6, 'yes', 7]].map(([n, verdict, score = 0]) => ({ n, verdict, score, why: '' }));
  const env = { AI: { run: async () => ({ response: JSON.stringify({ stories }) }) } };
  const got = await judgeStories(env, [{ source: 'A', text: 'A homemade jersey, a trip to a football game' }, { source: 'B', text: 'Santa travels by boat and on foot to a remote Amazon riverside community' }, { source: 'C', text: 'More than 50 workers remain trapped' }, { source: 'D', text: 'Snowplow Driver Clears 50 Miles Through Blizzard to Get Newborn Baby to Hospital' }, { source: 'E', text: 'This warehouse in Minneapolis has been turned into a village of 100 tiny homes, giving people who were homeless a place to live' }, { source: 'F', text: 'Hero Snowplow Driver Clears 50-Mile Path For Ambulance Carrying Newborn Baby' }, { source: 'G', text: 'Skipped by the AI' }], ['Meet the Santa who travels by boat to deliver gifts in the Brazilian Amazon', 'Christmas reunions have been taking place at Dublin Airport as people welcome home their loved ones']);
  assert.deepEqual(got.map(g => g?.verdict), ['yes', 'repeat', 'no', 'yes', 'yes', 'repeat', undefined]);
  assert.equal(got[3].score, 4.5);
});
// Trimmed from r/MadeMeSmile and r/UpliftingNews, 22 Dec 2026.
test('Reddit: upright videos and news links only', () => {
  const pic = (width, height) => ({ images: [{ source: { url: 'https://external-preview.redd.it/x.png', width, height } }] });
  const post = o => ({ id: '1', score: 5000, created_utc: 1797886122, permalink: '/r/x/comments/1/', ...o });
  const got = parseReddit([
    post({ title: 'Baby toucans peeking out from a tree', url: 'https://v.redd.it/lamqfb0i6z8i1', domain: 'v.redd.it', preview: pic(405, 720) }),
    post({ title: 'A sideways video', url: 'https://v.redd.it/abc', domain: 'v.redd.it', preview: pic(1920, 1080) }),
    post({ title: 'I saw that meme at the public library', url: 'https://i.redd.it/a.jpeg', domain: 'i.redd.it', post_hint: 'image', preview: pic(500, 700) }),
    post({ title: 'All 78 Ragdoll Cats Have Found Loving Families', url: 'https://www.wgal.com/article/x', domain: 'wgal.com', post_hint: 'link', preview: pic(1200, 600) }),
    post({ title: 'Too new to know', score: 45, url: 'https://v.redd.it/abd', domain: 'v.redd.it', preview: pic(405, 720) }),
  ], ['r/MadeMeSmile', 'reddit:MadeMeSmile:day', 1]);
  assert.deepEqual(got.map(p => [p.source, p.embed ?? p.url]), [['r/MadeMeSmile', 'rd:lamqfb0i6z8i1'], ['wgal.com', 'https://www.wgal.com/article/x']]);
});
test('YouTube: one bad answer does not lose the channel', async t => {
  const answers = [503, 404, 200];
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: answers.shift() }));
  let error; await find([['Reuters', 'UChqUTb7kYRX8-EiaN3XFrSQ', 0]], (s, e) => { error = e; });
  assert.equal(error, null);
});
