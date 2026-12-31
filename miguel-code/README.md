# miguel-code

Claude Code with a bear and Miguel's name on it. It is a mod loaded into the
installed `claude`, which itself is not modified.

    ln -s "$PWD/miguel-code/bin/miguel-code" ~/.local/bin/miguel-code

- `mod/`: the header and renames. Test with `claude plugin test miguel-code/mod`.
- `art/bear.txt`: the bear, one character per pixel; run `art/build.mjs` after
  editing it (colors are in there). Terminals without pictures get the block bear in `mod/hooks/bear.ts`.
- `bin/miguel-update`: upgrades Claude Code through Homebrew, checks the mod
  still works, and merges upstream into `main` and pushes it. `miguel-code` runs
  it before opening an interactive session. Ctrl+C skips it, and so does
  `MIGUEL_NO_UPDATE=1`; if it fails, the session opens anyway. Pushing
  upstream's workflow changes needs `gh auth refresh -s workflow`.

Keep changes inside this folder: upstream never touches it, so merges stay clean.
