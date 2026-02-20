# Transit Page Update Plan

## Overview
Update the NYC Transit Routes page with 4 changes: mobile polish, street address input, horizontal path layout, and arrive-by/depart-by time controls with buffer.

---

## 1. Mobile Polish
- Increase touch targets on inputs and buttons (min 44px height)
- Stack search fields vertically on mobile (≤600px) with better spacing
- Single-column route cards on small screens with full-width cards
- Ensure the new horizontal path scrolls properly on mobile (horizontal scroll container)
- Larger font sizes for readability on small screens
- Better spacing throughout on mobile

## 2. Street Address Input
- Change input placeholders and labels to indicate addresses are accepted
- Update the From/To fields to accept freeform text (e.g. "123 Main St, Brooklyn, NY")
- Add placeholder text like "Station or address..." to guide users
- The demo data still uses station-to-station routes, but the UI communicates that addresses work
- First/last walk segments in demo data will say "Walk from [address]" / "Walk to [address]"

## 3. Horizontal Path Alignment (Major Layout Change)
- **Replace the vertical journey timeline** with a **horizontal left-to-right path visualization**
- Origin on the LEFT, destination on the RIGHT
- Each segment (walk, train, transfer) flows left → right with proportional widths based on duration
- Station dots along a horizontal track line
- Time labels above/below nodes
- Segment labels (line badges, walk icons) inside/above each segment bar
- The path panel becomes a full-width section below the route cards (not a side panel)
- Horizontal scroll on mobile if the path is too wide
- The old grid layout (320px sidebar + path panel) changes to: route cards on top/left, horizontal path below

## 4. Arrive By / Depart By with Buffer (Most Important)
### UI Controls (added to search bar)
- **Mode toggle**: "Depart at" / "Arrive by" selector (pill toggle or dropdown)
- **Time input**: `<input type="time">` for the target time
- **Buffer dropdown**: Select with options 5, 10, 15, 20 min (default 15)

### Data Model Changes
- Generate **multiple time-shifted variants** of each route to demonstrate the feature
- Each route template gets cloned at different departure times
- For "Arrive by 4:15 PM" with 15min buffer → show routes arriving between 4:00 PM and 4:30 PM
- For "Depart at 3:30 PM" with 15min buffer → show routes departing between 3:15 PM and 3:45 PM

### Horizontal Route Display with Time Anchoring
- When "Arrive by" is selected:
  - A vertical dashed reference line marks the arrive-by time
  - Routes are drawn horizontally with their arrival endpoints aligned near this reference
  - Routes arriving BEFORE the target time appear with arrivals to the LEFT of the line
  - Routes arriving AFTER the target time appear with arrivals to the RIGHT of the line
  - All routes are anchored more toward the left side of the screen (the reference line is placed ~60-70% from left)
  - Routes listed top-to-bottom in order of increasing arrival time
- When "Depart at" is selected:
  - Similar but anchored around departure time
  - Reference line marks the depart-at time

### Route Cards
- Cards now show departure AND arrival times prominently
- Cards are sorted by arrival time (arrive by) or departure time (depart at)
- Buffer indicator shows how many minutes before/after target

---

## Layout Restructure

**Current layout:**
```
[Search Bar                    ]
[Route Cards (left)] [Path Panel (right)]
```

**New layout:**
```
[Search Bar + Time Controls              ]
[Route Cards row - scrollable or grid    ]
[Horizontal Path Visualization - full width]
```

The route cards stay as a left sidebar on desktop. When a card is selected, the horizontal path visualization appears below (full width) showing the journey left-to-right with the time anchor reference line.

---

## Implementation Steps

1. Add time controls (mode toggle, time input, buffer select) to the search bar
2. Restructure demo data to support time-variant generation
3. Build the time-shifting logic that creates route variants within the buffer window
4. Rewrite the path visualization from vertical to horizontal
5. Add the time anchor reference line
6. Update route card rendering with time-aware sorting
7. Apply mobile polish throughout
8. Update the From/To inputs for address support
9. Copy final file to repo as `index.html`
