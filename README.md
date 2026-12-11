# Rock and Scroll

A lyrics app for churches: read song lyrics, and build presentations that are shown from the app or exported to PowerPoint.

The app is being rebuilt from scratch. Start with [docs/](docs/README.md):

- [docs/features/](docs/features/README.md): what the app does
- [docs/tech/](docs/tech/README.md): how it's built
- [docs/roadmap.md](docs/roadmap.md): build order

The previous app is preserved under the git tag `legacy-v1`.

## Development

Needs Node 24 and pnpm 12. Then:

```sh
make setup   # check Node, install dependencies
make dev     # website at http://localhost:3000
make check   # everything CI runs, before pushing
```

Run `make` to list all commands. Setup, repo layout and how to work on the code: [docs/development.md](docs/development.md).
