# components/packages — Package Components (EGM Contract)

## Interface

Public functions, exports, and API surface:

### PackageCard.tsx
- `PackageCard({ pkg, index, onSelect, onBook, isOutOfOrder?, outOfOrderReason? })` — Renders a package card with title, tagline, pricing, included equipment, and "View Details" / "Reserve" buttons. [components/packages/PackageCard.tsx:PackageCard]

### PackageDetailModal.tsx
- `PackageDetailModal({ pkg, onClose, onBook })` — Modal showing full package details, equipment list, dance floor options (for Honey Comb Pro), and a "Proceed to Booking" button. Locks body scroll while open. [components/packages/PackageDetailModal.tsx:PackageDetailModal]

### PackageDeckShowcase.tsx
- `PackageDeckShowcase({ packages?, onSelectPackage, onBookPackage, stockStatus? })` — Renders a fanned 3D deck (desktop) or responsive grid (mobile) of package cards using `FanDeck`. [components/packages/PackageDeckShowcase.tsx:PackageDeckShowcase]

### InstrumentSection.tsx
- `InstrumentSection({ onBookInstrument })` — Renders the instrument setup showcase section with equipment highlights, pricing, and a book button. [components/packages/InstrumentSection.tsx:InstrumentSection]

### CustomConfigurator.tsx
- `CustomConfigurator({ onRequestBooking })` — Interactive custom equipment configurator with catalog items, quantity steppers, presets (standard/full), VRX+bass dependency rule, and a total price summary. [components/packages/CustomConfigurator.tsx:CustomConfigurator]

### CategoryShowcase.tsx
- `CategoryShowcase({ onSelectCategory, selectedCategory })` — Renders category cards (DJ, Instrument, Custom) in a fanned deck or grid; clicking selects a category. [components/packages/CategoryShowcase.tsx:CategoryShowcase]

## Invariants

- `PackageCard` disables the "Reserve" button and shows "OUT OF ORDER" when `isOutOfOrder` is true; clicking still calls `onSelect`. [components/packages/PackageCard.tsx]
- `PackageDetailModal` locks `document.body.style.overflow = "hidden"` while open and restores it on unmount. [components/packages/PackageDetailModal.tsx:useEffect]
- `PackageDetailModal` closes on Escape key. [components/packages/PackageDetailModal.tsx:useEffect]
- `CustomConfigurator` auto-adds a bass-18 when a vrx-top is selected (VRX dependency rule). [components/packages/CustomConfigurator.tsx:updateQuantity]
- `CustomConfigurator` disables "Request Booking" when `selectedCount === 0` or `vrxDependencyError` is true. [components/packages/CustomConfigurator.tsx:handleProceed]
- `PackageDeckShowcase` falls back to `DJ_PACKAGES` when no `packages` prop is provided. [components/packages/PackageDeckShowcase.tsx]
- `CategoryShowcase` supports three fixed categories: `dj`, `instrument`, `custom`. [components/packages/CategoryShowcase.tsx]

## Side Effects

- `PackageDetailModal` mutates `document.body.style.overflow` on mount/unmount. [components/packages/PackageDetailModal.tsx:useEffect]
- `PackageDetailModal` registers/unregisters a `window.keydown` Escape listener. [components/packages/PackageDetailModal.tsx:useEffect]
- `CustomConfigurator` calls `usePricingVersion()` (pricing version hook). [components/packages/CustomConfigurator.tsx]
- `PackageDetailModal` calls `usePricingVersion()`. [components/packages/PackageDetailModal.tsx]
- `PackageDeckShowcase` uses `FanDeck` for the 3D fanned deck layout on desktop. [components/packages/PackageDeckShowcase.tsx]
- `CategoryShowcase` uses `FanDeck` for the fanned deck layout on desktop. [components/packages/CategoryShowcase.tsx]
