# Saving work and going back

Three rules keep everything recoverable:

1. `main` always works. Changes are made on another branch first.
2. Going back is a new commit. Nothing is erased, so it can be undone too.
3. Never use `git push --force` or `git reset --hard` on `main`.

## Before going back

Run `git status`. If it lists changes you want to keep, commit them on a branch.
To put them aside instead, run `git stash -u`, and `git stash pop` to get them back.

## See the versions

```bash
git fetch --tags
git tag -n              # saved versions
git log --oneline       # every change, newest first
```

## Look at an old version without changing anything

```bash
git switch --detach v0.1.0
npm ci
npm run dev
git switch main         # return to today, then run npm ci again
```

## Return the whole site to an old version

```bash
git switch main
git pull
git switch -c back-to-v0.1.0
git restore --source=v0.1.0 --staged --worktree -- :/
git commit -m "Return to v0.1.0"
npm ci
npm run check
```

Then publish the branch and merge it, as in "Make a change" below.

## Changed your mind? Undo the return

Find the "Return to…" commit with `git log --oneline`, then, on a new branch:

```bash
git revert <commit>
```

The newer site is back. You can go back and forth as often as you like.

## Undo a single change, or bring back a single file

On a new branch:

```bash
git revert <commit>                                            # undo one change
git restore --source=v0.1.0 -- src/components/desk/Desk.tsx    # one file, then commit it
```

## Make a change

```bash
git switch main
git pull
git switch -c lamp-color          # a short name for the change
# ...work...
npm run check
git add -A
git commit -m "Change the lamp color"
git push -u origin HEAD
gh pr create --fill
gh pr merge --squash --delete-branch    # once the check is green
```

"Squash" makes each change one commit on `main`, so one `git revert` undoes it.

## Save a version

Do this when you like the state of the site. Add it to `CHANGELOG.md` first, then:

```bash
git switch main
git pull
git tag -a v0.2.0 -m "What is new"
git push origin v0.2.0
gh release create v0.2.0 --verify-tag --generate-notes
```

Never move or reuse a tag: make a new one.

## Not on GitHub

`private/` (the CV with the phone number) and `screenshots/` stay on this computer only.
Keep your own copy of them.
