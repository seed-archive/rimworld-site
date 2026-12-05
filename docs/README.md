# RimWorld site: the docs

How each feature of the site works, one feature a note. The data and pictures come from the RimWorld generator, which
the site never builds; the WebAssembly it ships is that generator's, built elsewhere and committed under
`public/wasm/`.

| Note                                 | What                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------- |
| [settings.md](settings.md)           | The game settings a tool reads, their address and the generator's key     |
| [globe.md](globe.md)                 | The planet page (`/tools/globe`): the globe, its layers and the tile card |
| [faction-panel.md](faction-panel.md) | The world page's faction list on the planet page                          |
| [colony-map.md](colony-map.md)       | The colony map (`/tools/map`): ground, ruins, geysers and the later steps |
| [raid-size.md](raid-size.md)         | The raid size calculator (`/tools/raid-size`)                             |
| [colonist.md](colonist.md)           | The colonist calculator (`/tools/colonist`)                               |
| [database.md](database.md)           | The database pages (`/database/…`)                                        |
| [recipes.md](recipes.md)             | Tools → Recipes (`/tools/recipes`): crafting and cooking, by station      |
| [guides.md](guides.md)               | The guides and quests (`/guides/…`, `/quests/…`) and the menu             |
| [messages.md](messages.md)           | Messages on the server and the subsets each section sends the browser     |
