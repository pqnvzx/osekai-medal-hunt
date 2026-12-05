<div align="center">

# ✦ Osekai Hunt
### A small medal counter for tosu
**by pqnvzx** · Direct Osekai API · Three compact layouts

[![osu! Profile](https://img.shields.io/badge/osu!-11388425-FF66AA?style=flat-square&logo=osu&logoColor=white)](https://osu.ppy.sh/users/11388425)
[![Discord](https://img.shields.io/badge/Discord-k2xadderall-5865F2?style=flat-square&logo=discord&logoColor=white)](https://discord.com/users/k2xadderall)
[![Telegram](https://img.shields.io/badge/Telegram-@pqnvzxosu-26A5E4?style=flat-square&logo=telegram&logoColor=white)](https://t.me/pqnvzxosu)
[![Download](https://img.shields.io/badge/Download-latest%20release-FF66AA?style=flat-square&logo=github&logoColor=white)](https://github.com/pqnvzx/osekai-medal-hunt/releases/latest)

![Horizontal](docs/horizontal-preview.png)

</div>

## Version 2.0.6

The overlay is plain HTML, CSS and JavaScript. **No Node.js, .cmd or .bat, Tampermonkey, API keys or Osekai login are required.** It reads the public profile identified by your osu! user ID directly from Osekai.

## Install

1. Extract the release archive.
2. Copy the entire **Osekai Hunt by pqnvzx** folder into your tosu `static/` directory. `index.html` and `metadata.txt` should be directly inside that folder.
3. Refresh the tosu dashboard and open **Osekai Hunt v2.0.6 → Settings**.
4. Leave **osu! user ID** at `0` to detect the logged-in account through tosu. To track a specific profile, enter its numeric ID: for `osu.ppy.sh/users/12345`, enter `12345`.
5. Choose **Medal category**, **Subcategory / game mode**, **Layout**, and **Solution text**, then save.
6. Add the following OBS Browser Source:

```text
http://127.0.0.1:24050/Osekai%20Hunt%20by%20pqnvzx/
```

## Layouts

| Layout | OBS width | OBS height | Card width |
| --- | ---: | ---: | ---: |
| Classic | 444 | 500 | 340 |
| Compact | 444 | 500 | 300 |
| Horizontal | 444 | 500 | 420 |

All layouts use the same **444 × 500** canvas, matching metadata.txt, with 12 px safe margins. The visible card stays compact; unused space is transparent. Long solutions scroll inside the card in OBS Interact, keeping the footer visible. Cards scale down if the source is smaller.

### Horizontal
![Horizontal](docs/horizontal-preview.png)

### Compact
![Compact](docs/compact-preview.png)

### Classic
![Classic](docs/classic-preview.png)

Screenshots were captured from the running overlay using my public Osekai profile. Counts may change as the profile updates.

## Previous / next medals

- Hover over the card to reveal the maps button and **← / →**. In a regular browser, **Maps ↗** opens the current medal’s Osekai page at the Beatmaps section, where suggested maps and notes are available. In OBS, right-click the source and choose **Interact**, then click **Copy maps** and paste the link into your browser. OBS blocks popup windows. if automatic copying fails, a selected URL appears for **Ctrl+C**.
- **Ctrl+Alt+N** selects the next medal; **Ctrl+Alt+P** selects the previous medal while the widget page or OBS Interact window has keyboard focus.
- These are **not global Windows shortcuts** and do not work while osu! has focus. Version 2 does not install a background key listener.
- Disable **Controls on hover** to hide Maps and the arrows; focused keyboard shortcuts remain available.
- **Selected medal ID** is updated by navigation and saved in tosu. Set it to `0` to return to the first unearned medal.

Both directions wrap through unearned medals only. Skipping never marks a medal as earned. Newly earned medals are removed after the next successful API refresh. If a category is complete, the overlay displays a completion message.

![Interact controls](docs/interact-preview.png)

## Background transparency

Set **Background transparency (0–100)** in tosu Settings. **0** makes the background opaque; **100** shows text only, hiding medal artwork and the progress bar. Text and Interact controls remain available. **4** is the default and preserves the original background (approximately 4% transparency). All layouts support this setting. Older saved settings automatically use 4.

## Counters and filters

- `medals: earned/total` refers to the whole catalogue.
- `#17 / 70` is the current medal's position in the selected Osekai list, **including earned medals**. It is not the database medal ID and not a remaining count.
- The footer shows earned and remaining counts for the selected category and subcategory. With a mode filter, a separate category total is shown.
- **All subcategories** includes the entire category. **All Mode** includes universal medals only: osu!, Taiko, Catch and Mania select their individual groups.
- Ordering follows the default Osekai sidebar: category, game mode, Ordering, then Medal_ID. Custom search filters on the site are not copied.

## Solution text

**Short** shows the entire solution in a compact continuous paragraph. **Full** preserves paragraph breaks. Restrictions such as `NF is not allowed`, requirements and solution notes are kept in both modes. **Hidden** removes the solution text. Stable/Lazer support and mod tags come from Osekai. Long requirements scroll inside the card in OBS Interact without changing the source size.

## Data, refresh and privacy

The catalogue comes from `https://inex.osekai.net/api/medals/get_all` and is cached for **24 hours**. Public profiles come from `https://inex.osekai.net/api/profiles/{userId}/osu` and are cached separately for **15 minutes per account**. `User.user_achievements[].achievement_id` matches the catalogue's `Medal_ID`. The profile endpoint also embeds a medal list.

Caches persist in browser localStorage. Web Locks share requests between instances on the same origin and browser storage partition. OBS and a regular browser have separate caches; clearing browser storage resets them. If persistent storage is blocked, caching lasts only for the open page. Failed API responses are retried after 15 minutes; timeouts also wait until the next refresh.

Osekai and osu! updates can be delayed. No instant unlock detection is promised. Network failures are shown explicitly. The last successful state is retained for up to 60 minutes; afterward the counts are hidden until a successful refresh. Invalid responses and wrong-account responses are rejected.

Medal images load directly from `https://inex.osekai.net/assets/medals/web/`, using the API's image filename. Only the current medal image is requested. No medal image collection is bundled. If an image cannot load, a placeholder stays visible. Fonts are system fonts. The overlay never opens a server port or reads browser cookies.


## Troubleshooting

| Problem | Fix |
| --- | --- |
| Waiting for profile | With ID 0, open osu! and sign in while tosu is running. Alternatively, set a numeric user ID in tosu Settings and save. |
| A newly earned medal appears | Allow time for Osekai/ osu! to refresh. Check the displayed account and API error message. |
| CORS or network error | The overlay requires public Osekai API CORS support and an internet connection. No public proxy is used. |
| No keyboard response | Focus the browser page or OBS Interact window. Global shortcuts are not supported. |
| Settings ENOENT | Put the folder directly under tosu/static, not inside another overlay folder. |
| Cropped edges | Use the canvas sizes above and remove OBS crop filters. |
| No picture for a new medal | Check the connection to Osekai; unavailable artwork shows a placeholder. |
| For further assistance | Contact me using provided links. |

## Development and review

Run `npm test` from this repository root with Node.js 22+ for development tests only. End users do not need Node.js. The folder submitted to tosu is only `counters/Osekai Hunt by pqnvzx/`; tests and repository screenshots stay outside it.

The overlay opens a single **commands-only** WebSocket for settings. It never subscribes to `/websocket/v2`, `/ws` or any high-frequency game state stream. The commands socket receives no game payload and sends no `applyFilters` command. With user ID `0`, a local HTTP snapshot from `/json/v2` is checked every 10 seconds for `profile.id`; a manual ID disables this polling. Target changes use tosu's existing settings HTTP endpoint and are broadcast to other open instances.

## AI usage

AI tools were used for programming explanations due to unexperience, debugging, test creation and documentation. I have directed the product requirements and visual design, supplied feedback and tested the overlay in use. AI also assisted code structure, implementation and refactoring, including the changes made for PR review. It's my first complicated project with js, so it must not be perfect, but i try my best. Thanks to osekai lead [Tanza](https://github.com/tanza3d) and tosu core developer [Gabuthedev](https://github.com/GabuTheDev/) for huge assistance. 

## Credits and license

Created by **pqnvzx** ([osu!](https://osu.ppy.sh/users/11388425) · [Telegram](https://t.me/pqnvzxosu) · Discord: `k2xadderall`).

Built for [tosu](https://github.com/tosuapp/tosu), using data and visual inspiration from [Osekai Inex](https://github.com/osekai/inex). Source code: [MIT](LICENSE). Medal artwork is loaded from Osekai's osu! medal asset collection and remains the property of its respective owners. This is an unofficial community project.

