# Contributing

Thanks for helping to make Lite Icons better. The most useful things you can send are clear bug reports and ideas.

| You want to | Go to |
| --- | --- |
| Ask for an icon | [Icon request](https://github.com/rahmanhp/liteicons/issues/new?template=icon-request.yml) |
| Report a bug or ask for a change | [Issues](https://github.com/rahmanhp/liteicons/issues/new/choose) |
| Ask a question or talk an idea through | [Discussions](https://github.com/rahmanhp/liteicons/discussions) |
| Report a security problem | [SECURITY.md](./SECURITY.md), not a public issue |

Does an icon look wrong? Name the icon, its style and size, the package you use, and add a picture at a large size.

Components, fonts and logos have their own places: [Lite](https://github.com/rahmanhp/lite/issues),
[Lite Fonts](https://github.com/rahmanhp/litefonts/issues) and [Lite Logos](https://github.com/rahmanhp/litelogos/issues).

## Before you send code

Lite Icons is public to read, but not open source (see [LICENSE](./LICENSE)). One person looks after all of it.

- **Open an issue first** and wait for an answer. A pull request without one may be closed, however good it is.
- Keep it to one small thing: a bug, a typo, a missing label for screen readers. New icons and changes to a drawing start
  as an icon request, not as a pull request.
- Send only your own work. When it is merged, it falls under the [LICENSE](./LICENSE) of this repository.

## Pull requests

1. Fork the repository and start from `dev`. Pull requests go to `dev`, never to `staging` or `main`.
2. Set it up with [DEVELOPMENT.md](./DEVELOPMENT.md), and run the checks it lists before you push. [TESTING.md](./TESTING.md)
   explains the tests.
3. Never edit a generated file by hand: `figma-plugin/ui.html` and the Swift files in `native/` are built by scripts.
4. Write commit messages as [Conventional Commits](https://www.conventionalcommits.org), such as `fix: keep the menu open`.
5. Fill in the pull request template, with a picture in Light and Dark when something looks different.

Never put passwords, tokens or personal data in a commit, an issue or a picture: everything here is public at once.
