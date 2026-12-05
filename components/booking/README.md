# components/booking — Booking Flow (EGM Contract)

## Interface

Public functions, exports, and API surface:

### BookingDrawer.tsx
- `BookingDrawer({ isOpen, onClose, initialPackageId?, initialCustomItems?, initialDanceFloor? })` — Full 5-step booking drawer modal: package selection, customer details, event details, review, success. Handles availability checking, booking submission, auth-gated submission, and Firestore persistence. [components/booking/BookingDrawer.tsx:BookingDrawer]

### steps/Step1Package.tsx
- `Step1Package({ dict, category, selectedPackageId, customItems, customSubtotal, hasAcousticImbalance, onSelectCategory, onSelectPackageId, onApplyPreset, onUpdateCustomItem, onNext })` — Step 1: setup category (dj/instrument/custom), package selection, custom items configurator with acoustic imbalance rule. [components/booking/steps/Step1Package.tsx:Step1Package]

### steps/Step2Customer.tsx
- `Step2Customer({ dict, customerName, customerPhone, eventType, customEventType, privacyConsent, marketingConsent, onCustomerNameChange, onCustomerPhoneChange, onEventTypeChange, onCustomEventTypeChange, onPrivacyConsentChange, onMarketingConsentChange, onBack, onNext })` — Step 2: customer contact details, occasion type, privacy/marketing consent. [components/booking/steps/Step2Customer.tsx:Step2Customer]

### steps/Step3Event.tsx
- `Step3Event({ dict, eventDate, eventTimingSlot, eventStartTime, eventEndTime, eventDistrict, eventAddress, isCheckingAvail, availResult, onDateChange, onSlotChange, onDistrictChange, onAddressChange, onBack, onNext })` — Step 3: event date, timing slot, district, address, with real-time availability indicator and transportation disclaimer. [components/booking/steps/Step3Event.tsx:Step3Event]

### steps/Step4Review.tsx
- `Step4Review({ dict, category, currentPkg, eventType, customEventType, customSubtotal, customerName, customerPhone, eventDate, eventTimingSlot, eventStartTime, eventEndTime, eventDistrict, eventAddress, danceFloor, notes, isSubmitting, onNotesChange, onBack, onSubmit })` — Step 4: booking review summary and submit button. [components/booking/steps/Step4Review.tsx:Step4Review]

### steps/Step5Success.tsx
- `Step5Success({ dict, bookingId?, eventDate, eventType, onTrackPackage, onClose })` — Step 5: reservation received confirmation with receipt details and "Track this package" / "Return to website" actions. [components/booking/steps/Step5Success.tsx:Step5Success]

## Invariants

- Booking submission is auth-gated: `handleSubmitBooking` opens the auth modal if `!user` and returns early. [components/booking/BookingDrawer.tsx:handleSubmitBooking]
- `BookingDrawer` locks `document.body.style.overflow = "hidden"` while the drawer is open and restores on close. [components/booking/BookingDrawer.tsx:useEffect]
- `BookingDrawer` closes on Escape key. [components/booking/BookingDrawer.tsx:useEffect]
- `BookingDrawer` generates a client-side idempotency key `requestId` (`REQ-<timestamp>-<random>`) when opened. [components/booking/BookingDrawer.tsx:useEffect]
- Step 2 phone validation requires a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9. [components/booking/BookingDrawer.tsx:validateStep2]
- Step 3 requires availability (`availResult.available`) to be true before proceeding. [components/booking/BookingDrawer.tsx:validateStep3]
- `BookingDrawer` dispatches booking submission via `fetch("/api/bookings", { method: "POST" })` and optionally persists via `saveClientBookingToFirestore`. [components/booking/BookingDrawer.tsx:handleSubmitBooking]
- `BookingDrawer` shows confetti on successful submission. [components/booking/BookingDrawer.tsx:handleSubmitBooking]

## Side Effects

- `BookingDrawer` mutates `document.body.style.overflow` on mount/unmount (scroll lock). [components/booking/BookingDrawer.tsx:useEffect]
- `BookingDrawer` registers/unregisters a `window.keydown` Escape listener. [components/booking/BookingDrawer.tsx:useEffect]
- `BookingDrawer` calls `fetch("/api/availability")` for availability checks and `fetch("/api/bookings")` for submission. [components/booking/BookingDrawer.tsx:checkAvailability] [components/booking/BookingDrawer.tsx:handleSubmitBooking]
- `BookingDrawer` calls `saveClientBookingToFirestore()` when `!data.persisted` after server-side save. [components/booking/BookingDrawer.tsx:handleSubmitBooking]
- `BookingDrawer` calls `confetti()` (canvas-confetti) on successful booking. [components/booking/BookingDrawer.tsx:handleSubmitBooking]
- `Step1Package`, `Step2Customer`, `Step3Event`, `Step4Review`, `Step5Success` are pure presentational components (no side effects); all side effects live in `BookingDrawer`. [components/booking/steps/*.tsx]
