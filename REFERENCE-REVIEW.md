# Visual references — 2 November 2026

This continues the existing Last Light candidate after its substantial new mesh/title/HUD overhaul (Site v14), without replacing the engine or copying reference assets.

## Access and observation limits

All three requested IGN pages failed the cloud web fetch:
- https://in.ign.com/the-house-of-the-dead-remake/194705/video/the-house-of-the-dead-remake-official-playstation-5-trailer
- https://in.ign.com/red-dead-redemption-undead-nightmare
- https://in.ign.com/state-of-decay-2

Accessible publisher/store material was inspected instead. No browser or desktop input was used. House of the Dead's public Steam HLS trailer sampling timed out after 45 seconds and produced zero frames. The State of Decay sampling attempt was stopped without a frame; the RDR trailer was not sampled. **No trailer was watched or successfully frame-reviewed, and no reference game was played in this pass.** No soundtrack, full motion, later progression, gameplay quality or AAA performance conclusions are inferred from these stills.

## Actual stills inspected

- House of the Dead: Remake official PlayStation screenshot: https://image.api.playstation.com/vulcan/ap/rnd/202212/0709/xBCiqt7cWctxxvQeYXiQtTrH.jpg . Two decayed figures advance in a courtyard; warm orange backlight and pale faces separate the enemies from the setting. Publisher still https://www.microids.com/wp-content/uploads/2022/05/House-of-the-Dead-Remake-01.jpg shows a broad, muscular creature in a warmly lit interior and a compact firearm HUD. Publisher release/trailer page: https://www.microids.com/the-house-of-the-dead-remake-is-now-available-in-physical-format-on-playstation-5/ . The embedded trailer itself was not watched.
- Rockstar's official Undead Nightmare screenshot article returned a JS shell with no accessible image content: https://www.rockstargames.com/newswire/article/89k8a554333949/new-screenshots-from-undead-nightmare.html . The official publisher Steam gallery for Red Dead Redemption supplied ten stills, two of which explicitly show its undead content: https://store.steampowered.com/app/2668510/Red_Dead_Redemption/ . One has torn civilian clothing and pale faces illuminated by a train lamp; another has a crowd beneath dark green/blue-gray clouds, with a bright warm muzzle flash. The other eight images are ordinary Western scenes and are not evidence about Undead Nightmare's zombies.
- State of Decay 2 official publisher still: https://www.stateofdecay.com/wp-content/uploads/2026/06/SOD2-dead-have-risen-1024x576.png . A narrow, hunched infected and a broad heavy infected pursue a survivor on a weathered suburban road. Store screenshots also show natural sunlight, vegetation, utility structures, weathered signage and a sense of abandonment: https://store.steampowered.com/app/495420/State_of_Decay_2_Juggernaut_Edition/ . This is still-image review, not play-feel verification.

Reference files/contact sheets are in ignored output/qa/reference-2026-11-02. They are not included in game assets, the tracked repository or deployment. No proprietary geometry, textures, logos, screenshots, audio, code or character designs were copied into Last Light.

## Translation into original Last Light work

- Retain the licensed Pixelhouse anatomical model, with original weighted mesh variants: slimmer runner chest, broader brute/Patient Zero torso, asymmetric boss arm volume and subtle head-width variation for shamblers. Keep the retargeted strike timing, grounded feet and ordinary AI collision; no new enemy weapon or gameplay power is taken from a reference.
- Cool blue-gray ambient/key lighting and modest height-aware distance haze, contrasted with warm pools at existing street fixtures and fires. Haze is absent within 14 metres and heavier close to distant pavement than at head height, preserving near combat clarity. Scene brightness is adjustable. No motion blur, additional render targets or extra gameplay lights.
- Original curb weeds and curled evacuation-paper geometry add abandonment in two bounded instanced batches, with no new blocking colliders. Existing licensed architecture, normal maps, wet patches and readable signs remain.
- Retain the rebuilt title and HUD from v14, including on-screen knife guidance. Five-wave progression, boss mechanics, movement/knife balance, pack limits and scoring remain unchanged.

The browser/mobile asset and rendering budget cannot reproduce the supplied console/PC imagery's production scale, anatomy variation, dynamic lighting or animation fidelity. The work is an original, modest-poly browser interpretation; no AAA or photorealistic equivalence is claimed. Node/CPU checks cannot establish actual WebGL shader appearance, final contrast, layout or performance. Those remain dependent on the user's playtest under the continuing browser-QA hold.
