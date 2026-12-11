# 19. App tour videos

Status: **research**, written 2026-12-03. What the research says about app tour videos: how long they last, how fast people read, picture quality, captions, and how other apps' tours look. It compares the two preview videos of the first visit (introduction, Terms of Use, the beginning questions and both tours of Interface 12) and says what was changed in them. Asked by the owner on 2026-12-03: "Do online research regarding app tour videos, videos quality, best durations, and proper or average reading time per word. Check for other information, and how other app tours last or look like. Make a document, compare it with these videos, and do all the necessary changes to improve them."

Related: Interface 12 (the tour the videos show), Research 18 (the welcome), Research 8 (the beginning questions), `12-marketing/03-promo-video.md` (the 60-second promotional video, a separate piece).

## Contents

1. [How long a tour video lasts](#1-how-long-a-tour-video-lasts)
2. [How fast people read](#2-how-fast-people-read)
3. [Picture quality and format](#3-picture-quality-and-format)
4. [Sound, captions and accessibility](#4-sound-captions-and-accessibility)
5. [How other apps' tours look](#5-how-other-apps-tours-look)
6. [The TILES videos compared](#6-the-tiles-videos-compared)
7. [What was changed](#7-what-was-changed)
8. [Choices for the owner](#8-choices-for-the-owner)
9. [Sources](#9-sources)

## 1. How long a tour video lasts

- **Shorter keeps more viewers.** Wistia's study of 564,710 videos (1.3 billion plays) found engagement holds well up to 2 minutes and drops after it; between 2 and 6 minutes it falls more slowly [4]. Its 2024 report finds little difference between 1 and 5 minutes and a clear drop after 5 [5].
- **By purpose:** a promotional or store video lasts 15 to 60 seconds (Apple allows 15 to 30 seconds for an app preview) [9][13]; a product overview or feature walkthrough lasts 1 to 5 minutes [4].
- **Teaching videos:** in 6.9 million edX viewing sessions, engagement dropped sharply at about 6 minutes; the advice is chapters under 6 minutes, a lively pace and no idle pauses [6].
- **Chapters help:** people learn more when a video comes in short parts they can pace themselves (Mayer's segmenting principle) [7].

## 2. How fast people read

- **Silent reading in English:** about 238 words a minute for non-fiction and 260 for fiction (Brysbaert, 190 studies, 18,573 readers). Older readers and people reading in a second language read more slowly [1].
- **Text on a moving picture is read more slowly** because the eyes also follow the action. Subtitle guides set a ceiling of 17 characters a second (about 200 words a minute) for adults and 13 for children, and keep each line on screen at least 5/6 of a second [2]. The BBC is reported to aim for 160 to 180 words a minute [3].
- **In characters:** an English word plus its space is about 5.7 characters, so 238 words a minute is about 23 characters a second, and 200 words a minute about 19.
- **What this means for a tour card:** about 20 characters a second, plus a moment to find the card, and never less than about 2.5 seconds for a short card. Viewers can pause a video, so the pace can sit near the subtitle ceiling.

## 3. Picture quality and format

- **Frame rate:** 30 frames a second suits screen recordings; 60 helps only fast motion [12]. Apple accepts at most 30 for app previews [9].
- **Sharp text:** record at the screen's own pixels (scaling blurs small text), and zoom in on what matters [12].
- **Cut idle moments:** remove dead time and pauses [6][12].
- **Format:** WebM plays in every current browser; the App Store asks for .mov, .m4v or .mp4 [9], and Google Play takes a YouTube link [13].
- **Polish matters less than clarity:** in the edX study, expensive filming did not raise engagement [6].

## 4. Sound, captions and accessibility

- **Many people watch muted**, so the words on screen carry the message [13].
- **Captions stay visible and short** (at most two lines at a time) and never cover the part being shown [12].
- **A video with no sound** needs a text alternative that says the same (WCAG 2.2, 1.2.1) [11]. Interface 12 holds every stop's words and serves as it.
- **Moving content that plays on its own** for more than 5 seconds next to other content needs a way to pause it (WCAG 2.2, 2.2.2) [10]. A video player's own controls cover this.

## 5. How other apps' tours look

| App | Length | How it looks |
|---|---|---|
| Slack, quick-start tour | about 42 to 45 seconds [8] | The screen only, one feature per scene, short captions |
| Canva, product tour | under a minute [8][14] | Templates, editing and export, one after another |
| Duolingo, demo | about 30 to 42 seconds (sources differ) [8] | The app's own screens, fast cuts |
| Notion, demos | a set of short tours, one per feature [15] | "Start tour" walkthroughs; 30 to 90 seconds each |
| LivePlan, product tour | about 2 minutes (Research 23, section 6.1) | The screens with a voice explaining them |

What they share: the app itself on screen, one idea per scene, a visible pointer or highlight, short text, and a length well under 2 minutes for each part. Interactive in-app tours (Research 18) add a step count ("2 of 9"), a highlight on one part, and a way to skip; most people skip tutorials, and in-context help works best [16].

## 6. The TILES videos compared

| | Research | Before (2026-12-02) | Now (2026-12-03) |
|---|---|---|---|
| Length, laptop | 1 to 5 minutes for a full walkthrough; under 2 keeps the most viewers | 3:23 | 2:10 |
| Length, phone | as above | 3:25 | 2:10 |
| Reading time of a card | about 20 characters a second, at least 2.5 s | 1.6 s plus 26 characters a second | 0.4 s plus 40 characters a second, at least 1.25 s (half the research pace, the owner's choice) |
| Average card (110 characters, about 19 words) | about 6 s | 5.8 s | 3.2 s |
| Laptop picture | the screen's own pixels | 1440 x 900 scaled down to 1280 x 800 | 1440 x 900, unscaled |
| Phone picture | sharp small text | 390 x 844 | 390 x 844, the same (the browser's screen feed gives the page's own size; double pixels need another recorder) |
| Frame rate | 30 | 25 | 30 |
| Coding | | VP9 at a fixed rate, made in real time (0.7 and 0.4 Mbit/s) | VP9 at constant quality, made after recording |
| File size, laptop and phone | under the Library's 20 MB | 18.1 MB and 11.3 MB | 3.4 MB and 2.0 MB |
| Format | WebM for the web; MP4 for the App Store later | WebM | WebM |
| Chapters | short parts | five labelled parts | five labelled parts, times below |
| Words | readable muted | the tour cards, no sound | the same |

**Where the time goes:** reading the 16 tour cards takes about 51 seconds of each video (1 minute 41 seconds at the research pace); the introduction, the Terms and the beginning questions take 15 seconds; the clicks, typing and pages opening take the rest.

**Chapters (the same on both):** 1. Welcome 0:00; 2. Before you start 0:08; 3. The invitation 0:15; 4. The Organisations tour 0:20; 5. The Capabilities tour 1:11; the end 2:07. (Recorded again on 2026-12-03 after the Foundation tiles change, with the welcome card that holds the Terms, the questionnaire's title, the invitation and the stops of Interface 12.)

## 7. What was changed

1. **Reading time:** first set from the research (0.8 s to find the card plus 20 characters a second, at least 2.5 s; laptop 3:10, phone 3:00), then halved at the owner's request (2026-12-03): 0.4 s plus 40 characters a second, at least 1.25 s. A viewer who wants more time pauses the video. The introduction uses the same rule.
2. **Idle time cut:** the pointer moves in 0.45 s (was 0.7), typing runs at 60 ms a letter (was 85), and the pauses after each page opens are shorter (for example the Workbook 2 s, was 3; the folded help 2.2 s, was 3.5). The Terms show for 3 s, enough to see the message and "I agree".
3. **No blank opening:** recording starts once the app is on screen.
4. **Sharper picture:** the browser's own frames at the screen's pixels, 30 frames a second, coded with VP9 at constant quality after recording. The laptop text is crisper because it is no longer scaled down; the phone looks the same as before. Both files are four to five times smaller.
5. **Unchanged:** the card words, the stops and their order (Interface 12, waiting for the owner's D1 and D2), the chapter labels, the pointer, the press ripple and the key hint.

## 8. Choices for the owner

- **A shorter video:** at half the reading time the videos last 2:10. Separate clips per chapter (about 15 seconds to 1 minute each) also fit the research.
- **MP4:** the tools here write WebM only; MP4 for the App Store needs a full ffmpeg, later.
- **A voice:** the videos work muted; a voice would follow the 150 words a minute of Marketing 3.

## 9. Sources

1. Brysbaert, M. (2019). How many words do we read per minute? A review and meta-analysis of reading rate. *Journal of Memory and Language*, 109, 104047: https://doi.org/10.1016/j.jml.2019.104047
2. Netflix, English (USA) Timed Text Style Guide: https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide
3. BBC, Subtitle Guidelines: https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/
4. Wistia, "How to choose the right marketing video length": https://wistia.com/learn/marketing/optimal-video-length ; Fishman, E. (2016), "How long should your next video be?": https://eddl.tru.ca/wp-content/uploads/2019/08/EDDL5101_W5_Fisherman_2016.pdf
5. Wistia, "Top 5 insights from Wistia's 2024 State of Video Report": https://wistia.com/blog/insights-state-of-video-report
6. Guo, P., Kim, J., Rubin, R. (2014). How video production affects student engagement: an empirical study of MOOC videos. *Learning at Scale 2014*: https://doi.org/10.1145/2556325.2566239
7. Mayer, R., research-based principles for designing multimedia instruction (University of New Hampshire copy): https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf
8. Vidico, "Best app onboarding video examples": https://vidico.com/news/best-app-onboarding-video-examples/
9. Apple, "Show more with app previews": https://developer.apple.com/app-store/app-previews/
10. W3C, Understanding WCAG 2.2, 2.2.2 Pause, Stop, Hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
11. W3C, Understanding WCAG 2.2, 1.2.1 Audio-only and Video-only (Prerecorded): https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded
12. Northern Illinois University, "24 tips for creating high quality screen recordings": https://www.niu.edu/citl/resources/guides/tips-for-creating-high-quality-screen-recordings.shtml ; CapCut, screen recording for software tutorials: https://www.capcut.com/create/screen-recording-editing-software-tutorials
13. `12-marketing/03-promo-video.md`, sources 3 and 4 (store videos and muted viewing)
14. Appcues GoodUX, "Canva's video product tour": https://goodux.appcues.com/blog/canva-video-product-tour
15. Notion, product demos: https://www.notion.com/product/demos
16. Nielsen Norman Group, "Mobile-app onboarding: an analysis of components and techniques": https://www.nngroup.com/articles/mobile-app-onboarding/

Sources 1, 2, 6, 7, 9, 10 and 11 are studies, standards and the stores' own rules; sources 4, 5 and 16 are research by video and usability firms; sources 3, 8, 12, 14 and 15 are guides and examples, and the app lengths in section 5 come from them.
