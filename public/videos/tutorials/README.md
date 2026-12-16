# PolymerOps Full Tutorial / Explanation Videos (فيديوهات الشرح التفصيلية)

There are two easy ways to add the long explanation/tutorial videos (e.g., the ~16-minute `pwp` Manpower Planner tutorial):

## Option 1: Host on YouTube / Vimeo / Google Drive (Recommended for large ~16 min files)
Open `lib/apps-data.ts` and add `tutorialEmbedUrl` (or `tutorialVideoUrl` for direct MP4) to the app entry:

```ts
tutorialEmbedUrl: 'https://www.youtube-nocookie.com/embed/YOUR_VIDEO_ID',
tutorialDuration: '16:00',
```

## Option 2: Local MP4 Files (under 100 MB)
Drop the `.mp4` file directly into this folder (`public/videos/tutorials/`) matching the app ID:
- `filmcalc.mp4`
- `pipecalc.mp4`
- `pipe1.mp4`
- `cp.mp4`
- `machines.mp4`
- `pwp.mp4`
- `equiledger.mp4`
- `ppc.mp4`
- `master.mp4`
- `pass.mp4`
- `mintle.mp4`
- `jobhunter.mp4`
