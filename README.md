# FlowSnap

Turn a sequence of screenshots into an editable user-flow diagram. Runs in the browser without an account, tracking scripts, package installs or an upload server.

## Try it

Open index.html in a modern desktop browser. The hiking example is original sample artwork. Add your own screens to replace the untouched example, or start with File → New blank flow.

1. Drop PNG, JPEG or WebP files in journey order. Each batch becomes a connected row. You can also paste screenshots.
2. Drag screens to position them. Select a screen and choose Focus to enlarge it. Choose Connect on the selection to start a path from there. Drag the background to pan and scroll to zoom. F fits the whole diagram.
3. Choose Connect (C), then the starting and ending items. Select an arrow and choose Edit to describe the action.
4. Place a decision (D) and connect it to two destinations. Label the paths Yes and No. Add notes (N) for design feedback.
5. Rename the flow in the header. File → Save project downloads an editable .flowsnap.json with embedded images. File → Open project restores it.
6. Export SVG for scalable linework or PNG for slides. Use Print / Save PDF for a PDF through the browser print dialog.

## Limitations

The editor keeps unsaved work in the current tab. Project files and exports include screenshots. Remove private information before sharing. Imported images are scaled to fit 1600 × 3200 pixels. PNG export targets 2×, limited to 8192 pixels per side and 24 megapixels. For large diagrams prefer SVG. Automatic arrangement uses creation order and does not route around obstacles. Move screens to clear overlaps.

## Development

Serve the directory locally with Python and open tests.html on the same server.

    python -m http.server 8741 --bind 127.0.0.1

The dependency-free test page exercises the sample, synthetic PNG imports, connections, history, saving, reopening and rendered export pixels. Include a small fictional example and browser details with a bug report.

MIT licensed. See LICENSE.
