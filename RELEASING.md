# Release and marketplace checklist

This repository is prepared for **`hlupwancheng`** at [`github.com/hlupwancheng/dsh-sidebar-tasks`](https://github.com/hlupwancheng/dsh-sidebar-tasks). The package metadata, license holder, and submission YAML already use that account. At the last check on 2026-12-17 (Asia/Shanghai), the GitHub account existed, the public repository had not been created yet, and the package had **not** been pushed to GitHub or published to npm.

## 1. Make the repository public

1. Create the public GitHub repository `hlupwancheng/dsh-sidebar-tasks`. The catalog requires the repository to be at least one day old and to carry the `dsh-plugin` topic, so open the catalog PR only after that first day has passed. The age requirement applies to the repository, not just the account.
2. From this directory, initialize `main` and push the prepared files. For example, with Git installed and authenticated for GitHub:

   ```sh
   git init -b main
   git add .
   git commit -m "Initial release: dsh-sidebar-tasks"
   git remote add origin https://github.com/hlupwancheng/dsh-sidebar-tasks.git
   git push -u origin main
   ```

3. On GitHub, add the `dsh-plugin` topic to the repository (and optionally a short About description). The repository metadata in `package.json` and the submission entry already point to `hlupwancheng/dsh-sidebar-tasks`.

Do not commit real account tokens, npm one-time passwords, or other credentials. A `.gitignore` is included for local build and archive output.

## 2. Check the package and publish to npm

The intended unscoped name is **`dsh-sidebar-tasks`**. `https://registry.npmjs.org/dsh-sidebar-tasks` returned 404 when prepared on 2026-12-17, which is a snapshot, not a reservation. Confirm it is still free before publishing. If it is taken, choose another unique name and update `package.json`, `cordis.patch.yml`, and the loader `id` at the top of `client.js` together.

```sh
npm run check
npm pack --dry-run
npm login
npm publish --access public
```

The `prepack` script runs the same checks as `npm run check`. The package has no install scripts or runtime dependencies. After publishing, verify the registry artifact before submitting it to any index:

```sh
npm view dsh-sidebar-tasks dist-tags.latest dist.tarball repository.url
npm view dsh-sidebar-tasks@1.0.0
```

Confirm `dist-tags.latest` is your version, the tarball downloads, and `repository.url` points at the public GitHub repository. New npm packages can briefly return incomplete metadata or a missing tarball after the first publish; wait until the artifact is actually installable. Some pnpm clients only pick up a newly published version after it is at least 24 hours old, so test with the explicit version when trying immediately.

Optional smoke test in a throwaway DSH profile:

```sh
dsh plugin --profile <temporary-profile> add dsh-sidebar-tasks@1.0.0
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
- no optional `icon` or `tarball` override. The storefront falls back to the owner avatar when no GitHub-hosted raster icon is declared. npm is the preferred install source once published.

Screenshots are declared in this repository's `screenshots.json`, as the catalog recommends, so they can be updated without another catalog PR. The three PNGs are real captures of the plugin UI in DSH Desktop 0.3.0-rc.3 using demo data.

Requirements worth rechecking in the [contribution guide](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md) at submission time: the repo is at least one day old, has the `dsh-plugin` topic, declares `dsh.bundle` (it does here), contains working code, and has accurate descriptions. Mentioning the plugin in a PR is not a security audit or official endorsement.

## 4. After release

- Keep the GitHub repository public and maintained; dormant or broken entries can be removed from the catalog.
- For code changes, bump the version, update the READMEs if behavior changes, rerun `npm run check`, publish, and refresh screenshots if the UI changes.
- To update the listing itself, edit only this plugin's YAML file in `data/plugins/` and send another PR. Screenshot-only updates happen in this repository.
- Official DeepSeek plugin catalogs are separate from this community directory. This checklist does not claim a self-service route into an official catalog.
