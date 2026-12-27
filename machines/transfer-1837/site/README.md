# Passing numbers between four sets of wheels

This is a local check for the interactive model. From this folder, run `python serve.py` and open [the test page](http://127.0.0.1:8175/try.html). The server binds to loopback, recognises JavaScript modules on Windows and exits after 15 idle minutes. The included pack works without installing the build tools.

Choose a giving set and an empty receiving set. **Run from start** sets all four numbers. **Continue** takes the next action from the end of the last one, even if playback is paused. Transfer at the same height, one place up or down, or clear a set. Digits that pass either end of the five storeys fall out. There is no connection to the number carriage.

[Side](side.png) and [above](above.png) show the same move. The first set gave 29037 one place up to the fourth. It came to rest at 90370. The other sets retained 81495 and 50926. In this local Chromium run the first worker pose arrived in 208 ms from worker creation. The first image was ready in 383 ms from navigation, including a synchronous pixel read. These times depend on the machine. The pack occupies 961,415 bytes.

## Page interface

Load `wheels.pack` with the site's [unpacker](../../../site/js/machine.js), load `rest.json` next to it, and start `wheels-worker.js` as a module worker. Leave [machine.mjs](../machine.mjs), its two relative imports, [model.json](../model.json) and [cage.json](../cage.json) one directory above the worker. They are the only runtime inputs for the calculations. The pack is already gzip compressed. Serve its raw bytes, without an extra Content-Encoding declaration for that inner layer.

```js
const w = new Worker('./wheels-worker.js', {type:'module'});
w.onmessage = ({data:r}) => {
  if (r.part != null) return;
  if (r.failed) throw Error(r.failed);
  console.log(r.read, r.stop, r.n, r.wide);
};
w.postMessage({id:1,start:['29037','81495','50926','00000'],
  do:[{from:1,to:4,up:1}],change:''});
w.postMessage({id:2,start:null,do:[{from:4,to:1,up:-1},{clear:2}]});
```

- Sets are numbered 1 to 4, with up equal to −1, 0 or 1. Each input is a string of one to five digits with units last. Give an empty action list to get a single pose. Requests are queued in order. A null start keeps the actual bearings, including backlash and the arm half-turn. Omit change to keep the current setting. An empty string restores the intact assembly. After a jam, give fresh numbers.
- Each reply carries the request id. Progress has `part` between zero and one. A finished reply has `read` with all four strings and `stop` null or the obstruction. The film ends at the last admissible pose. An invalid request has `failed`.
- `data` is a transferable Float32Array of `n` rows, each `wide` = 94 floats. Row zero is the starting position. Time in seconds is row divided by 60. Each stage gives the zero-based move index, name and start and end times. Every displayed row is a sampled solution, retaining the stage ends. A full stroke lasts 7.50 to 7.54 seconds. Its longest stage is the sweep.
- Read `run.each` for each storey in turn, bottom first, followed by `run.all` once. Each entry is clockwise degrees and lift in inches. Subtract the corresponding pair in `rest.json`. Follow [try.js](try.js) for the rotation by the negative angle around world Y through `run.axis[body]` in the XZ plane. One inch is .0254 metre. The wedge's second value is travel outwards along `run.slide.wedge` in XZ. The frame is fixed.
- Solid index is body index times five plus storey. There are 75 regular solids and one independently turning end of L, named `cap` in `run.single`, at index 75 only. Its height is already in its matrix. No sixth register is present. Every LOD uses the same corner table. Variants can share parts of the arrays, so respect each offset and count.
- For `lug`, use geometry `run.filed` on solid zero only. For `pegs` or `both`, substitute `run.bare[storey]` on the peg assemblies. Their shafts and bearings remain. For `wedges` or `both`, hide the wedge assemblies. For `frame`, hide the fixed frame. The half-inch stroke and prescribed axes remain the same. This experiment cannot model what would collapse without supports.
- The demo also accepts `?change=pegs`, `?ao` to inspect openness alone and `?lod=1` or `?lod=2` for the two coarser views.

## What changed when parts came out

[Predictions](predictions.md) were committed before the runs. Starting with two numbers and two empty sets, give 1 to 4 level, 2 to 3 up, 3 to 2 down, 4 to 1 level and 1 to 3 up. Stop on obstruction.

| Starting pair | Intact final readings | Without pegs, also without both | Without wedges, maximum final error | One lug filed, peak change in units angle | Without frame |
|---|---|---|---|---|---|
| 07830, 01290 | 00000 01290 78300 00000 | S0 misses L1 by −0.23172° | 0.30006° | 0° | Identical |
| 12345, 00917 | 00000 00917 23450 00000 | S4 misses L5 by +0.26216° | 0.30006° | 0.03471° | Identical |
| 99999, 00001 | 00000 00001 99990 00000 | S4 misses L5 by +0.26216° | 0.30006° | 0.03471° | Identical |

All six obstructions occur on the second move, the first upward shift, as S rises through .157 inch. Without wedges alone the final figures are correct despite the angular error. With the first lug of the first set's units wheel removed, the opposite lug still takes the push. In the first example that wheel starts at zero and the sampled units angle is unchanged. With the frame hidden the films match byte for byte.

## Reproduce the checks

Use Node.js 22.22 and Python 3.14. For the Python checks install NumPy 2.4.1 and Shapely 2.1.2. The model and precomputed pack are included.

```sh
node test.mjs
python lighting.py
python shadows.py
python cuts.py
python cuts.py more
python overlap.py
python overlap.py challenge
```

The test runs the actual worker in a separate Node isolate with a local file transport. Against direct calls of the machine, all 200 readings and end bearings match. There were 61 level transfers, 60 up, 59 down and 20 clearings in 40 continuous sequences. The test also applies the header's transforms to the 534 pieces for each of the 452 playback rows of the illustrated move.

The fine skin has balanced directed edges after decoding and welding the quantized positions. Horizontal slices are compared separately per body to the union of fresh sections from [pieces.mjs](../pieces.mjs). Both directions use every vertex and samples no farther apart than .005 inch against the nearest line segment. At heights −.251, .242, .53, .767, .986, 1.362, 1.56, 1.96, 2.602 and 3.126 inches, 91 sections gave a maximum measured error of .001320 inch. Sixty-two more heights bring the total to 653 sections. The largest sampled difference was .001320 inch on L at 3.31 inches. These samples do not bound every possible section.

The [independent collision audit](../../../readings/codex/transfer-1837/audit.py) works on the working profiles, with the original .00006 inch planar tolerance. For 29037 one place up it checked 784 full solver poses and the 452 worker poses, with 2,715,638 pair checks and 7,231 movements. It found no overlaps or unexplained turns. Adding one degree to the bottom L at playback row five produced two intersections and unexplained movement. The collision claim covers the working profiles at these samples. The display meshes and the interpolation between samples are approximations.

## Rebuild the pack

Install the following in a build environment, keeping the dependencies outside the source tree. Put the npm package where Node's CommonJS resolver can see it, for example on NODE_PATH. A build takes longer than opening the page.

```sh
python -m pip install numpy==2.4.1 scipy==1.17.0 shapely==2.1.2 manifold3d==4.0.0 embreex==4.4.0.post1
npm install --no-save --package-lock=false meshoptimizer@1.3.0
python pack.py
```

[source.mjs](source.mjs) takes outlines and sloping sections from the same five-storey list as the contact checks. It cuts long shafts at storey joints and retains the end pieces. [pack.py](pack.py) unions each casting and subtracts the intersecting mouths of L. It welds nearly coincident bore points and overlaps matching walls by a few millionths of an inch during the unions. [detail.mjs](detail.mjs) rolls the lighting over .0075 inch on closed, straight-sided rims with room, preserving the silhouette. Narrow crests and bevels keep their measured edges. It also improves triangulation on flat caps and builds the two coarser levels. The three levels are for display. Only the fine one is compared to the cuts.

[profiles.py](profiles.py) fits each straight flank within a transverse error allowance and chooses sections for each point along a bevel separately. A short change in slope no longer forces an extra row all the way around the wheel. Adjacent strips share their vertices. Round sections use fewer sides where a balanced radial error permits it. The original working outlines and contact calculations are unchanged.

For each corner, 48 cosine-weighted rays measure how open it is. A smooth cubic curve increases the contrast on half-lit walls. The pack stores 32 levels across the byte range 0 to 255. Each rigid group casts light and shade on itself. This deliberately leaves out changing shadows between moving parts. One constant obstruction is included. All the S wheels rise together, so each upper S always has the solid annulus between the bore and the roots of the head below it. Only that inscribed ring enters the ray test. No tooth or pinion casts a fixed shadow on a passing wheel.

## Checking the contacts on the plates

The earlier pack interpolated the light at a post all the way to the opening on F. The new mesh samples the flat faces along curves .045, .14 and .30 inch from the inside edges. The corners at the contacts and the new points survive in all three views. The rays on these flats fade to full light by .30 inch.

[shadows.py](shadows.py) interpolates the packed light on selected arcs .01 and .31 inch from the two posts on F, c, d and e and from the foot of S along both sides of its support. In the old pack the darkest far sample on the fine F was .210. Now the far samples read 1.000 at every level of detail, with a mean no higher than .763 on any near arc. The second test compares the mean light on the middle of all 28 teeth around each long wheel. The worst spreads on L and S fell from .3979 and .2822 to less than .0001. Pass a pack as an argument to run both checks against that file.

## Checking the long faces

The original fine mesh used 707,096 triangles and 1,489,629 bytes. On L, the fractions of corners below .05 openness on triangles spanning more than two inches vertically were 75.51%, 39.65%, 75.51%, 15.02% and 75.51% from bottom to top. Those corners lay on the shelves. Rounding the height could place an entire row on the wrong side of a shelf, and the colour was interpolated over the whole tooth.

The fine mesh now divides tall faces at about .43 inch intervals. Its greatest vertical span is .545 inch, rounded up. At the ends of upright faces rays start .003 inch into the face away from the shelf before adding the storey height. Equal wall normals use the same local hemisphere directions. The three levels contain 405,326, 121,328 and 75,396 triangles. The two middle wheels went from 25,434 and 26,536 triangles to 8,922 and 9,314 each. Their tapered teeth still need more vertices than straight teeth.

[lighting.py](lighting.py) reads the compressed file. Each use of a corner on a triangle counts once. With the new subdivisions, it also measures the entire fine tooth walls and the front half of each stepped upright. Across all five storeys, no such corner falls below .05.

| Surface | Mean openness across storeys | Middle | Lower and upper ends |
|---|---|---|---|
| L fine teeth | .7043 | .7609 | .3960 and .3864 |
| S fine teeth | .7067 to .7143 | .7351 | .7678 and .3577 except at the foot |
| Fronts of the two uprights | .7820 and .7841 | .9772 and .9807 | |

The middle is the central 40% of each long tooth. Ends are the outer 2% at either end. The middle of S exceeds the average of its ends by .172 on the upper four storeys. My prediction of at least .15 missed on the lowest S, where the underside is exposed. That edge reads .8649 and the difference from the two ends' average is .124. The test records the open foot separately. For a comparison, pass an older pack as a filename after the test name. The older measurements are printed first.
