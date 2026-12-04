<div align="center">

# ✦ Osekai Hunt
### Medal hunting overlay for tosu
**by pqnvzx** · Osekai-inspired design · Live progress · Three layouts

[![osu! Profile](https://img.shields.io/badge/osu!-11388425-FF66AA?style=flat-square&logo=osu&logoColor=white)](https://osu.ppy.sh/users/11388425)
[![Discord](https://img.shields.io/badge/Discord-k2xadderall-5865F2?style=flat-square&logo=discord&logoColor=white)](https://discord.com/users/k2xadderall)
[![Telegram](https://img.shields.io/badge/Telegram-@pqnvzxosu-26A5E4?style=flat-square&logo=telegram&logoColor=white)](https://t.me/pqnvzxosu)
[![Download](https://img.shields.io/badge/Download-latest%20release-FF66AA?style=flat-square&logo=github&logoColor=white)](https://github.com/pqnvzx/osekai-medal-hunt/releases/latest)

Track your next unearned medal, read its solution and keep your progress on stream.

![Horizontal preview](docs/wide.png)

</div>

## Features

- Total medals earned and progress within your selected category.
- Filters for All Mode, osu!, Taiko, Catch and Mania.
- Forward and backward navigation skips earned medals, verified against the signed-in account’s public osu! profile.
- Medal position (`#17 / 70`) follows the selected Osekai list, including earned medals.
- Remembers your current target separately for each category and game mode.
- Osekai solutions, Stable / Lazer tags and mod requirements.
- Classic, Compact and Horizontal layouts with smooth transitions.
- Transparent background, automatic scaling and global skip shortcut.

## Quick installation

**Requires:** Windows, tosu, Node.js 22+, a browser with Tampermonkey, and an Osekai account signed in through osu!.

1. Download and extract this project **outside** the tosu `static` directory.
2. Run **`start.cmd`**. It starts both the bridge and global hotkeys. Keep this one window open and copy its **pairing key**.
3. Create `tosu/static/osekai-hunt/` and copy the **contents** of this project's `overlay/` folder into it. Refresh or restart tosu.
4. In Tampermonkey, create a new script, replace its template with `bridge/osekai-hunt.user.js`, save and enable it.
5. Open [Osekai Medals](https://inex.osekai.net/medals/) and sign in through osu!. Click the **Hunt** button at the bottom right and paste your pairing key. Allow the extension's localhost request if prompted.
6. In tosu → Osekai Hunt → **Settings**, enter the same **Pairing key**, choose your category, game mode and layout, then save.
7. Add an OBS **Browser Source** with this URL:

```text
http://127.0.0.1:24050/osekai-hunt/
```

Keep `start.cmd` and the Osekai browser tab open while using the overlay. No npm installation is needed.

## Layouts & OBS dimensions

Set the Browser Source **Width / Height** to the values below. Keep its default transparent background and remove any OBS crop filters or Alt-drag cropping. Scale the source normally to position it on your scene.

| Layout | Width | Height | Description |
| --- | ---: | ---: | --- |
| Classic | 688 | 600 | Large medal and readable solution |
| Compact | 568 | 500 | Smaller card for tight scenes |
| Horizontal | 688 | 280 | Low-profile pp counter, full solution, slim progress footer |

These are source canvas sizes, including **24 px safe margins**. The card height follows its content; unused canvas stays transparent. Very long solutions may need a taller source to avoid reducing text size. The widget scales down automatically instead of clipping the card.

### Compact
![Compact preview](docs/compact.png)

### Horizontal
![Horizontal preview](docs/wide.png)

### Classic
![Classic preview](docs/classic.png)

*Previews use demonstration account progress, not the author's live statistics.*

## Daily use & skipping medals

1. Start tosu and `start.cmd`, then open your signed-in Osekai tab.
2. Select **Medal category**, **Subcategory / game mode**, **Layout** and **Animations** in tosu settings.
3. Use **Ctrl + Alt + N** for the next unearned medal and **Ctrl + Alt + P** for the previous one, even while osu! has focus. Both shortcuts start automatically with `start.cmd`.

Close the `start.cmd` window to stop the bridge and hotkeys. Do not start the old `hotkey.cmd` separately. Before updating, close both old windows if they are running.

When launching the bridge manually with `node bridge/server.mjs`, add `--hotkeys` to enable global shortcuts on Windows. Otherwise, keyboard navigation only works while the widget page has focus. There are no on-card buttons or links.

Skipping does **not** mark a medal as earned. The queue wraps in both directions around remaining medals, skipping earned medals. Previous means the preceding unearned medal in Osekai order, not undoing an achievement. When your target is earned, the overlay picks the first remaining medal after the next sync. A single remaining medal stays selected.

**All subcategories** means the entire category. **All Mode** means only universal medals, matching Osekai. The progress bar refers to your selected filter; **Category total** shows progress across the full category when a specific mode is selected.

### Medal number and remaining count

`#17 / 70` means the target is the 17th medal in the selected category/subcategory, counting earned medals too. Ordering follows Osekai's default sidebar (game mode, Ordering, then medal ID); custom website filters are not copied. This is a list position, **not** the database achievement ID or the number of unearned medals. The `remaining` counter shows how many medals are still unearned. Changing the category or mode changes the list and its numbering. Hover over the number to see the underlying medal ID.

### Earned medals and synchronization

Sign-in is still required on Osekai. The local bridge verifies earned medals against the **same user's public osu! profile**, rather than relying on Osekai's account cache (which can be six hours old). This fixes recently earned medals such as Eclipse appearing as targets. Both next and previous navigation exclude the verified earned IDs.

Sync runs approximately once per minute. Public osu! profile updates can still take time to appear. If the public profile cannot be verified, the new sync is rejected instead of treating its medals as unearned. The last successful state expires after three minutes without updates. No osu! password or additional API key is needed.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Hunt button is missing | Enable the userscript and Tampermonkey's script execution permission, then refresh Osekai. |
| Sign-in / pairing message | Sign in on Osekai, run start.cmd and check that both pairing keys match. |
| Progress stops updating | Keep the Osekai tab awake; refresh it and wait for synchronization. |
| Settings show ENOENT | Install overlay files directly in static/osekai-hunt. For nested installations, run start.cmd or repair-settings.cmd to recreate the missing settings directory without overwriting existing values. |
| Corners or shadow are cropped | Use the canvas sizes above, refresh the OBS source and remove existing crop settings. |
| Shortcut does nothing | Run start.cmd, wait for the hotkeys message, verify synchronization and check that another app does not consume Ctrl+Alt+N / Ctrl+Alt+P. |
| Changes are not visible | Refresh tosu with Ctrl+F5 and refresh the OBS Browser Source. |

## Updating

Replace the overlay files, the complete `bridge/` folder (including `osu-profile.mjs`), `start.cmd` and `hotkey.ps1`. For the longer profile-verification timeout, update the Tampermonkey script from `bridge/osekai-hunt.user.js` as well; its saved pairing key is retained. Preserve your `data/` directory and pairing key. Restart `start.cmd` after bridge changes, refresh Osekai and reload the OBS source. Your installed tosu URL may differ if you previously used a nested folder; use the URL shown in the dashboard.

## Privacy & development

The browser bridge sends only your account ID/name, medal IDs and the public catalogue to `127.0.0.1:24051`. The local server then requests that account’s public profile from osu.ppy.sh to verify the earned medal IDs. Cookies, passwords and OAuth tokens are not sent. The local bridge requires a random pairing key. **Do not commit `data/` or your tosu settings files.**

```sh
npm test
```

Model and userscript tests cover ordering, filters, skip behavior and signed-in page parsing. Browser checks cover rendering and keyboard skipping. This is a local integration, not server-side identity verification; Osekai or osu! API/HTML changes may require updates.

## Credits

- Created and maintained by **pqnvzx** ([osu!](https://osu.ppy.sh/users/11388425) · [Telegram](https://t.me/pqnvzxosu) · Discord: `k2xadderall`).
- Built for [tosu](https://github.com/tosuapp/tosu), using data and visual inspiration from [Osekai Inex](https://github.com/osekai/inex).
- Medal artwork belongs to its respective owners. This is an unofficial community project, not an official Osekai or tosu product.

## License

This project's source code is licensed under the [MIT License](LICENSE). Third-party assets, medal artwork, and external data remain the property of their respective owners.
