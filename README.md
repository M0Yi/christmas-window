# Christmas Window

A little Alpine village for your TV, projector, or spare monitor. Snow drifts past the glass, candlelight flickers on the sill, and a sleigh crosses the moon. Follow the spark it leaves behind to the Christmas tree.

**[Open the live window](https://m0yi.github.io/christmas-window/)** · **[Download the offline player](https://github.com/M0Yi/christmas-window/releases/latest/download/christmas-window.html)** · [Source ZIP](https://github.com/M0Yi/christmas-window/archive/refs/heads/main.zip) · [中文版](https://gitee.com/mymoyi/christmas-window)

![Four reindeer pull a sleigh past the full moon above snow-covered chalets. Candles and a mug of cocoa sit on the windowsill.](docs/preview.jpg)

**36-second loop** · **1920 × 1080** · **30 fps** · **Three stereo tracks** · **MIT**

## Open the window

On the [live site](https://m0yi.github.io/christmas-window/), the snow starts as soon as the scene loads. Tap **Enable sound** to load the three audio tracks. On a phone, turn it sideways for a wider view.

For offline playback, open the downloaded HTML file in a browser. If you downloaded the source ZIP, extract it and open `index.html` at the top level. The player contains the entire scene and all three audio tracks, so it works offline without installing anything.

The mixer lets you adjust each track separately. For a quieter scene, turn the music down and listen for the bells moving from left to right.

| Action | Control |
| --- | --- |
| Enter or leave full screen | Double-click the scene or press F |
| Pause or resume | Space |
| Mute or unmute | M |
| Close the mixer | Esc |
| Show the controls again | Move the pointer or tap the scene |

For a TV that plays video files, [render an MP4](#render-an-mp4) and set the player to repeat one file.

## How the loop works

The animation calculates each frame directly from a clock that wraps every 36 seconds. The last frame sits one frame interval before the first, so the snow keeps moving across the seam. The three audio buffers start together and loop on the same Web Audio clock. Once sound is enabled, the animation follows that clock.

The sleigh track has long silent passages. The build removes only complete zero samples at either end, then the player restores their exact positions in the audio buffer.

## Make it yours

```sh
git clone https://github.com/M0Yi/christmas-window.git
cd christmas-window
```

| File | What to change |
| --- | --- |
| [winter.js](chalet/assets/winter.js) | Snowfall, aurora, chimney smoke, candlelight, steam, tree lights, and window masks |
| [flight.js](chalet/assets/flight.js) | Flight path, reindeer gait, Santa's wave, and the trail of sparks |
| [chalet.png](chalet/assets/chalet.png) | The background plate. The masks and light positions follow this image. |
| [Audio assets](chalet/assets/) | `hearth.wav`, `sleigh.wav`, and `score.wav`. Each is 36 seconds of stereo, 48 kHz, 16-bit PCM. |
| [web/](web/) | Player markup, controls, keyboard shortcuts, and Web Audio mixer |
| [window.html](chalet/compositions/window.html) | The HyperFrames scene and timeline |

Try changing the length of the `snow` array in `winter.js` for a snowier night. If you change the sleigh's `xAt` function, check that the bells and the falling spark still line up.

### Rebuild the offline player

Edit the source files above, then run these commands from the repository root. The build uses only the Python 3 standard library. It overwrites the generated `index.html`.

```sh
python3 scripts/build.py
python3 scripts/build.py --check
```

### Publish a live window

The live player shares the offline player’s animation and controls. It loads a WebP background first, then downloads three MP3 tracks when you enable sound. The uncompressed source audio stays in `chalet/assets/`.

Install `cwebp` and FFmpeg with `libmp3lame`. Run the following command from the project root, using your own Pages URL for link previews.

```sh
python3 scripts/build_pages.py --url https://m0yi.github.io/christmas-window/
```

Commit the generated files in `docs/`. In **Settings → Pages**, use **Deploy from a branch**, select `main` and `/docs`, and save. Future pushes to `main` publish the files in that directory.

### Render an MP4

Install Node.js 22.19 or later, npm, FFmpeg, and FFprobe. The first install and HyperFrames CLI download require an internet connection. From the repository root, run the following commands.

```sh
cd chalet
npm ci
npm run check
npm run render
```

The resulting `christmas-window.mp4` appears at the repository root. Run `npm run dev` in `chalet` for the HyperFrames preview. To edit in the HyperFrames desktop app, run `npm ci` and `npm run setup` there, then open the `chalet` folder in the app.

## Credits and license

Created by [MoYi](https://github.com/M0Yi) and released under the [MIT License](LICENSE).

The background was made with OpenAI image generation. The fireplace, bells, and original instrumental score were generated with OpenAI Sound and mixed as separate tracks. The preview is a frame from the animation.

The offline player uses Canvas 2D and Web Audio. The optional video project uses [HyperFrames](https://hyperframes.heygen.com/) and [GSAP](https://gsap.com/standard-license/), which retain their own licenses.
