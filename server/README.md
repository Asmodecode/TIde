# TIde's extension registry

A Cloudflare Worker with an R2 bucket. See `src/worker.ts` for the API.

## Deploy (once, with your Cloudflare account)

    cd server
    npx wrangler login
    npx wrangler r2 bucket create tide-extensions
    npx wrangler deploy

R2 has to be switched on in the Cloudflare dashboard first. `deploy` prints the registry's address.
Add rate limiting for `/publish` in the dashboard (Security → WAF).

## The admin key (once)

Approving needs `ADMIN_KEY`, a long random secret. This makes one, keeps it where only you can read it, and
gives it to the Worker:

    mkdir -p ~/.config/tide-admin && (umask 077; openssl rand -hex 32 > ~/.config/tide-admin/key)
    npx wrangler secret put ADMIN_KEY < ~/.config/tide-admin/key

To change it, do the same again.

## Another admin

They can approve, reject and remove anything, including what you published, so give a key only to someone
you trust completely. Make theirs, give it to the Worker, and send them the file privately:

    (umask 077; openssl rand -hex 32 > ~/.config/tide-admin/<name>.key)
    npx wrangler secret put ADMIN_KEY_<NAME> < ~/.config/tide-admin/<name>.key

To take it away: `npx wrangler secret delete ADMIN_KEY_<NAME>`.

Admins (their GitHub names are in `ADMIN` in `wrangler.toml`) can publish any id, including each other's
updates. An extension the web version installs by itself (`DEFAULTS` in `src/worker.ts`) is approved or removed
only with the main key, `ADMIN_KEY`.

Extensions from a verified publisher have a tick. Admins are verified; add others' GitHub names to `VERIFIED`
in `wrangler.toml` and deploy.

## Web Tools' downloads

    npx wrangler r2 object put tide-extensions/public/assets/webtools/<name> --file <file> --remote

The names are `bzImage`, `seabios.bin`, `vgabios.bin`, `cedev.cpio.zst`, and `SOURCE.txt`, from the
`web` branch of XSamuraiCoder/timeos-kernel; and for the 64-bit machine `qemu.js`, `qemu.wasm`,
`qemu.worker.js`, `bios-256k.bin`, `kvmvapic.bin`, `linuxboot_dma.bin`, `vgabios-stdvga.bin`, `bzImage64`
and `system.img`, from its `web64` branch. Raise the extension's version when they change.

## Publish and approve

    export TIDE_REGISTRY=<the address> TIDE_TOKEN=<fine-grained GitHub token with no permissions>
    node cli.mjs publish ../path/to/extension
    export TIDE_ADMIN_KEY=$(cat ~/.config/tide-admin/key)
    node cli.mjs pending
    node cli.mjs get <file>                # read it first
    node cli.mjs approve <file> <sha256>   # the sha256 that get printed

## Test

    node --test test/worker.test.mjs

## TIde's own extensions

Their sources are in `../extensions/`, which is not in git. Raise a `version`, then `node server/publish-own.mjs` (uses wrangler's login).
