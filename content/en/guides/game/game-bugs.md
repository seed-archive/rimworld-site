# RimWorld game bugs: where the game does not do what it says

**Which bugs of RimWorld change what you can count on?** The ones where the game's rules say one thing and its code does another, so you plan for a safeguard that is not there. Each entry says what the game means to do, what it does instead, and what that changes for you.

## A creep joiner's hidden cost ignores its exclusions (Anomaly)

A [creep joiner](/guides/anomaly/entities#the-quiet-ones-the-golden-cube-the-unnatural-corpse-harbinger-trees-and-the-creep-joiner) comes with a gift and a hidden cost, and some pairs are meant never to meet: the dark scholar should never carry organ decay, and a joybringer should never be the disturbing kind. The code that should strike the barred cost from the draw removes an entry from the game's own list of costs instead, so the barred cost can still come. A dark scholar can arrive with organ decay and a joybringer can be disturbing, at the same odds as any other joiner: three in ten leave after 9 to 30 days, one in ten turns on you. As a side effect, one other cost drops out of the draw until you restart the game.

So do not take a dark scholar or a joybringer as a safe joiner because of its kind: treat each one as you would any creep joiner, and keep it under watch until you know its cost.
