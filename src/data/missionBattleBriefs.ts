export type MissionSteal = {
  target?: string;
  gear?: readonly string[];
  skills?: readonly string[];
  reserve?: { equipped: string; item: string };
};

export type MissionBattleBrief = {
  law?: string;
  warnings?: readonly string[];
  steals?: readonly MissionSteal[];
};

// Cross-verified against Terence Quest/Mechanics Guides (#27277/#26262), jmirk Thieves' Guild (#27821),
// Emperor-Justinian-I unit tables (#33337), Crono09 Gameplay Guide (#62342), Nyst Stealing Guide (#25875),
// Dark_Vortex Walkthrough (#33671), and Tio Laws FAQ (#25792).
// Target is omitted whenever sources list an item mission-wide without confirming the individual carrier.

export const MISSION_BATTLE_BRIEFS: Readonly<Partial<Record<number | string, MissionBattleBrief>>> = {
  0: {
    law: "Fixed Law: Items are forbidden in this opening fight.",
  },
  6: {
    steals: [
      { target: "Hunter", gear: ["Wygar", "Hunt Bow"] },
      { target: "Defender", reserve: { equipped: "Predator", item: "Arch Sword" } },
      { target: "Ninja", gear: ["Murasame", "Ninja Gear"] },
    ],
  },
  9: {
    steals: [
      { target: "Thief (Zorlin Shape)", reserve: { equipped: "Zorlin Shape", item: "Cinquedea" } },
      { target: "Thief (Scramasax)", skills: ["Steal: Helm", "Steal: Shield"] },
      { target: "Sniper", gear: ["Minerva Plate"] },
    ],
  },
  10: {
    steals: [
      { target: "Babus (Runeseeker)", gear: ["Lotus Mace", "Aegis Shield", "Mirage Vest"] },
      { target: "Alchemist", gear: ["Mandragora"], reserve: { equipped: "Mandragora", item: "Cactus Stick" } },
      { target: "Gunner", skills: ["Stopshot"] },
    ],
  },
  12: {
    law: "Jagd Dorsa: No Laws apply and Law Cards cannot be used.",
    warnings: [
      "Jagd battle (no fleeing): revive every knocked-out ally before the last enemy falls or that clan member is lost permanently.",
    ],
    steals: [
      { target: "Blue Mage", gear: ["Harpe", "Mirage Vest"], reserve: { equipped: "Harpe", item: "Tulwar" } },
      { target: "Ninja", gear: ["Petalchaser", "Kikuichimonji", "Dark Gear", "Genji Armlets"] },
      { target: "Assassin", gear: ["Petalchaser", "Wygar"] },
    ],
  },
  13: {
    steals: [
      { target: "Red Mage", gear: ["Rubber Suit"], reserve: { equipped: "Djinn Flyssa", item: "Gupti Aga" } },
      { target: "Paladin", gear: ["Vigilante"] },
      { target: "Time Mage", skills: ["Quicken", "Reflect"] },
    ],
  },
  14: {
    steals: [
      { target: "Alchemist", gear: ["Morning Star"], reserve: { equipped: "Morning Star", item: "Zeus Mace" } },
      { target: "Time Mage", gear: ["Thor Rod"] },
    ],
  },
  15: {
    warnings: [
      "Two back-to-back battles with no menu break: Battle 2 is Marche SOLO against Babus and the 8 Exodus Fruits — equip Steal abilities on Marche beforehand if you want Babus's gear.",
    ],
    steals: [
      { target: "Battle 1 · Templar (Dragon Whisker)", gear: ["Genji Armor", "Dragon Whisker"] },
      { target: "Battle 1 · Templar (Trident)", gear: ["Trident", "Dragon Mail"] },
      { target: "Battle 1 · Paladin", gear: ["Carabini Mail", "Ragnarok"] },
      { target: "Battle 1 · Mog Knight (Shadow Blade)", gear: ["Carabini Mail"] },
      { target: "Battle 1 · Mog Knight (Atmos Blade)", skills: ["Mog Shield", "Mog Aid"] },
      { target: "Battle 2 · Babus (Solo Marche)", gear: ["Lordly Robe", "Lotus Mace"] },
    ],
  },
  16: {
    warnings: [
      "The Thief holding Sword Breaker wears Maintenance (blocks equipment theft), so use Steal: Ability to learn Steal: Weapon directly from either Thief.",
    ],
    steals: [
      { target: "Thief", skills: ["Steal: Weapon", "Steal: Armor", "Steal: Access."] },
      { target: "Thief (Rondell Dagger)", gear: ["Wygar"] },
      { target: "Fighter (Ogun Blade)", reserve: { equipped: "Ogun Blade", item: "Adaman Blade" } },
    ],
  },
  17: {
    steals: [
      { target: "Soldier (Hardedge)", gear: ["Hardedge", "Mirror Mail"], skills: ["Provoke"] },
      { target: "Soldier (Diamond Sword)", gear: ["Diamond Sword", "Wygar"], skills: ["Speedbreak"] },
      { target: "White Monk", gear: ["Godhand"] },
      { target: "Bishop", gear: ["Spring Staff"], reserve: { equipped: "Spring Staff", item: "Cheer Staff" } },
      { target: "Defender", gear: ["Carabini Mail"], reserve: { equipped: "Ragnarok", item: "Arch Sword" } },
      { target: "Gladiator", gear: ["Venus Blade"] },
      { target: "Dragoon", gear: ["Dragon Whisker", "Dragon Mail"] },
    ],
  },
  18: {
    law: "Battle 1 has a special law banning Omega — Llednar triggers a Red Card after roughly two rounds, ending Battle 1 early.",
    warnings: [
      "Battle 1 deploys Marche plus 5 clan members (6 units total), and Battle 2 immediately follows against Mateus and four Vampires. Steal from Llednar quickly before his Red Card ends Battle 1.",
    ],
    steals: [
      { target: "Battle 1 · Llednar (Biskmatar)", gear: ["Bangaa Helm", "Maximillian", "Save the Queen"] },
      { target: "Battle 1 · Templar", gear: ["Kain's Lance", "Dragon Mail"] },
    ],
  },
  19: {
    steals: [
      { target: "Elementalist", gear: ["Ribbon", "Rubber Suit", "Joyeuse"] },
      { target: "Assassin", gear: ["Masamune", "Genji Armlets", "Ninja Gear"] },
      { target: "Red Mage", gear: ["Madu", "Brint Set"] },
      { target: "Sniper", gear: ["Nike Bow", "Bone Plate"] },
      { target: "White Mage", gear: ["Mirage Vest"], skills: ["Full-Life", "Curaga"] },
      { target: "Summoner", gear: ["Cheer Staff"] },
    ],
  },
  20: {
    warnings: [
      "Two back-to-back battles: Battle 2 is Marche SOLO surviving five turns against invincible Llednar — equip Steal skills on Marche beforehand if you still need his gear.",
    ],
    steals: [
      { target: "Battle 1 · Mog Knight", gear: ["Pearl Blade"], reserve: { equipped: "Pearl Blade", item: "Materia Blade" } },
      { target: "Battle 1 · Alchemist", gear: ["Life Crosier"], reserve: { equipped: "Life Crosier", item: "Scorpion Tail" } },
      { target: "Battle 1 · Gladiator", gear: ["Venus Blade"] },
      { target: "Battle 2 · Llednar (Solo Marche)", gear: ["Bangaa Helm", "Maximillian", "Save the Queen"] },
    ],
  },
  21: {
    steals: [
      { target: "Animist", reserve: { equipped: "Black Quena", item: "Heal Chime" }, skills: ["Friend"] },
      { target: "Blue Mage", gear: ["Harpe", "Mirage Vest"] },
      { target: "Juggler", gear: ["Orichalcum", "Bone Plate"] },
      { target: "Sage", gear: ["Scorpion Tail"] },
      { target: "Mog Knight", skills: ["Mog Shield", "Mog Aid"] },
    ],
  },
  23: {
    warnings: [
      "Defeating Ritz ends the battle immediately — strip Silver Coat, Nirvana Staff, Rubber Suit, Madus, Ribbons, and Shara's gear BEFORE knocking Ritz out.",
    ],
    steals: [
      { target: "Summoner", gear: ["Silver Coat", "Nirvana Staff"] },
      { target: "Assassin", gear: ["Rubber Suit", "Max's Oathbow"] },
      { target: "Ritz (Red Mage)", gear: ["Ribbon", "Femme Fatale", "Brint Set"] },
      { target: "Shara (Sniper)", gear: ["Ribbon", "Seventh Heaven", "Galmia Set"] },
      { target: "Elementalist & Fencer", gear: ["Madu"] },
    ],
  },
  24: {
    law: "Three consecutive finale fights; during Battle 3 the final boss changes active Laws mid-battle, so re-check Laws before every move.",
    warnings: [
      "Items stolen during #024 Royal Valley are NOT kept on your cleared save file. Focus on winning all three fights rather than stealing.",
    ],
  },
  26: {
    steals: [
      { target: "Thief", gear: ["Sword Breaker"] },
      { target: "Big Gabbana (Mog Knight)", reserve: { equipped: "Air Blade", item: "Ogun Blade" } },
    ],
  },
  27: {
    warnings: [
      "Defeating Diaghilev ends the battle — steal Steal: Weapon from the Thief and let Diaghilev re-equip his hidden Morning Star before finishing him.",
    ],
    steals: [
      { target: "Thief", skills: ["Steal: Weapon", "Steal: Armor"] },
      { target: "Diaghilev (Alchemist)", reserve: { equipped: "Energy Mace", item: "Morning Star" } },
    ],
  },
  28: {
    warnings: [
      "Defeating Kanan ends the battle — steal Kain's Lance before knocking him out if you want Lifebreak early.",
    ],
    steals: [
      { target: "Kanan (Templar)", gear: ["Kain's Lance"] },
      { target: "Summoner", gear: ["Thunder Robe"] },
    ],
  },
  29: {
    law: "Jagd Helje: No Laws apply and Law Cards cannot be used.",
    warnings: [
      "Jagd battle (no fleeing): revive every knocked-out ally before defeating Rayne or they are lost permanently.",
      "Defeating Rayne ends the fight immediately — strip the Gunner's hidden Bindsnipe and the Sniper's Hades Bow BEFORE knocking Rayne out.",
    ],
    steals: [
      { target: "Gunner", gear: ["Peacemaker"], reserve: { equipped: "Peacemaker", item: "Bindsnipe" } },
      { target: "Rayne (Assassin)", gear: ["Petalchaser"] },
      { target: "Sniper", gear: ["Hades Bow"] },
      { target: "Red Mage", gear: ["Minerva Plate"] },
    ],
  },
  30: {
    law: "Jagd Ahli: No Laws apply and Law Cards cannot be used.",
    warnings: [
      "Jagd battle (no fleeing): revive every knocked-out ally before defeating Lodion or they are lost permanently.",
    ],
    steals: [
      { target: "Lodion (Illusionist)", gear: ["Thor Rod", "Thunder Robe"] },
      { target: "Assassin", gear: ["Murasame"] },
    ],
  },
  40: {
    law: "Fixed Tourney Law: Law Cards are forbidden (no daily Laws apply).",
    steals: [
      { target: "Paladin", gear: ["Lohengrin"] },
      { target: "Defender", gear: ["Ragnarok", "Bracers"] },
      { target: "Sage", gear: ["Druid Mace"] },
    ],
  },
  41: {
    law: "Fixed Tourney Laws: Law Cards AND NoClr Magic are forbidden — ONLY White, Black, Blue, and Red Magic are legal (regular Fight attacks and Steal break the law!).",
  },
  42: {
    law: "Fixed Tourney Laws: Law Cards AND Target All are forbidden (map-wide spells like Phantasm Skill, Summons, and Totemas break the law).",
    steals: [
      { target: "Archer", gear: ["Artemis Bow", "Minerva Plate"] },
      { target: "Gladiator", gear: ["Icebrand", "Ninja Gear", "Bracers"] },
      { target: "White Mage", gear: ["White Robe"] },
    ],
  },
  43: {
    law: "Fixed Tourney Law on Clan League Final: Law Cards are forbidden (the four qualifier battles use normal daily Laws).",
    steals: [
      { target: "Sniper (Villi) & squad (repeatable)", gear: ["Twin Bow", "Minerva Plate", "Ninja Gear", "Bracers"] },
    ],
  },
  45: {
    warnings: [
      "Destroying both Magic Devices ends the battle immediately. To steal Gelato's hidden Chill Rod, leave at least one Magic Device standing, steal his Sleet Rod, wait for his turn to re-equip Chill Rod, and steal it.",
    ],
    steals: [
      { target: "Gelato (Black Mage)", gear: ["Sleet Rod"], reserve: { equipped: "Sleet Rod", item: "Chill Rod" } },
    ],
  },
  53: {
    steals: [
      { target: "Gunner", gear: ["Outsider"], reserve: { equipped: "Outsider", item: "Calling Gun" } },
      { target: "Archer", gear: ["Cachusha"] },
      { target: "Hunter & Thief", skills: ["Addle", "Steal: Helm", "Speedbreak"] },
    ],
  },
  56: {
    steals: [
      { target: "Defender", gear: ["Carabini Mail", "Lohengrin"] },
      { target: "Time Mage", gear: ["Stardust Rod"] },
      { target: "Sniper", gear: ["Hunt Bow"] },
    ],
  },
  57: {
    steals: [
      { target: "Templar (Save the Queen) · repeatable", gear: ["Save the Queen", "Diamond Armor", "Diamond Helm"] },
      { target: "Templar (Kain's Lance) · repeatable", gear: ["Kain's Lance", "Diamond Armor", "Diamond Helm"] },
      { target: "Defender · repeatable", gear: ["Aegis Shield", "El Cid Sword", "Bracers"] },
    ],
  },
  59: {
    steals: [
      { target: "Thieves (x2)", gear: ["Thief Armlets", "Dark Gear"] },
    ],
  },
  60: {
    steals: [
      { target: "Assassin", gear: ["Genji Shield"] },
      { target: "Paladin", gear: ["Aegis Shield", "Carabini Mail"], reserve: { equipped: "Vigilante", item: "Save the Queen" } },
      { target: "Dragoon", gear: ["Kain's Lance"] },
    ],
  },
  61: {
    law: "Jagd Dorsa: No Laws apply and Law Cards cannot be used.",
    warnings: [
      "Jagd battle (no fleeing): revive every knocked-out ally before the last enemy falls or that clan member is lost permanently.",
    ],
    steals: [
      { target: "Gunner", gear: ["Longbarrel"] },
      { target: "Black Mage", gear: ["Chill Rod"] },
      { target: "Blue Mage", gear: ["Harpe"] },
      { target: "Ninja", gear: ["Petalchaser", "Bracers"] },
      { target: "Thief", gear: ["Thief Armlets"] },
    ],
  },
  64: {
    steals: [
      { target: "Elementalist", gear: ["Silver Rapier"] },
      { target: "White Mage", gear: ["Snake Staff"] },
      { target: "Time Mage", gear: ["Stardust Rod", "Black Robe"] },
      { target: "Black Mage", gear: ["Flame Rod", "Black Hat"] },
    ],
  },
  66: {
    steals: [
      { target: "Dragoon (Restorer)", gear: ["Genji Armor", "Genji Shield"] },
      { target: "Dragoon (Trident)", gear: ["Trident", "Dragon Mail"] },
    ],
  },
  69: {
    steals: [
      { target: "Warose (Thief)", skills: ["Steal: Helm"] },
    ],
  },
  70: {
    steals: [
      { target: "Raven (Paladin)", gear: ["Diamond Sword", "Opal Armor", "Opal Shield"] },
      { target: "Black Mage", gear: ["Thunder Robe"] },
    ],
  },
  71: {
    steals: [
      { target: "Hejaat (Red Mage)", gear: ["Madu", "Minerva Plate"] },
      { target: "Batalise (White Mage)", gear: ["White Robe", "Fortune Ring"] },
    ],
  },
  72: {
    steals: [
      { target: "Black Mage", gear: ["Angel Ring"] },
      { target: "Sniper", gear: ["Hades Bow", "Bracers"] },
    ],
  },
  76: {
    steals: [
      { target: "Mog Knight", skills: ["Steal: Weapon", "Mog Aid"] },
    ],
  },
  81: {
    warnings: [
      "Defeating Grissom ends the battle immediately — steal the Defender's Arch Sword and Grissom's Diamond Sword before finishing him.",
    ],
    steals: [
      { target: "Defender", gear: ["Arch Sword", "El Cid Sword"] },
      { target: "Grissom (Paladin)", gear: ["Diamond Sword"] },
    ],
  },
  82: {
    steals: [
      { target: "Redy (Assassin)", gear: ["Genji Shield", "Masamune", "Dark Gear", "Genji Armlets"] },
      { target: "Celia (Assassin)", gear: ["Cachusha", "Master Bow", "Dark Gear"] },
      { target: "Silverlock (Templar)", gear: ["Gae Bolg", "Bracers"] },
    ],
  },
  89: {
    steals: [
      { target: "Reaker (Mog Knight)", gear: ["Venus Blade", "Opal Armor", "Opal Shield", "Gold Hairpin"] },
      { target: "Juggler", gear: ["Orichalcum", "Mirage Vest"] },
      { target: "Black Mage", gear: ["Black Hat"] },
    ],
  },
  90: {
    steals: [
      { target: "White Monk", gear: ["Cat Claws"] },
      { target: "White Mage", gear: ["Spring Staff", "Aegis Shield", "White Robe"] },
      { target: "Summoner", gear: ["Light Robe", "Cheer Staff"] },
      { target: "Sage", gear: ["Lotus Mace", "Aegis Shield", "Wygar"] },
    ],
  },
  91: {
    steals: [
      { target: "Fighter", gear: ["Bone Plate", "Paraiba Blade", "Bracers"] },
    ],
  },
  95: {
    law: "Jagd Helje: No Laws apply and Law Cards cannot be used.",
    warnings: [
      "Jagd battle (no fleeing): revive every knocked-out ally before Carrot falls or they are lost permanently. Carrot wears a boss ribbon and cannot be captured.",
    ],
  },
  96: {
    law: "Jagd Ahli: No Laws apply and Law Cards cannot be used.",
    warnings: [
      "Jagd battle (no fleeing): revive every knocked-out ally before defeating Hanzou or they are lost permanently.",
      "Defeating Hanzou ends the fight immediately — strip Genji Shield from the Assassin and Nosada from the Double-Sword Ninja BEFORE knocking Hanzou out.",
    ],
    steals: [
      { target: "Assassin (Kikuichimonji)", gear: ["Genji Shield", "Kikuichimonji", "Dark Gear", "Genji Armlets"] },
      { target: "Assassin (Nike Bow)", gear: ["Nike Bow", "Black Hat", "Minerva Plate"] },
      { target: "Ninja (Double Sword)", gear: ["Nosada", "Ninja Gear", "Genji Armlets"] },
      { target: "Hanzou (Ninja)", gear: ["Black Hat", "Dark Gear"] },
    ],
  },
  97: {
    law: "Jagd Dorsa: No Laws apply and Law Cards cannot be used.",
    warnings: [
      "Jagd battle (no fleeing): revive every knocked-out ally before the Dark Knight falls or they are lost permanently.",
    ],
    steals: [
      { target: "Dark Knight (Paladin)", gear: ["Vigilante", "Dragon Mail", "Bracers"] },
    ],
  },
  98: {
    steals: [
      { target: "Buckles (Templar)", gear: ["Genji Helm", "Genji Armor", "Genji Armlets", "Dragon Whisker"] },
    ],
  },
  99: {
    steals: [
      { target: "Gagatoh (Gladiator)", gear: ["Pearl Blade", "Bone Plate", "Genji Armlets"] },
    ],
  },
  103: {
    steals: [
      { target: "Sage (Auggie) · repeatable", gear: ["Life Crosier", "Mirage Vest"] },
      { target: "Juggler · repeatable", gear: ["Zorlin Shape", "Wygar", "Gold Hairpin"] },
      { target: "Fencer · repeatable", gear: ["Mirage Vest"] },
    ],
  },
  104: {
    steals: [
      { target: "White Monk", gear: ["White Fangs"] },
      { target: "Fencer", gear: ["Cachusha"] },
      { target: "Soldier", gear: ["Aegis Shield", "Dragon Mail"], skills: ["Provoke"] },
      { target: "Thief", gear: ["Genji Armlets"], skills: ["Steal: Helm"] },
    ],
  },
  105: {
    steals: [
      { target: "Beastmaster", gear: ["Aona Flute"] },
      { target: "Hunter", gear: ["Master Bow"], skills: ["Addle"] },
    ],
  },
  112: {
    steals: [
      { gear: ["Thief Armlets"], skills: ["Speedbreak"] },
    ],
  },
  "league-yellow": {
    steals: [
      { gear: ["Genji Armlets", "Wygar", "Minerva Plate", "Yoichi Bow"] },
    ],
  },
  "league-blue": {
    steals: [
      { gear: ["Cheer Staff", "Mandragora", "Stardust Rod", "Wygar", "Black Hat"] },
    ],
  },
  "league-brown": {
    steals: [
      { gear: ["Max's Oathbow", "Cheer Staff", "Gupti Aga", "Mirage Vest", "Bone Plate", "Wygar"] },
    ],
  },
  "league-white": {
    steals: [
      { gear: ["Outsider", "Peacemaker", "Dark Gear", "Aegis Shield", "Genji Armlets", "Black Hat"], skills: ["Stopshot"] },
    ],
  },
  J01: {
    steals: [
      { target: "Sage", gear: ["Life Crosier"], reserve: { equipped: "Life Crosier", item: "Zeus Mace" } },
      { target: "Warrior", gear: ["Blood Sword"] },
      { gear: ["Carabini Mail", "Light Robe", "Aegis Shield"] },
    ],
  },
  J02: {
    law: "Normal daily Laws apply, and the Corrupt Judge official can alter active Laws mid-battle with Blank Card.",
    steals: [
      { target: "Time Mage", gear: ["Thor Rod", "Stardust Rod"], reserve: { equipped: "Thor Rod", item: "Princess Rod" } },
      { target: "Illusionist (Official) & Mage Escorts", gear: ["Thor Rod", "Light Robe", "Black Hat"] },
    ],
  },
  J03: {
    law: "Normal daily Laws apply, and the Corrupt Judge official can alter active Laws mid-battle with Blank Card.",
    steals: [
      { target: "Hunter (Official)", skills: ["Ultima Shot"] },
      { gear: ["Rubber Suit", "Hades Bow", "Nike Bow", "Venus Blade", "Wygar", "Bone Plate", "Mirage Vest", "Dark Gear", "Genji Armlets"] },
    ],
  },
  J04: {
    law: "No normal daily Laws, but Corrupt Judge Mike can issue Yellow Cards arbitrarily (Cid's Yellow Clip clears them).",
    warnings: [
      "Defeating Corrupt Judge Mike ends the fight immediately — steal his Angel Ring (removes Auto-Life) and Excalibur before finishing him.",
    ],
    steals: [
      { target: "Corrupt Judge (Mike)", gear: ["Angel Ring", "Excalibur"] },
      { gear: ["Mirror Mail", "White Hat", "Light Robe", "Lotus Mace"] },
    ],
  },
  J05: {
    law: "Normal daily Laws apply, and the Corrupt Judge official can alter active Laws mid-battle with Blank Card.",
    steals: [
      { gear: ["Harpe", "Mirage Vest"] },
    ],
  },
  J06: {
    law: "Normal daily Laws apply, and the Corrupt Judge official can alter active Laws mid-battle with Blank Card.",
    steals: [
      { gear: ["Mindu Gem", "Trident", "Heaven's Cloud", "Dark Gear", "Dragon Mail", "Genji Armlets"] },
    ],
  },
  J07: {
    law: "No normal daily Laws, but Corrupt Judge Reinhold can issue Yellow Cards arbitrarily.",
    warnings: [
      "Defeating Corrupt Judge Reinhold ends the fight immediately — strip Genji Helm, Genji Shield, Genji Armor, and Save the Queen BEFORE knocking him out.",
    ],
    steals: [
      { target: "Corrupt Judge (Reinhold)", gear: ["Genji Helm", "Genji Shield", "Genji Armor", "Save the Queen"] },
      { gear: ["Fire Mitts", "Bangaa Helm", "Beastsword", "Parade Helm", "Choco Shield", "White Hat", "Carabini Mail"] },
    ],
  },
  J08: {
    law: "Normal daily Laws apply, and the Corrupt Judge official can alter active Laws mid-battle with Blank Card.",
    steals: [
      { gear: ["Bone Armlets", "Judge Coat", "Onlyone", "Bindsnipe", "Cachusha", "Thor Rod", "Seventh Heaven", "Masamune", "Zanmato", "Sacri Shield"] },
    ],
  },
  J09: {
    law: "Normal daily Laws apply, and the Corrupt Judge official can alter active Laws mid-battle with Blank Card.",
    steals: [
      { gear: ["Lordly Robe", "Sage Robe", "Vitanova", "Heretic Rod", "Crescent Bow", "Shijin Shield", "Max's Oathbow", "Ribbon", "Temple Cloth"] },
    ],
  },
  J10: {
    law: "No normal daily Laws, but all three Corrupt Judges can issue Yellow Cards arbitrarily.",
    warnings: [
      "Decision Time blocks fleeing and goes straight to the ending credits WITHOUT saving — items stolen here (such as Excalibur or Nagrarok) cannot be kept.",
    ],
  },
};

export function getMissionBattleBrief(key: number | string): MissionBattleBrief | undefined {
  return MISSION_BATTLE_BRIEFS[key];
}
