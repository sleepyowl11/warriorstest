# Warriors: Rise of the Kingdom - build checklist

## Milestone 1 (done, verified headless)
- [x] Split into index.html / game.js (logic, menus, HUD) / view3d.js (renderer); WebGL with automatic 2D fallback
- [x] Three.js r149 vendored (works offline, also from file://), PWA manifest + service worker
- [x] 3D world: lit terrain, instanced trees/pines/rocks/bushes, fog, per-chapter sky and ground
- [x] Procedural 3D Knight / Archer / Mage, 4 enemy types, bosses, animated
- [x] Phase 1 combat kept: heavy, special, dodge, enemy AI, pooling, touch + keyboard controls

## Milestone 2 (done, verified headless)
- [x] 60 upgrades (12 per theme + 4 exclusive per class), rarity + luck, stacking levels, prerequisites
- [x] Status effects on enemies: burn, poison (stacks), frost slow, bleed, stun
- [x] 7 synergies (Firestorm, Conductive Volley, Rapid Crits, Deep Freeze, Toxic Cloud, Flame Wheel, Storm Surge)
- [x] Shield, revive, evasion, thorns, companions, meteors, death explosions

## Milestone 3 (done, verified headless)
- [x] 5 unique bosses with phases + telegraphed attacks (charge, slam, rocks, fans, rings, breath, blink, summons), own 3D models incl. dragon
- [x] 50 missions (5 chapters x 10) with 7 objective types: survive, elite hunt, treasure, time trial, boss, escort, hazard zone
- [x] Mission select screen, per-mission stars + save, mission HUD, next-mission flow

## Milestone 4 (done, verified headless)
- [x] Performance: merged character meshes (2254 -> 742 meshes drawn with 120 enemies, about 3x fewer), instanced blob shadows, Low/Medium/High + auto-downgrade, 60/30 fps cap, lower overlay resolution
- [x] Obstacles: solid trees/rocks/pillars, destructible crates with loot, poison pools, cover from enemy shots
- [x] Heroes: Rogue and Paladin (league-unlocked), treasure goblin, kill-streak combo
- [x] Daily (7 rotating) and weekly (4 rotating) events with rewards and streaks, automatic by date
- [x] 12 leagues with trophies, promotion rewards, harder foes per league

## Next milestones (not started)
- [ ] M3b Content: procedural dungeons/rooms, Endless / Boss Rush / Elite Dungeon / Treasure modes
- [ ] M4 Meta: equipment (7 slots, 6 rarities), inventory, forge, permanent progression, achievements, dailies
- [ ] M5 UI: premium menus and campaign map, settings, rewards screens; versioned save + backup
- [ ] M6 Audio: music + sfx with volume settings
- [ ] M7 QA on real devices, performance tuning
