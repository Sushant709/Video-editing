# BeatSync Studio

BeatSync Studio is a local browser app for automatic video-edit planning and preview.

## Run

```sh
python3 -m http.server 4173
```

Open:

```text
http://localhost:4173/index.html
```

## Current Features

- Import image, video, and audio files from your machine.
- Delete uploaded media from the project.
- Analyze audio locally and generate beat markers.
- Auto-build a visual timeline with transcript topic matching, character cues, and beat markers.
- Manually edit the timeline by selecting a clip, changing its visual, start time, duration, transition, nudging it, adding clips, or deleting the selected clip.
- Keep wide images fully visible in vertical exports by adding a blurred background fill.
- Choose how empty space is filled when aspect ratios do not match: blur, mirror, gradient, solid, dark, or crop to fill.
- Keep image clips around 5 seconds when the project duration allows it.
- Apply AI-style transition logic, pacing modes, filter controls, and a global crop.
- Add image motion and image-to-image transitions such as dissolve, slide, wipe, blur, and zoom.
- Add image-level motion transitions including slow zoom, soft pan, float, tilt drift, and pop in.
- Add visual effects including film grain, light leak, scanlines, beat flash, spotlight, and prism split.
- Apply one crop setup to every visual clip.
- Add character profiles with a name, note, and image.
- Scan timed transcript lines and show a character image when that character is mentioned.
- Switch social presets including YouTube 4K, Shorts 4K, TikTok, Reels, 4:5, and square.
- Export at common sizes including 720p, 1080p, 1440p, and 4K in landscape or vertical formats.
- Render the complete video with one export action. The app prefers MP4 when the browser supports MP4 recording, with WebM as a fallback.
- Use Rights Guard modes for licensed audio, muted audio, or generated safe beat audio.

## Copyright-Safe Workflow

This app does not remove or evade copyright claims. It helps prevent problems by letting you use licensed media, document rights, mute risky audio, or replace audio with a generated beat bed.

## Production Notes

For a full commercial editor, the next major step is a backend renderer using FFmpeg or a cloud media pipeline for reliable MP4/H.264/H.265 4K exports, plus a real AI service for scene detection, beat mapping, and platform-specific quality checks.

Browser-only speech-to-text is not reliable for uploaded audio files, so the current character cue feature uses timed transcript text. A production version should connect transcription, speaker detection, and named-entity recognition on the backend.
