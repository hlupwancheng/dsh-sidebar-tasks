# Release and marketplace checklist

This repository is live for **`hlupwancheng`** at [`github.com/hlupwancheng/dsh-sidebar-tasks`](https://github.com/hlupwancheng/dsh-sidebar-tasks). The public repository was created on 2026-12-17 (Asia/Shanghai), `main` was pushed with its first release commit, the repository description was set, and the `dsh-plugin` topic was added. The package is published on npm as **`dsh-sidebar-tasks`**, latest version **`1.0.1`**.

## 1. Repository status

- Public repository: <https://github.com/hlupwancheng/dsh-sidebar-tasks>
- Default branch: `main`
- Initial release commit: `3db8990ca0a08634b571c887222277433482fab3` (`Initial release: dsh-sidebar-tasks`, 19 files, authored by `hlupwancheng`)
- Topics: `dsh-plugin`
- Remote metadata and submission YAML point at `hlupwancheng/dsh-sidebar-tasks`.

The catalog requires the repository to be at least one day old and to carry the `dsh-plugin` topic, so open the catalog PR only after one full day has passed since repository creation. The age requirement applies to the repository, not just the account.

For later updates from a normal Git client, the existing `origin` is `https://github.com/hlupwancheng/dsh-sidebar-tasks.git`. Never commit any account token, npm one-time password, or other credential. A `.gitignore` is included for local build and archive output.

## 2. npm release status

- npm package: [`dsh-sidebar-tasks`](https://www.npmjs.com/package/dsh-sidebar-tasks)
- Latest version: `1.0.1` (the initial `1.0.0` publication remains in registry history)
- Registry: `https://registry.npmjs.org/`, public access, MIT license
- The published artifact's integrity, file count, metadata, and README are checked after the registry finishes serving the new-package release. The initial `1.0.0` publish on 2026-12-17 first appeared only as `0.0.0-stage` and became downloadable a few minutes later; judge availability by the registry document and tarball, not just the publish command's first output.

For future releases, bump the version and run the checks and publish commands:

```sh
npm run check
npm pack --dry-run
npm login
npm publish --access public
```

The `prepack` script runs the same checks as `npm run check`. The package has no install scripts or runtime dependencies. After publishing, verify the registry artifact:

```sh
npm view dsh-sidebar-tasks dist-tags.latest dist.tarball repository.url
npm view dsh-sidebar-tasks@1.0.1
```

Confirm `dist-tags.latest` is your version, the tarball downloads, and `repository.url` points at the public GitHub repository. Some pnpm clients only pick up a newly published version after it is at least 24 hours old, so test with the explicit version when trying immediately.

Optional smoke test in a throwaway DSH profile:

```sh
dsh plugin --profile <temporary-profile> add dsh-sidebar-tasks@1.0.1
```

Open the DSH Desktop **Plugins** page or the market and verify the entry, install, enable, and the sidebar shortcut on the released version. The repository screenshots were captured from DSH Desktop 0.3.0-rc.3; no other DSH version is claimed compatible yet.

## 3. Submit to the community market

The catalog is separate from the dsh-market application. Submit a PR to [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) adding **one YAML file** under `data/plugins/`; do not edit its generated README files and do not add the listing to the dsh-market application repository.

The prepared submission file is:

```text
submission/data/plugins/hlupwancheng__dsh-sidebar-tasks.yml
```

Its filename already matches the slug produced by the repository URL, and its `url` and `name` already point at `hlupwancheng/dsh-sidebar-tasks`. Copy it to `data/plugins/hlupwancheng__dsh-sidebar-tasks.yml` in a fork. It contains:

- the exact GitHub repository URL and `owner/repo` name;
- the `ui` category;
- one-line English and Chinese descriptions of the actual behavior;
- no optional `icon` or `tarball` override. The storefront falls back to the owner avatar when no GitHub-hosted raster icon is declared. The package is published on npm, which is the preferred install source.

Screenshots are declared in this repository's `screenshots.json`, as the catalog recommends, so they can be updated without another catalog PR. The three PNGs are real captures of the plugin UI in DSH Desktop 0.3.0-rc.3 using demo data.

Requirements worth rechecking in the [contribution guide](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md) at submission time: the repo is at least one day old, has the `dsh-plugin` topic, declares `dsh.bundle` (it does here), contains working code, and has accurate descriptions. Mentioning the plugin in a PR is not a security audit or official endorsement.

## 4. After release

- Keep the GitHub repository public and maintained; dormant or broken entries can be removed from the catalog.
- For code changes, bump the version, update the READMEs if behavior changes, rerun `npm run check`, publish, and refresh screenshots if the UI changes.
- To update the listing itself, edit only this plugin's YAML file in `data/plugins/` and send another PR. Screenshot-only updates happen in this repository.
- Official DeepSeek plugin catalogs are separate from this community directory. This checklist does not claim a self-service route into an official catalog.
