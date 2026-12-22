// Something a reader can do that is like the story. Where it only works in some countries, those are listed.
const BLOOD = { Ireland: 'https://www.giveblood.ie/', 'United Kingdom': 'https://www.blood.co.uk/', 'United States': 'https://www.redcrossblood.org/give.html/find-drive' };
const TURNS = [
  [/\b(give|donat\w+|giving) blood\b|\bblood (donors?|donations?|drive)\b/i, 'give blood near you', BLOOD],
  [/\b(blood cancer|leuka?emia|lymphoma|stem cells?|bone marrow)\b/i, 'join the stem cell register', { 'United Kingdom': 'https://www.dkms.org.uk/', 'United States': 'https://www.dkms.org/get-involved/become-a-donor' }],
  [/\b(blind (man|woman|boy|girl|people|person|runner)|sight loss|visually impaired|guide dogs?)\b/i, 'be the eyes for someone blind', 'https://www.bemyeyes.com/'],
  [/\b(pulls?|rescue[sd]?|saves?|saved) (an? |the )?(\w+ )?(child|man|woman|boy|girl|baby|motorcyclist|driver|grandmother|swimmer)\b|\bunconscious\b/i, 'learn CPR in 15 minutes', 'https://www.bhf.org.uk/how-you-can-help/how-to-save-a-life/how-to-do-cpr/learn-cpr-in-15-minutes'],
  [/\b(clean(s|ed|ing)?[- ]up|litter|recycl\w+|plastic waste)\b/i, 'join a clean-up', 'https://www.worldcleanupday.org/'],
  [/\b(potluck|spare food|food waste|feeds? (the )?(hungry|homeless|neighbou?rs))\b/i, 'share spare food nearby', 'https://olioapp.com/en/'],
  [/\b(reforest\w*|replant\w*|(plant\w*|sav\w+|restor\w+) (\w+ ){0,3}(trees?|forests?))\b/i, 'plant a tree', 'https://onetreeplanted.org/'],
  [/\b(wildlife|wild animals|species|turtles?|rewilding|langurs?|frogs?|salmon|flycatcher|insects)\b/i, 'record the wildlife near you', 'https://www.inaturalist.org/'],
  [/\b(telescope|astronomers?|galax(y|ies)|citizen scien\w+)\b/i, 'help scientists from home', 'https://www.zooniverse.org/'],
  [/\b(1\d\d|[89]\d)[- ]year[- ]old\b|, (1\d\d|[89]\d),|\b(veteran|elderly|living alone|lonely|care home|nursing home)\b/i, 'write to someone older', 'https://loveforourelders.org/letters'],
  [/\b((re)?builds? (\w+['’]?s? )?homes?|tiny homes?)\b/i, 'help build a home', 'https://www.habitat.org/volunteer'],
];
export function turn(text, country) {
  for (const [match, label, link] of TURNS) if (match.test(text ?? '')) {
    const url = typeof link === 'string' ? link : link[country];
    return url ? { label, url } : null;
  }
  return null;
}
