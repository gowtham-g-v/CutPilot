# CutPilot

Captions and short-video editing in the browser, with accounts, tokens and an admin panel. Editing and export run on the user's device; the server holds accounts, tokens, orders and settings.

Captions are written in one of two ways:

- **ElevenLabs Scribe**, when an admin adds an API key in Admin > Site > Speech service (or sets `ELEVENLABS_API_KEY`). Fast, and much better for Tamil and other Indian languages. The sound of each video is sent there and billed to that account. The key is stored in the database and never sent to a browser.
- **On the device** with Whisper, when no key is set, and always for English translation. The first use downloads 80 to 250 MB.

Needs Node 22.13 or newer.

    npm install
    npm run dev                    # http://localhost:5199
    npm run site                   # stable copy on http://localhost:5199, for everyday use
    npm test                       # server rules
    npm run build && npm start     # production, http://localhost:8080

The first account created becomes the admin. Create yours before anyone else can reach the site. The admin panel is at `/admin`.

## Where things are
- `server/api.mjs` accounts, tokens, orders and admin. Data is in `data/cutpilot.db` (SQLite); back this file up. Settings: `PORT`, `CUTPILOT_DB`.
- `server/defaults.mjs` starting name, prices and costs. After that, change them in the admin panel.
- `src/pages/admin.tsx` admin panel. `src/lib/skins.ts` and the `[data-skin]` rules in `src/styles.css` hold the themes.
- `src/pages/content.ts` page copy. `src/engine/` captions, effects, speech and export. `src/editor/` the editor.

## Before going live
- Host it on a server that runs Node, over HTTPS, with a proxy that sets `X-Forwarded-Proto` and `X-Forwarded-Host`.
- Payments are manual: users send an order, an admin approves it. Connect a payment provider to automate this.
- Emails are not verified and there is no reset email; an admin resets passwords.
- Export runs in the browser, so a skilled user could avoid the token charge for it.
- The privacy and terms pages are drafts.

## Motion graphics

309 graphics live in `src/engine/motion.ts` (first set), `motion-social.ts` (13 networks), `motion-more.ts` (everything else) and `motion-pics.ts` (picture animations that keep the picture's shape), with shared drawing helpers in `motion-kit.ts`. Each entry can declare `img` (accepts a picture), `dark` (Light/Dark switch), `f` (extra text fields) and `box` (its size in the preview). The network symbols are simplified drawings; they belong to their owners.


## Cut, crop and added videos (Premium)

- `src/engine/cuts.ts` cuts the main video. A project keeps the parts to play (`clips`) in seconds of the original file, so nothing is lost: dragging a part back out restores the video and its caption words (`bin`).
- `src/editor/Crop.tsx` is the crop window, used for the main video, pictures, overlays and picture animations.
- `src/engine/players.ts` stores and plays uploaded videos. They can be a background (`vid:` ids), an overlay (item kind `video`) or the content of a picture animation. They repeat when an item is longer than the file.
- Admins choose which of these tools need Premium in Admin, Site. They give Premium to a person in Admin, Users. The editor checks before each tool is used and the server checks again at download. Rendering happens in the visitor's browser, so this is an access rule, not copy protection.
- `src/editor/Bin.tsx` is the My clips tab: every upload in this browser, with preview, names, choosing a part, placing and deleting. Clips can be dragged onto the timeline.
- Layout effects frame the video with `frameIn` in `src/engine/effects.ts`. Fit face (`faceOver` in `segment.ts`) finds the face with MediaPipe in the browser; its small model is fetched from Google the first time.
- A caption can have its own template (`st.tpl`). `styleOf` and `templateOf` in `src/engine/captions.ts` decide its look.
- `src/engine/spell.ts` finds the English word behind one written by its Tamil sound ("atjast" is "adjust"). Its word list is `spell-words.ts`: add words there, and Tamil words it must leave alone to `KEEP`. The Captions tab (`src/editor/Spell.tsx`) shows suggestions; corrections are remembered per browser.
- `src/engine/gl.ts` holds the realistic transitions as WebGL programs. `stills.ts` makes the last picture of the outgoing shot, and `scenes.ts` finds changes of shot.
- `src/engine/layers.ts` decides drawing order (`p.z` once an item has been moved). Effects act on the video, backgrounds and clips that fill the screen, or on everything with `p.all`.
- Uploaded audio is item kind `audio`; `mix.ts` sets its volume, fades and ducking for both preview and export.
