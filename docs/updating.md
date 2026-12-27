# Updating Spaceship

A Spaceship site has two parts:

- **The engine**: `src/`, `scripts/`, `tests/`, `docs/`, the root configuration files and the CI and Dependabot settings in `.github/`. Updates replace it. Other workflows in `.github/workflows/`, such as a deploy, are yours.
- **Your site**: everything in `site/`, namely posts, projects, pages, assets, `site/config.ts`, your design files and `site/engine.json`. Updates never touch it. Your `README.md` and the `name`, `version` and `private` fields of `package.json` are yours too.

Spaceship has releases and a changelog; your site does not need either. It runs some version of the engine, recorded in `site/engine.json`, and moves to a newer one whenever you update. `CHANGELOG.md` stays in the Spaceship repository: read the changes there before you update.

`pnpm engine:update` brings the changes of a newer engine into your project and leaves `site/` alone. Your site and Spaceship stay separate repositories: the command fetches what it needs from Spaceship and leaves no Spaceship branches, tags, remotes or fetch records in yours. Do not merge the Spaceship repository into yours instead: it would also bring the template's demo posts and settings into `site/`.

## Update

```bash
pnpm engine:update v1.4.0     # a release; without a version: the latest master
git diff --cached             # review what changed
pnpm install
pnpm check && pnpm test && pnpm build
pnpm theme:diff               # see how your design files differ from the new defaults
git commit -m "chore: update spaceship to v1.4.0"
```

The command:

1. Refuses to start while you have uncommitted changes, so the update can be reviewed on its own.
2. Fetches the new version, a release tag, a branch or a full commit, from `https://github.com/alec-c4/spaceship.git`, or from the repository you pass with `--from <url or path>`, for example a fork or a local clone. The fetched commits are kept under a temporary name and dropped when the command ends.
3. Reads the engine version your site runs from `site/engine.json` and fetches it the same way. A new site already has it. A site without it uses the commit it shares with Spaceship in its git history, or the version you pass with `--base v1.3.0`.
4. Applies the engine changes between that version and the new one to engine files only, with a three-way merge:
   - an engine file you never changed takes the new version;
   - your own changes to an engine file are kept when they do not overlap the update;
   - overlapping changes are left as conflict markers in the file and reported.
   - an engine file you deleted stays deleted; when the update changes it, the file is listed as skipped.
5. Merges `package.json` by key: dependencies and scripts you added are kept, versions the engine changed are updated. The `name`, `version` and `private` fields stay as your site has them; a site without `version` gets none. When your `package.json` then matches the engine's, `pnpm-lock.yaml` is taken from the engine; otherwise run `pnpm install` to refresh it.
6. Records the new version in `site/engine.json`: the release tag when you name one, otherwise the commit.

The command needs access to the Spaceship repository; pass `--from` with a local clone to update offline. A site that still has Spaceship as a remote of its own can keep naming its refs, such as `upstream/master`; see [Stop tracking Spaceship as a remote](#stop-tracking-spaceship-as-a-remote) to remove it.

### Exit codes

| Exit | Code                  | Meaning                                                                         |
| ---- | --------------------- | ------------------------------------------------------------------------------- |
| 0    | —                     | Updated, or already up to date.                                                 |
| 1    | `CONFLICTS`           | The update overlaps your changes; the files and `package.json` keys are listed. |
| 1    | `APPLY_FAILED`        | git could not apply the changes; its message is shown.                          |
| 2    | `DIRTY_WORKTREE`      | Commit or stash your changes first.                                             |
| 2    | `ENGINE_BASE_UNKNOWN` | No `site/engine.json` and no shared history: pass `--base <version>`.           |
| 2    | `SOURCE_UNREACHABLE`  | The Spaceship repository could not be read: check the network or `--from`.      |
| 2    | `UNKNOWN_REF`         | The Spaceship repository has no such tag, branch or commit.                     |
| 2    | `USAGE`               | Unknown or repeated arguments.                                                  |

To undo an update before committing it, run `git reset --hard`.

### Stop tracking Spaceship as a remote

Earlier versions asked you to add Spaceship as the `upstream` remote and fetch its tags. Git clients then show the Spaceship history and tags next to your own commits. To clean that up:

1. Update once the old way, so your project gets the command that fetches the engine itself:

   ```bash
   git fetch upstream --tags
   pnpm engine:update <the latest release>
   pnpm install && pnpm check && pnpm test
   git commit -m "chore: update spaceship to <the latest release>"
   ```

2. Remove the remote. This also removes its branches, such as `upstream/master`:

   ```bash
   git remote remove upstream
   ```

3. List the tags that are not part of your history. In a site that did not start as a clone of Spaceship, these are the Spaceship tags:

   ```bash
   git tag --no-merged HEAD
   ```

   Check the list, then delete them:

   ```bash
   git tag --no-merged HEAD | xargs git tag -d
   ```

   The tags stay in the Spaceship repository; only your local copies go. If you pushed them to your own repository, delete them there too, for example `git push origin --delete v1.4.0`.

From then on run only `pnpm engine:update`.

## Keep updates easy

- **Change the design in `site/`**, never in `src/`: see [Individual design](custom-design.md). Generated design files are yours and are not updated; `pnpm theme:diff` shows how they differ from the current defaults.
- **Put settings in `site/config.ts`.** Only `author`, `title`, `desc` and `website` are required; every other setting has a default in the engine, and the build reports invalid values by name. A setting added by a later version needs no change in your file. You may add settings of your own for your components.
- **Import only public engine modules** from your files and posts. They keep their names across updates:

  | Module                                                                                                                                                                 | Contents                                                                                   |
  | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
  | `@/config`                                                                                                                                                             | `SITE`, the complete settings, and the `SiteConfigInput` type for `site/config.ts`.        |
  | `@/mdx`                                                                                                                                                                | Components for MDX posts: `Mermaid`.                                                       |
  | `@/design/components`                                                                                                                                                  | `Header`, `Footer` and `PostCard`, yours when you have them.                               |
  | `@/design/post`                                                                                                                                                        | `CTABlock` and `SeriesNavigation`, for your post page.                                     |
  | `@/design/helpers`                                                                                                                                                     | `getMessages`, `getLocale`, `formatDate`, `getLangFlag`, `getLanguageName`, `getReadTime`. |
  | `@/design/types`                                                                                                                                                       | Props types such as `HomePageProps` and `HomeLayoutProps`.                                 |
  | `@/components/Search.svelte`, `ThemeToggle.svelte`, `LanguageSelector.svelte`, `Breadcrumbs.svelte`, `TableOfContents.svelte`, `SocialShare.svelte`, `Comments.svelte` | Engine controls for your header, footer and pages.                                         |
  | `@/site-assets/*`                                                                                                                                                      | Files in `site/assets/`.                                                                   |

  Other files in `src/` may be renamed or removed by any update.

- **Keep your own components in `site/`**, for example in `site/components/`, and import them with relative paths.
- **If you must change an engine file**, keep the change small: the next update merges it or reports a conflict, which you resolve once.
- **Add dependencies with `pnpm add`**: the update keeps them in `package.json`.

## For maintainers

Each release tag `vX.Y.Z` sets `"version": "X.Y.Z"` in `package.json` and `"ref": "vX.Y.Z"` in `site/engine.json`, so a site created from the release knows its engine version. A test checks that the two match in the Spaceship repository; a site that removes `version` skips it. `CHANGELOG.md` belongs to the Spaceship repository only and is not an engine file. Paths owned by the engine are listed in `scripts/engine-files.ts`.
