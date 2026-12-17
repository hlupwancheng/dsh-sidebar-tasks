# Quick tasks for DeepSeek Harness

**A lightweight, browser-local to-do list that lives in the DSH left sidebar.**

English | [简体中文](README.zh.md)

![Quick tasks in the light theme](assets/screenshots/tasks-light.png)

Quick tasks adds a **Tasks** entry to the left sidebar's global panels. It opens a focused one-page checklist in the main area: write down what needs doing, check things off, filter by status, and undo a deletion before it is final. The interface follows DSH's active language and light or dark theme.

## Highlights

- **A real sidebar entry** — a theme-aware note icon and localized **Tasks / 待办** label, registered through DSH's `sidebar.panellist` and `main` slots. It works alongside the other global panels and the collapsed sidebar rail.
- **Fast capture** — press `Enter` or click **Add** to create a task. Empty input is ignored, whitespace is normalized, and a task can contain up to 160 user-perceived characters (emoji count as one character and are never split).
- **Check things off** — click anywhere on a task or its circle to toggle it. Completed tasks get a filled check and muted strikethrough text.
- **Filters with counts** — **All**, **To do**, and **Done** each show how many tasks they contain. Adding a task returns to **All**.
- **Forgiving delete** — the trash button removes a task and opens an 8-second **Undo** bar. Undo restores the task at its original position. A second deletion replaces the previous undo offer.
- **Clear empty states** — distinct messages for an empty list, an empty filter, and an all-done list.
- **Built for real use** — keyboard focus is kept in a sensible place when a filtered task disappears, controls have visible focus styles, touch targets grow to 44px on coarse pointers, and transitions respect `prefers-reduced-motion`.
- **No network or model calls** — the Host half is empty. Tasks never leave the browser.

## Screenshots

Real captures from DSH Desktop 0.3.0-rc.3 using demo data, in English and in both themes.

| Light theme | Dark theme |
| --- | --- |
| ![Light theme task list](assets/screenshots/tasks-light.png) | ![Dark theme task list](assets/screenshots/tasks-dark.png) |

<p>
  <img src="assets/screenshots/sidebar-entry.png" width="260" alt="Tasks entry among the global panels in the DSH left sidebar">
</p>

## Install

Requires DSH `^0.3.0-rc.3`. The declared range is deliberately narrow because that is the release this version was built and tested against.

After the package is published to npm or listed in a plugin market:

- **DSH Desktop / Plugins page:** open **Plugins**, choose **Add plugin**, enter `dsh-sidebar-tasks`, then install and enable it.
- **DSH CLI** for a web profile: `dsh plugin --profile web add dsh-sidebar-tasks`. Replace `web` with your actual profile name when needed.
- **Local development:** install this repository directory as a local bundle through the Plugins page. It has no dependencies to install and no build step.

Once enabled, select **Tasks** (or **待办** in Chinese) in the left sidebar. If the DSH window was already open during a local install, follow DSH's normal HMR or refresh behavior.

## Use

1. Select **Tasks** in the left sidebar's global panel list.
2. Type a task in the composer and press `Enter` or click **Add**.
3. Click the task or its circle to mark it complete. Click again to restore it.
4. Use **All**, **To do**, or **Done** to change the view. The number in each pill is its task count.
5. Click the trash icon at the end of a row to delete. If it was a mistake, press **Undo** within 8 seconds.

The composer shows `current/160` while you type. The limit counts grapheme clusters via `Intl.Segmenter` (with a code-point fallback), so emoji and combined characters are treated as single characters.

## Data, privacy, and limitations

- Tasks are stored only in the current browser under the `localStorage` key `dsh.sidebar-tasks.v1`. They are per browser and per site origin, not per DSH account. They are not synced to other devices or browsers and are not written to DSH session logs.
- The plugin makes no network requests, calls no model, reads no sessions or workspace files, and registers no agent tools or prompts. Its Host entry exports an empty `apply` function.
- If browser storage is blocked or full, the page shows a warning and keeps changes in memory for the current page only. Those changes can be lost on refresh or close.
- Disabling the plugin removes the entry and page but leaves browser storage in place. Clearing the DSH site's browser data removes the tasks as well.
- Several DSH windows in the same browser profile can receive `storage` sync events, but there is no cross-window lock. Edits made at almost the same moment are last-write-wins and one window can overwrite the other's change. Keep one editor window open when reliability matters.
- Not included: cloud sync, import/export, reminders, due dates, task editing, or a trash bin. Undo applies only to the most recent deletion, for 8 seconds; another deletion, expiry, refresh, or closing the page makes that deletion final.
- Tested only with DSH `0.3.0-rc.3`. Other DSH releases may change the sidebar or locale APIs; they are not claimed as compatible until tested. The package uses the `sidebar.panellist` and `main` slots, `ctx.locale`, and the documented `--dsw-alias-*` theme tokens.

## Development

The plugin is plain JavaScript with no build step and no runtime dependencies. React and the DSH client services are supplied by the host.

| File | Purpose |
| --- | --- |
| `client.js` | Client module registered as `dsh-sidebar-tasks`; owns the UI, local storage, localization, and slot registrations. |
| `index.js` | Empty Host entry required by the bundle. |
| `cordis.patch.yml` | Inserts the `sidebar-tasks` row into the DSH Loader. |
| `locale/en.json`, `locale/zh.json` | Display metadata for the Plugins page and plugin markets. |
| `icon.svg` | Original 36×36 artwork for the Plugins page and market listings. |
| `assets/screenshots/` | Real UI captures listed by `screenshots.json` for storefronts. |
| `scripts/check.mjs` | Dependency-free repository and package preflight used by `npm run check` and `prepack`. |
| `submission/` | Ready-to-adapt PR template for the community plugin index. |

Run the repository checks with Node.js 20 or newer:

```sh
npm run check
npm pack --dry-run
```

The UI styles only use DSH theme variables (`--dsw-alias-*`) plus the host's frame clearance variable; no literal UI colors are embedded. `client.js` does not import any DSH client package directly.

### Before publishing

The public repository is live at [`hlupwancheng/dsh-sidebar-tasks`](https://github.com/hlupwancheng/dsh-sidebar-tasks), with `main` pushed and the `dsh-plugin` topic set. The repository metadata and submission YAML already use that account. The package has **not yet been published to npm**. Once the npm release is published, follow the remaining steps in [RELEASING.md](RELEASING.md); verify the registry name `dsh-sidebar-tasks` is still available immediately before publishing.

## License

[MIT](LICENSE) © 2026 hlupwancheng.

DeepSeek Harness and the DeepSeek name are used only to describe compatibility. This community plugin is not an official DeepSeek product.
