# Visual verification in PCS Foreman 0.4

Run these commands in the project folder. The CLI uses Node 18 or newer. All code ships inside the Foreman HTML. No package manager, download, service, account or API key is needed. The verification code stays outside the application.

    node tools/foreman.mjs visual --self-test
    node tools/foreman.mjs visual

The first command exercises the kit, including a deliberate visual regression, blocked integration and successful retry. Add --require-browser to the self-test to also exercise a real browser capture of the bundled canvas demo. The second command checks the project's scenes. A completed job uses its merged output. During a job it uses the current base. For a worker's pending changes use the worker check below.

## Choose what to verify

- A browser scene drives an installed Chrome, Edge or Chromium through private process pipes. Foreman starts a temporary profile, isolates each capture, sets viewport and random seed, runs project setup and checks a screenshot. It also listens for uncaught errors, console errors, WebGL context loss, shader compilation and link failures. Set the environment variable PCS_BROWSER to an executable path if discovery misses it. Browser automation needs a functioning local executable and the graphics features the application uses.
- A Node scene uses the project's own drawing function or a software renderer. It can run in a terminal with no browser. Define its scope precisely. A mesh preview checks geometry. It cannot certify the live shaders, UI or compositing.
- Two PNGs can be compared directly. Open the packed HTML in a browser and expand **Compare two screenshots offline**, or run the command below. The CLI reads raw PNG samples. Browser canvas decoding can round partially transparent colors.

    node tools/foreman.mjs visual after.png --base before.png

The PNG reader accepts non-interlaced 8-bit RGB or RGBA up to 4096 pixels per side. Both images must have matching dimensions. The packed page also exposes window.PCSVisual.compareFrames(before, after, options). Pass objects with width, height and data, a Uint8Array of RGBA bytes. It returns ok, problems, stats and a diff frame. This API works offline without Node.

## First project

Copy the contents of tools/examples/visual-demo into a fresh working directory. Use the kit there, or point to its foreman.mjs. The ridge example draws from the very same module in HTML and in a worker. The order is a refactor that should preserve every pixel. An independent screenshot check on a single HTML file is also available without config.

    node tools/foreman.mjs visual revised.html --base approved.html

If the files are elsewhere, use --project DIR to select the folder containing the config. A lone HTML file with no reference or approved images is rendered twice to check repeatability. The scene list for automatic jobs belongs under visual in foreman.config.json. Existing projects without scenes keep their static and behavior gates and report visual checks as unconfigured.

    {
      "visual": {
        "scenes": [
          {
            "id": "ridge", "driver": "node", "adapter": "ridge.mjs",
            "width": 320, "height": 180, "modules": ["RIDGE"],
            "compare": {"threshold": 0, "maxChanged": 0, "maxMAE": 0, "minStdDev": 3}
          },
          {
            "id": "layout", "driver": "browser", "required": false,
            "width": 960, "height": 600, "seed": 1,
            "ready": "document.querySelector('canvas') != null",
            "setup": "({ width: document.body.clientWidth })",
            "settleMs": 100, "timeoutMs": 30000,
            "compare": {"threshold": 12, "maxChanged": 0.01, "maxMAE": 3}
          }
        ]
      }
    }

Each scene id starts with a letter or digit. Use letters, numbers, hyphens and underscores. List relevant PCS names in modules so a failure can be routed back to the current owners. This list suggests where to look. A matching owner alone does not establish causality.

Place trusted adapters at the top level of foreman.visual/. A Node adapter is an ES module exporting the following function.

    export async function render({file, scene}) {
      // Read the supplied path every time. Draw into an RGBA Uint8Array.
      const {width, height} = scene;
      const data = await drawFromProject(file, width, height, scene.options);
      return {width, height, data, facts: {__fail: []}};
    }

The complete ridge adapter is in tools/examples/visual-demo/foreman.visual/ridge.mjs. Each invocation gets a new worker with a timeout. Workers and Node VM contexts are not security sandboxes. Run trusted project files only.

