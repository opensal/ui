# The OpenSal UI install tool

Not released yet. This folder is where it is built and tested.

It copies OpenSal UI components into a React or Expo project. The files become yours to change, and the tool keeps track of which ones you did.

| Command | What it does |
|---|---|
| `opensal init` | Finds out what kind of project it is, writes the colors and adds one line to your CSS file |
| `opensal add <item...>` | Adds items with every file and package they need |
| `opensal connect <clinikehr\|own-api\|mock>` | Writes the server route for records. It refuses everyone until you say who may see what |
| `opensal update` | Moves every item to the version of the tool you run |
| `opensal status` | Lists what is installed and which files you changed. With `--strict` it fails if anything differs, for your own checks |
| `opensal list [words]` | Finds items |

`--dry-run` works with `init`, `add`, `connect` and `update`. It shows what would happen and changes nothing.

## What it promises

- **It keeps your changes.** A file you edited is left alone and named. Only `--overwrite` replaces it.
- **It checks every file.** Each one has a SHA-256 hash. If one is wrong, nothing is written. The hashes go in `opensal.json`, which you commit.
- **It stays in your project.** A path or a link that leads outside is refused.
- **It sends nothing.** The components are inside the package, so there is no download and no tracking. Only your package manager uses the network, to add the packages the components need.
- **It never asks for a key or writes one.** The route for ClinikEHR reads `CLINIKEHR_API_KEY` from your server.

## Working on it

```sh
npm run cli:build     # puts the components in cli/files.json, which isn't committed
node --test tests/cli.test.mjs
npm run check:tool    # installs every item into new Vite and Expo apps
```

`package.json` is marked private, so npm refuses to publish it.
