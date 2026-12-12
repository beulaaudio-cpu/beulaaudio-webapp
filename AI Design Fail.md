The 6 Categories of AI Design Tells

1\. Colors



The #1 giveaway is the purple-to-blue gradient background. AI models have seen thousands of SaaS landing pages, and this gradient is their default “looks professional” choice.



What AI does:



&#x20;   Purple-to-blue gradient backgrounds

&#x20;   Gradient buttons (web 2.0 vibes)

&#x20;   Box-shadow on every single element

&#x20;   Alternating section background colors (#F5F5F5, white, #F5F5F5, white)

&#x20;   5+ colors competing for attention



What to do instead:



&#x20;   Pick one solid base color. Add one accent color. That’s it.

&#x20;   Use flat-color buttons with subtle hover transitions

&#x20;   Replace shadows with borders — they’re cleaner

&#x20;   Only change section backgrounds when there’s a genuine content shift

&#x20;   White background + dark text + one accent color covers 90% of use cases



2\. Typography



AI picks from the same three fonts: Inter, Roboto, Open Sans. All fine fonts — but using them signals “I didn’t think about typography at all.”



What AI does:



&#x20;   Inter/Roboto/Open Sans everywhere

&#x20;   Same font family for headings and body

&#x20;   Uniform size increments (16px → 24px → 32px)

&#x20;   line-height: 1.5 on everything

&#x20;   Default letter-spacing on everything



What to do instead:



&#x20;   Try DM Sans, Plus Jakarta Sans, Sora, or Geist for English

&#x20;   Use Noto Sans JP or BIZ UDGothic for Japanese

&#x20;   Different font families (or at least weights and spacing) for headings vs body

&#x20;   Make hero titles dramatically larger — not incremental

&#x20;   Headings: line-height 1.1–1.3. Body: 1.6–1.8.

&#x20;   Tighten letter-spacing on large headings (-0.02em)



3\. Layout



Three columns of identical cards, repeated for every section. That’s the AI layout formula.



What AI does:



&#x20;   3-column card grid repeated 3+ times

&#x20;   Every section: heading → description → 3 cards

&#x20;   Everything center-aligned

&#x20;   Same padding/margin on every section

&#x20;   Fullscreen hero + big text + 2 CTA buttons (the SaaS template)



What to do instead:



&#x20;   Mix 1-column, 2-column, and list layouts

&#x20;   Vary the visual structure between sections

&#x20;   Left-align by default. Center only for heroes or short headings

&#x20;   Use wider spacing for important sections, tighter for related ones

&#x20;   Match the hero size and layout to your actual content



4\. Copy \& Microcopy



AI copy is vague, uses buzzwords, and avoids specifics. This is where text and design overlap.



What AI writes:



&#x20;   “Unlock your potential” / “Empower your workflow” / “Seamless experience”

&#x20;   Japanese: 「〜を、もっと〜に」

&#x20;   “Learn more” buttons everywhere

&#x20;   “Features” / “Solutions” / “Benefits” as section headings

&#x20;   3-sentence subtitles



What to write instead:



&#x20;   Concrete verbs: calculate, compare, find, build, track

&#x20;   Japanese: 何ができるかを書く（「旅行費用を計算する」）

&#x20;   Specific CTAs: “Calculate your budget” / “Compare 3 tools side by side”

&#x20;   Specific headings: “What you can track” / “How it saves you 3 hours/week”

&#x20;   Subtitles: 1 sentence max. If you need more, it’s body text.



5\. Images \& Icons



AI uses emoji as icons and picks stock photos by keyword — not by meaning.



What AI does:



&#x20;   🚀 💡 ✨ as section icons

&#x20;   Stock photos that don’t match the content (Tokyo Tower on an Osaka page)

&#x20;   Same image reused across 5 pages

&#x20;   AI-generated illustrations with 6 fingers and melted text

&#x20;   Gradient placeholder boxes where images should be



What to do instead:



&#x20;   Use SVG icon libraries: Lucide, Heroicons, Phosphor

&#x20;   Match every image to the specific content it illustrates

&#x20;   No unique image? Design the layout without one. Don’t fake it.

&#x20;   Never use AI illustrations unless you can verify every detail

&#x20;   If an image isn’t real, remove it entirely



6\. UX \& Interaction



AI builds pages that dump everything at once with scroll animations on everything.



What AI does:



&#x20;   50+ items visible without folding

&#x20;   Scroll-reveal animations (opacity: 0 → 1) on everything

&#x20;   All components look identical

&#x20;   Tiny tap targets on mobile