For browser scenes, init runs before page scripts. ready is a JavaScript expression polled after page load. waitMs delays setup, and settleMs delays the screenshot after setup. Use setupFile instead of setup for a longer expression in foreman.visual/. A setup expression may return a promise of JSON facts. It can read window.__pcsScene.id and window.__pcsScene.options. An array of error messages in facts.__fail fails either driver even if every pixel matches. Other facts are recorded for review. Stop clocks and animation loops, seed game randomness and advance to a fixed tick. Wait for content and fonts. A random seed alone cannot freeze time. Optional clip uses [x,y,width,height] within the browser viewport.

## Rules for the lead and workers

1. Before init, decide which scenes protect the requested behavior. Review the references. For a new scene without an approved image, Foreman captures the current source and candidate in the same run. Init checks the source. Start checks that stubs preserve it. Scene recipes, adapters, pinned images and source fingerprints form the job's visual contract.
2. For each worker, run the command below. Set visual.checkWorkers to true to include it in ordinary check calls. Worker checks and intermediate waves defer minimum change assertions to the final wave. The maximum drift and error gates still apply.
3. Integrate runs every configured scene on the merged candidate before publishing each wave. A failure withholds output, clears that wave's accepted list and keeps each worker's edits. Inspect the failure, fix the owned modules and integrate again. Neither --no-smoke nor --accept-probe disables the visual tests.
4. Summarize passes, failures and skips separately. Review the actual images when appearance is part of the request. A small diff cannot judge composition, intent or visual quality.

    node tools/foreman.mjs check ORDER_ID --visual
    node tools/foreman.mjs integrate
    node tools/foreman.mjs visual --scene ridge,layout
    node tools/foreman.mjs visual --require-browser

Scenes are required by default. A browser scene with required set to false can skip only when the executable is unavailable. Once launched, errors still fail. --require-browser makes missing browser coverage fatal and requires a selected browser scene. To enforce it at publication, use integrate --require-browser. The standalone command exits 0 on a pass with at least one scene checked, 1 on a visual failure and 2 on all skipped or command/config errors.

## Evaluate a change

The comparator counts a pixel if any RGBA channel differs by more than threshold (default 12). maxChanged is a fraction (0.01 means 1%). maxMAE is the mean absolute error across all sampled RGBA channels on a 0–255 scale (default 3). minStdDev rejects nearly flat captures and defaults to 1 for scene checks. If a varied reference becomes uniform the check fails even with wide limits. A mask list called masks contains excluded [x,y,width,height] rectangles in the captured frame. Overlap counts once. Masking the whole image is an error.

Use a narrow change allowance in orders.json only when a specific appearance change is intended. The following plan requires a visible change in 1–8% of the samples for the ridge scene, with a mean channel error of at most 6. Every other scene keeps its original limits. A planned change cannot silence runtime errors or blank frames.

    {"expect":{"visualChanges":{"ridge":{"minChanged":0.01,"maxChanged":0.08,"maxMAE":6}}}}

Use --base FILE for a direct A/B check that bypasses pinned references for that command. To save a known-good reference between jobs, inspect the report first and then run the following command on the approved file. Always select the desired scenes. Foreman renders the selected file twice and writes references only when every requested capture passes. Existing references require --record --replace. Neither check nor integrate can silently approve a new image.

    node tools/foreman.mjs visual approved.html --scene ridge --record

Prefer comparing browser captures on the same machine. Drivers, font rasterization and GPUs may produce small differences. Favor repeatable scenes and tight masks over raising tolerances globally. Recheck the final output and update approved references only after reviewing an intentional change.

## Evidence and handoff

Each run writes report.json, report.html and a frames directory below .foreman/visual/. Labels include baseline, stubs, worker-ID, wave-N, manual, image and record. Open report.html offline for the wipe slider, separate views and highlighted changed pixels. Read report.json for scene results, references, metrics, recorded facts, input hashes and image paths. Repeating the same label replaces its previous evidence. Preserve a copy separately if needed.

The pack command includes the kit, tests, configuration, adapters and explicit reference files under foreman.visual/baselines/. Generated reports, unapproved captures and temporary browser profiles stay out of the bundle. The next AI can regenerate the evidence with the same commands. A kit-only pack omits project code and references.
