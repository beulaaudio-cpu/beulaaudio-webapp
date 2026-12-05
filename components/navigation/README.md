# components/navigation — Navigation Components (EGM Contract)

## Interface

Public functions, exports, and API surface:

### SiteNavigation.tsx
- `smoothTravelTo(targetY, duration?)` — Custom smooth animated scroll with cubic easing; scrolls `window` to `targetY` over `duration` ms (default 900). No-op if `window` is undefined. [components/navigation/SiteNavigation.tsx:smoothTravelTo]
- `SiteNavigation({ activeSection?, onNavigateSection?, onOpenBooking? })` — Main site header/navigation component. Renders brand logo, desktop + mobile nav links, language switcher (EN/தமிழ), auth state (sign-in / user name + sign out), and mobile drawer menu. [components/navigation/SiteNavigation.tsx:SiteNavigation]

### UserStatusNotification.tsx
- `UserStatusNotification()` — Toast-style notification showing booking status updates. Listens for `beula:booking-update` window events; only active when `user?.uid` is present. Renders alert with stage-appropriate icon (Radio/Truck/CheckCircle2/XCircle), dismiss button, and "Track Package" link. [components/navigation/UserStatusNotification.tsx:UserStatusNotification]

## Invariants

- `SiteNavigation` requires `useAuth()` from `@/lib/auth/provider`; unauthenticated users see a "SIGN IN" button that opens the auth modal, authenticated users see their name and a "LOGOUT" button. [components/navigation/SiteNavigation.tsx]
- The `tracking` nav link dispatches a `beula:navigate-track` window event instead of navigating. [components/navigation/SiteNavigation.tsx:handleLinkClick]
- Other section links dispatch a `beula:navigate-section` window event (unless on the home page, where smooth scroll is used). [components/navigation/SiteNavigation.tsx:handleLinkClick]
- `UserStatusNotification` only shows alerts when a `user` is signed in (`user?.uid` truthy); otherwise renders `null`. [components/navigation/UserStatusNotification.tsx]
- Dismissed alerts are tracked in `dismissedIds` state keyed by `${bookingId}-${stage}-${title}`. [components/navigation/UserStatusNotification.tsx]
- `SiteNavigation` registers/unregisters a `window.scroll` listener on mount/unmount to track `scrolled` state. [components/navigation/SiteNavigation.tsx:useEffect]

## Side Effects

- `SiteNavigation` registers/unregisters a `window.scroll` event listener on mount/unmount. [components/navigation/SiteNavigation.tsx:useEffect]
- `SiteNavigation` dispatches `beula:navigate-section` or `beula:navigate-track` `CustomEvent`s on `window` when links are clicked. [components/navigation/SiteNavigation.tsx:handleLinkClick]
- `SiteNavigation` calls `smoothTravelTo()` which calls `window.scrollTo` and `requestAnimationFrame`. [components/navigation/SiteNavigation.tsx]
- `UserStatusNotification` registers/unregisters a `beula:booking-update` window event listener on mount/unmount. [components/navigation/UserStatusNotification.tsx:useEffect]
- `UserStatusNotification` renders a `<Link href="/track">` (Next.js navigation) when "Track Package" is clicked. [components/navigation/UserStatusNotification.tsx]
