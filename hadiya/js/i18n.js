/*
  INTERFACE TEXT — every word of UI copy lives here, keyed by language.
  To add Arabic: copy the `en` block to `ar`, translate the values, set
  _dir: "rtl", _locale: "ar-SA" and money: "{n} ر.س", then set `lang = 'ar'` in app.js
  (or add a language switch). The CSS already uses logical properties, so the layout mirrors.
  {name}-style placeholders are filled in by the app.
*/
window.I18N = {
  en: {
    _dir: "ltr",
    _locale: "en-SA",
    money: "{n} SAR",

    // header / footer
    demoBar: "Clickable prototype: no real payments, orders or deliveries.",
    navLabel: "Main", navShop: "Shop", navOccasions: "Occasions", navHow: "How it works", navTrack: "Track order", navCart: "Cart", menu: "Menu",
    footLine: "Premium gifts with a video message, delivered to the people you love.",
    all: "All gifts", footHelp: "Help", footPay: "Payments",
    footProto: "Prototype with sample data. Nothing is charged or shipped.",

    // home
    heroKicker: "The video gift box",
    heroTitle: "Send a gift with a video message, delivered directly to them.",
    heroLead: "A green velvet box with a screen in the lid. When they open it, your message plays. You record the video, we deliver it to their door.",
    heroCta: "Send the video box, {price}",
    pt1: "Delivery across Saudi Arabia", pt2: "Plays when the lid opens", pt3: "Choose the delivery day",
    heroM1a: "For Sara", heroM1b: "Happy Birthday",
    heroM2a: "For Mama", heroM2b: "Eid Mubarak",
    heroM3a: "For you, always", heroM3b: "Happy Anniversary",
    occTitle: "Shop by occasion", occLead: "Every gift can carry a video message.",
    featTitle: "Featured gifts", viewAll: "View all gifts",
    sigKicker: "Signature gift",
    sigTitle: "Your voice, inside the lid",
    sigLead: "A soft velvet box with a screen built into the lid. They open it, and they see and hear you.",
    s1t: "5-inch screen in the lid", s1d: "Plays your video automatically when the box opens.",
    s2t: "Your own video or an animated message", s2d: "Upload a clip from your phone, or choose one of our animated greetings.",
    s3t: "A keepsake that replays", s3d: "Charges by USB-C, so they can watch it again any time.",
    s4t: "Velvet in four colors", s4d: "Emerald, burgundy, midnight or blush, with gold piping.",
    sigCta: "Choose your box, {price}",
    sampleSpecs: "Sample specifications for this prototype.",
    howTitle: "How it works", howLead: "Three steps, a few minutes, one unforgettable moment.",
    stepN: "Step {n}",
    h1t: "Choose a gift", h1d: "Pick the velvet video box, or pair a video message with flowers, fragrance, dates or chocolate.",
    h2t: "Add your video and note", h2d: "Upload a clip or pick an animated message, then write a short note for the card.",
    h3t: "We deliver it to them", h3d: "We bring it to their door on the day you choose. When they open the lid, your message plays.",
    bandTitle: "Someone special coming up?", bandLead: "Order by 9 pm for next-day delivery in major cities.",
    bandCta: "Start a video gift",

    // shop
    shopAll: "All gifts", shopLead: "Every gift arrives with your video message, in the lid or on a QR card.",
    shopOcc: "{occ} gifts",
    from: "From", videoInLid: "Video in the lid", videoCard: "QR video card",

    // product
    crumbs: "Breadcrumb", home: "Home",
    sampleFor: "For you", sampleMsg: "Happy Birthday",
    view_open: "Lid open", view_closed: "Lid closed", view_screen: "Screen close-up",
    view_main: "Gift", view_detail: "Close-up", view_card: "QR video card",
    placeholderImg: "Illustrations are placeholders for product photos.",
    inclVat: "incl. VAT", greatFor: "Great for {list}",
    qty: "Quantity", less: "Decrease quantity", more: "Increase quantity",
    addToCart: "Add to cart",
    addNote: "Next, you'll add the recipient, delivery date and your video message.",
    perkScreen: "Your video plays in the lid when it's opened",
    perkCard: "Includes a QR card that plays your video on their phone",
    perkDelivery: "Next-day delivery in major cities, or pick a date",
    perkPay: "Mada, cards, Apple Pay and STC Pay accepted",
    inTheBox: "What's included", pairWith: "You might also like",

    // personalization
    personalizeKicker: "Personalize: {name}",
    progress: "Progress",
    step_recipient: "Recipient", step_delivery: "Delivery", step_message: "Message", step_video: "Video", step_review: "Review",
    stepOf: "Step {n} of {total}: {name}",
    stepTitle_recipient: "Who is this gift for?",
    stepTitle_delivery: "When should it arrive?",
    stepTitle_message: "Write your message",
    stepTitle_video: "Add your video message",
    stepTitle_review: "Check everything",
    stepLead_recipient: "We deliver straight to them. We only call this number to arrange the drop-off.",
    stepLead_delivery: "Pick the day and a delivery window.",
    stepLead_message: "Printed on a card inside the box.",
    stepLead_video: "This is what they see when they open the gift.",
    stepLead_review: "Make sure the details are right before adding the gift to your cart.",
    optional: "(optional)",
    fRecipName: "Recipient's name", fRecipPhone: "Recipient's mobile number", hRecipPhone: "Saudi mobile, e.g. 05X XXX XXXX",
    fCity: "City", choose: "Choose…", fDistrict: "District", fStreet: "Street and building",
    pStreet: "e.g. Prince Sultan St, building 8, flat 3",
    fNotes: "Delivery notes", pNotes: "Gate code, landmark, best entrance",
    fDate: "Delivery date", hDate: "Next-day delivery or later, up to 60 days ahead.",
    fSlot: "Delivery window",
    fSurprise: "Keep it a surprise", hSurprise: "The courier won't say who it's from until it's handed over.",
    fOccasion: "Occasion", fMessage: "Your message", pMessage: "Write something only they would understand…",
    hMessage: "Printed in gold on the gift card.", fFrom: "Sign it from", pFrom: "e.g. Ahmed, or Your sister",
    vScreenNote: "Your video plays on the screen in the lid. This box holds up to {s} seconds.",
    vCardNote: "This gift comes with a printed QR card. They scan it to watch your video on their phone.",
    vTabPreset: "Animated message", vTabUpload: "Upload your video",
    vChoose: "Choose a video or drop it here", vReplace: "Choose a different video",
    vLimits: "MP4 or MOV, up to {s} seconds. For this prototype it stays on your device.",
    vUploading: "Uploading (simulated)…", vUploadedMock: "uploaded (simulated)",
    vTooLong: "This video is longer than {s} seconds. We'd trim it, or choose a longer option on the product page.",
    vNoPreview: "Preview isn't available after reloading. In the real site the video would be stored online.",
    vUploadedName: "Your video: {name}", vAnimated: "animated message",
    vNotVideo: "Please choose a video file.", vTooBig: "That file is too large. Please keep it under 500 MB.",
    vNeedUpload: "Choose a video to upload, or switch to an animated message.",
    yourVideo: "Your video", forName: "For {name}", forSomeone: "For someone special",
    livePreview: "Live preview",
    msgPlaceholderPreview: "Your message will appear here.",
    previewNoteScreen: "Preview only. The real screen plays your full video.",
    previewNoteCard: "Preview only. They'll scan the card to watch your video.",
    rGift: "Gift", rRecipient: "Recipient", rAddress: "Address", rDelivery: "Delivery", rMessage: "Card message", rVideo: "Video",
    fromName: "From {name}", edit: "Edit",
    back: "Back", backToProduct: "Back to product", continue: "Continue", saveGift: "Add gift to cart",
    giftGone: "This gift isn't in your cart anymore", goCart: "Go to cart",

    // cart
    cartTitle: "Your cart", cartEmpty: "Your cart is empty", cartEmptyLead: "Find a gift and add your video message.",
    browseGifts: "Browse gifts", toName: "To {name}", editGift: "Edit recipient, message or video",
    giftMissing: "Recipient and video not added yet.", personalizeNow: "Personalize now",
    toCheckout: "Go to checkout", needGift: "Add the recipient and video for each gift to continue.",
    keepShopping: "Continue shopping", remove: "Remove", removed: "Removed from cart",
    summary: "Order summary", subtotal: "Subtotal", delivery: "Delivery", free: "Free", total: "Total",
    vatIncl: "Includes {vat} VAT.", deliveryNote: "Each gift is delivered separately. Free delivery on gifts from {n}.",

    // checkout
    checkoutTitle: "Checkout", yourDetails: "Your details",
    yourDetailsLead: "For your receipt and delivery updates. We never share these with the recipient.",
    fYourName: "Your name", fYourPhone: "Your mobile number", fYourEmail: "Email for receipt",
    deliveryDetails: "Delivery details", payment: "Payment",
    payDemo: "Demo checkout. Nothing is charged and card details are not stored or sent. Use the test card below.",
    pm_card: "Credit card", pm_mada: "Mada", pm_applepay: "Apple Pay", pm_stcpay: "STC Pay",
    fCardNum: "Card number", fCardName: "Name on card", fExp: "Expiry (MM/YY)", fCvc: "Security code",
    useTestCard: "Fill in the test card",
    walletNote: "On the live site you'd confirm the payment in your wallet app. Here, tapping Pay completes the demo.",
    payNow: "Pay {total}", processing: "Processing payment…", endingIn: "ending {n}",

    // confirmation
    thanks: "Thank you, {name}",
    confirmTitle: "Your gift for {names} is confirmed",
    confirmTitleN: "Your gifts for {names} are confirmed",
    confirmLead: "A receipt would be sent to {email}. In this prototype no email is sent.",
    orderNumber: "Order number", trackThis: "Track this order",
    whatNext: "What happens next",
    next1: "We prepare the gift and load your video onto the screen, or print your QR card.",
    next2: "On the delivery day, our courier contacts the recipient to arrange the drop-off.",
    next3: "They open the box and your message plays. We'll let you know it's delivered.",
    inThisOrder: "In this order", paidWith: "Paid with {m} (simulated).",

    // tracking
    trackTitle: "Track your order", trackLead: "Enter the order number from your confirmation.",
    trackBtn: "Track", trackTry: "Try:",
    noOrder: "We couldn't find order {num}. Orders placed in this prototype are saved in this browser only.",
    deliveryOn: "Delivery date", pending: "Pending",
    st_ordered: "Ordered", st_preparing: "Preparing", st_shipped: "Shipped", st_delivered: "Delivered",
    sd_ordered: "We've received your order and payment.",
    sd_preparing: "Your gift is being assembled and your video is being loaded.",
    sd_shipped: "With our courier. We'll contact {name} to arrange the drop-off.",
    sd_delivered: "Delivered to {name}.",
    simulate: "Simulate next update",
    simulateNote: "Prototype only. On the live site, updates come from the delivery partner.",

    // misc
    nfTitle: "Page not found", nfLead: "The link may be old, or the item was removed.", backHome: "Back to home",
    added: "Added to cart. Now personalize your gift.", giftSaved: "Gift saved to your cart",
    scanToWatch: "Scan to watch your video message",
    errRequired: "Please fill this in.", errPhone: "Enter a Saudi mobile number, e.g. 05X XXX XXXX.",
    errEmail: "Enter a valid email address.", errDate: "Choose a date from tomorrow up to 60 days ahead.",
    errCard: "Card number doesn't look right. Try the test card 4242 4242 4242 4242.",
    errExp: "Enter a future expiry date as MM/YY.", errCvc: "Enter the 3 or 4 digit code."
  }

  // ar: { _dir: "rtl", _locale: "ar-SA", money: "{n} ر.س", ... }
};
