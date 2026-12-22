// Something a reader can do that is like the story. Most readers are American, so local links are to US groups.
const TURNS = [
  [/\b(give|donat\w+|giving) blood\b|\bblood (donors?|donations?|drive)\b/i, 'heart', 'Give blood near you', 'https://www.redcrossblood.org/give.html/find-drive'],
  [/\b(blood cancer|leuka?emia|lymphoma|stem cells?|bone marrow)\b/i, 'heart', 'Join the stem cell register', 'https://www.dkms.org/get-involved/become-a-donor'],
  [/\b(blind (man|woman|boy|girl|people|person|runner)|sight loss|visually impaired|guide dogs?)\b/i, 'eye', 'Be the eyes for someone blind', 'https://www.bemyeyes.com/be-my-eyes-volunteer-hub/'],
  [/\b(pulls?|rescue[sd]?|saves?|saved) (an? |the )?(\w+ )?(child|man|woman|boy|girl|baby|motorcyclist|driver|grandmother|swimmer)\b|\bunconscious\b/i, 'heart', 'Learn hands-only CPR', 'https://cpr.heart.org/en/cpr-courses-and-kits/hands-only-cpr'],
  [/\b(clean(s|ed|ing)?[- ]up|litter|recycl\w+|plastic waste)\b/i, 'bag', 'Join a local clean-up', 'https://kab.org/individual-action/volunteer/'],
  [/\b(potluck|spare food|food waste|feeds? (the )?(hungry|homeless|neighbou?rs))\b/i, 'bowl', 'Volunteer at a food bank', 'https://www.feedingamerica.org/take-action/volunteer'],
  [/\b(reforest\w*|replant\w*|(plant\w*|sav\w+|restor\w+) (\w+ ){0,3}(trees?|forests?))\b/i, 'leaf', 'Donate a tree', 'https://onetreeplanted.org/'],
  [/\b(wildlife|wild animals|species|turtles?|rewilding|langurs?|frogs?|salmon|flycatcher|insects)\b/i, 'leaf', 'Record the wildlife near you', 'https://www.inaturalist.org/'],
  [/\b(telescope|astronomers?|galax(y|ies)|citizen scien\w+)\b/i, 'star', 'Help scientists from home', 'https://www.zooniverse.org/'],
  [/\b(1\d\d|[89]\d)[- ]year[- ]old\b|, (1\d\d|[89]\d),|\b(veteran|elderly|living alone|lonely|care home|nursing home)\b/i, 'pen', 'Write to someone older', 'https://loveforourelders.org/letters'],
  [/\b((re)?builds? (\w+['’]?s? )?homes?|tiny homes?)\b/i, 'house', 'Help build a home', 'https://www.habitat.org/volunteer'],
];
export function turn(text) {
  const t = TURNS.find(([match]) => match.test(text ?? ''));
  return t ? { icon: t[1], label: t[2], url: t[3] } : null;
}
