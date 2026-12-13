# Loganth’s World

Explore a miniature tropical planet built with Next.js, React Three Fiber and Three.js. The world has seven destinations, including the Tech Stack Lab and Project Observatory. The World guide opens every section without requiring movement.

## Run locally

Use Node 24 and npm. No API token or paid service is required.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production check, run `npm run build` followed by `npm start`. The server routes power GitHub synchronization. An old `out/` directory is not a deployable copy of this version.

## Controls

| Input | Action |
| --- | --- |
| W, S or up, down | Walk forward or back. Accelerate or brake on the Bullet |
| A, D or left, right | Turn |
| Shift | Hold to run |
| E | Enter a nearby building |
| F | Mount or dismount at a safe stop |
| Space | Handbrake |
| R | Recover near the studio |
| Escape | Leave a detail, close a panel or return to the overview |
| Drag, wheel or pinch | Orbit and zoom |
| Speaker | Toggle waves and motorcycle sound |

Use separate touch buttons on phones. The guide’s numbered markers travel to the corresponding front doors. Select an entry’s name to read it directly. In the lab, drag a sphere to throw it or select one to focus. List view supports keyboard navigation. Reduced motion defaults to direct browsing with optional 3D. Without WebGL 2, use Browse portfolio.

## Configuration and publishing

The Vercel project uses the Next.js preset and `vercel.json`. Import the repository at this folder or use `vercel deploy --prod` in the linked project. Set optional variables through Vercel project settings or locally in `.env.local`. See `.env.example`. Keep all tokens server-side.

| Variable | Purpose |
| --- | --- |
| GITHUB_TOKEN | Optional read-only access to public repositories and published releases. Increases the REST quota. |
| GITHUB_EXCLUDE | Comma-separated repository names or numeric IDs. IDs survive renames. |
| GITHUB_WEBHOOK_SECRET | Optional shared secret for signed JSON POSTs to `/api/github-webhook`. Subscribe to push, repository and release events where available. |

The gallery reads `/api/projects` when opened, when the tab becomes visible, and every 200 seconds while open. A six-minute Next.js data cache revalidates on demand. Reads during revalidation may return the previous version. Active visitors normally see changes within 15 minutes. There is no background cron when the site is idle. A signed webhook invalidates the tag for faster refresh. New repositories are found through account pagination without configuring a webhook for each one.

The server collects all public owner pages before replacing the collection, uses page ETags, merges by numeric ID, and refreshes release information even when the push date is unchanged. Anonymous sync uses public Atom release feeds to save REST quota. Token-based sync requests the latest published release from REST. README excerpts use the default branch’s README.md. Demo buttons require a successful public HTTPS HEAD response on a supported hosting domain. Redirects, protected pages, custom domains and HEAD-blocking deployments can be omitted.

Transient failures retain the last good data in the running process, the browser and a bundled public snapshot. A cold instance without a usable cache may serve that older snapshot. Run `node scripts/snapshot.mjs` only to renew the bundled recovery data. Routine updates need no deployment. Quotas and outages can delay synchronization.

## Source and assets

- `lib/profile.js` holds personal details, featured projects and image paths. `lib/tech.js` defines the technologies. `lib/land.js` defines landmarks, roads and the planet radius.
- `lib/avatar.js`, `lib/bullet.js` and `lib/mesh.js` build the character and motorcycle at runtime. These are original stylized procedural meshes based on supplied references. They are not a face scan, factory CAD model or manufacturer-endorsed product. The tank lettering and mechanical details are simplified.
- `app/controller.js`, `lib/interaction.js` and `app/player.js` handle commands, proximity and transitions. `lib/orbs.js` runs bounded collision steps for the 3D lab. The observatory uses perspective CSS transforms for the floating gallery and native controls for search and filters.
- `public/models/index.json` maps optional static scenery to local GLBs, for example `{"studio":"/models/studio.glb"}`. Supported keys are studio, nexmind, tejas, earvan, chai, palm, rain-tree, mango-tree and oval-tree. Use exact casing. Embedded textures and Meshopt compression are supported. A missing model keeps the built-in scenery. Blender’s optional `scripts/prepare-model.py` can prepare reviewed scenery. The legacy Tripo scripts are offline tools and are never called by the app. They can incur charges if explicitly run. Legacy character exports do not replace the custom riding rig.
- `docs/screenshots/` contains the original world and character views plus browser captures of the changes.

## Credits

Loganth supplied the portrait, references and portfolio content. Project information and social preview cards come from [LoganthP on GitHub](https://github.com/LoganthP). Individual projects retain their own licenses. Technology artwork includes [Skill Icons](https://github.com/tandpfun/skill-icons) under MIT, with notice in `public/tech/LICENSE.txt`, the [Simple Icons](https://simpleicons.org/) LeetCode mark, and the custom RAG, LangChain, FAISS, ChromaDB and n8n images from [Loganth’s profile assets](https://github.com/LoganthP/LoganthP/tree/main/assets/tech-logos). Brand names and marks belong to their respective owners. Fraunces and DM Sans are distributed through Fontsource under the SIL Open Font License. Interface icons use Lucide under its ISC license. Three.js, React and React Three Fiber are MIT licensed. Ocean and engine audio are synthesized locally.

## Verification

```sh
npm test
npm run check:island
npm run build
npm start
```

With the server running, use a separate terminal and Python Playwright. Install the Python package and Playwright browsers first. Chrome and Edge tests use their installed desktop channels.

```sh
python -m pip install playwright
python -m playwright install firefox webkit
python tests/browser.py http://localhost:3000 chrome desktop
python tests/browser.py http://localhost:3000 msedge android
python tests/browser.py http://localhost:3000 firefox firefox
python tests/browser.py http://localhost:3000 webkit ios
python tests/browser.py http://localhost:3000 chrome fallback
python tests/resilience.py http://localhost:3000
```

The mobile cases simulate touch and viewport dimensions. WebKit on Windows does not establish Safari or physical phone performance. The GitHub tests use controlled HTTP responses for changes, pagination and failures. They never mutate the live account. This JavaScript project has no independent lint or type-check script.