&#x20;   3+ CTA buttons per section



What to do instead:



&#x20;   Show 6–9 items initially, “show more” for the rest

&#x20;   Skip scroll animations or test them thoroughly (they break with View Transitions)

&#x20;   Vary component designs between sections

&#x20;   Minimum 44×44px touch targets on mobile

&#x20;   Max 2 CTAs per section: primary + secondary



The Quick Test



Can’t go through all 30 items? Here’s the 5-second version:



&#x20;   Screenshot your site at full width. Does it look like every other SaaS landing page?

&#x20;   Remove all text. Is the layout still distinctive, or is it just cards in rows?

&#x20;   Show it to someone who doesn’t know you. Ask: “Does this look like a template?”



If the answer to any of these is “yes,” you have work to do.

AI Audit Prompt — Copy, Paste, Score



The fastest way to check your site: paste this prompt into ChatGPT, Claude, or any AI tool along with your HTML/CSS (or a screenshot of your site). It will score every category and tell you exactly what to fix.



You are a web design auditor specialized in detecting AI-generated design patterns.



I will provide my website's HTML/CSS code (or a screenshot). Analyze it against the 30 checks below and return a structured report.



\## Scoring

For each category (6 total), check 5 items. Score each item as PASS or FAIL.

Category score = (passed items / 5) × 100.

Overall score = average of all 6 category scores.



\## Categories \& Checks



\### 1. Colors (5 checks)

\- \[ ] No purple-to-blue gradient backgrounds

\- \[ ] No gradient buttons or CTAs

\- \[ ] 3 colors max (main + grayscale + 1 accent)

\- \[ ] No \[box](/tools/box/)-shadow on more than 2 element types

\- \[ ] No alternating section background colors (#f5f5f5/#fafafa pattern)



\### 2. Typography (5 checks)

\- \[ ] Not using Inter, Roboto, or Open Sans as primary font

\- \[ ] Headings and body text use different font styles (family, weight, or spacing)

\- \[ ] Clear size contrast between heading levels (not uniform increments)

\- \[ ] Different line-height for headings (1.1-1.3) vs body (1.6-1.8)

\- \[ ] Intentional letter-spacing on large headings (not browser default)



\### 3. Layout (5 checks)

\- \[ ] No 3+ consecutive sections with identical 3-column card grids

\- \[ ] Sections have visually different structures (not all heading→desc→cards)

\- \[ ] Not everything is center-aligned (left-align for body text)

\- \[ ] Spacing varies between sections (not uniform padding everywhere)

\- \[ ] Hero section isn't the standard fullscreen + big text + 2 CTAs template



\### 4. Copy \& Microcopy (5 checks)

\- \[ ] No AI buzzwords: unlock, empower, seamless, leverage, streamline, robust, cutting-edge, elevate, harness, delve

\- \[ ] No "\[X] を、もっと \[Y] に" pattern (Japanese AI copy tell)

\- \[ ] CTAs are specific ("Calculate your budget") not generic ("Learn more")

\- \[ ] Section headings use concrete words, not \[abstract](/tools/abstract-design/) ones (Features → What you can track)

\- \[ ] Subtitles are 1 sentence max, not multi-sentence paragraphs



\### 5. Images \& Icons (5 checks)

\- \[ ] No emoji used as section or card icons

\- \[ ] Images match the content they illustrate (no mismatched stock photos)

\- \[ ] No same image reused across multiple pages/sections

\- \[ ] No AI-generated illustrations with visible artifacts

\- \[ ] No gradient placeholder boxes where real images should be



\### 6. UX \& Interaction (5 checks)

\- \[ ] First viewport clearly communicates the page's purpose

\- \[ ] Long content is folded (accordion, tabs, "show more") not dumped

\- \[ ] Scroll animations don't block content visibility

\- \[ ] Touch targets are 44px+ on mobile

\- \[ ] Max 2 CTA buttons per section



\## Output Format



Return this exact structure:



\### Overall Score: \[X]/100



| Category | Score | Issues |

|----------|-------|--------|

| Colors | X/100 | \[list failures] |

| Typography | X/100 | \[list failures] |

| Layout | X/100 | \[list failures] |

| Copy | X/100 | \[list failures] |

| Images \& Icons | X/100 | \[list failures] |

| UX | X/100 | \[list failures] |



\### Top 3 Priority Fixes

1\. \[Most impactful fix with specific instructions]

2\. \[Second fix]

3\. \[Third fix]



\### What's Already Good

\[List items that passed — positive reinforcement matters]

