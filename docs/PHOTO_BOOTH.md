# Photo Booth

The Files album on page 59 has a small camera button. Opening it closes the liquid shutter and reveals the booth. The return button opens the Files album again.

The booth offers four live camera shots per participant, an illustrated pixel cat in the viewfinder and a slow walking orange turtle. After opening the camera, press the shutter for each photo. There is no gallery picker or preloaded photo content.

The small book on the left opens `prototype/memory-book.html` with a zoom and hinged cover. The separate reader displays completed shared strips only. It starts empty, with the still black cat from the four-page menu above the binding and the orange turtle below. Use the arrows or keyboard to turn pages. Reduced motion skips the page and navigation animations.

## Shared sessions

The existing adapter in `prototype/files/booth-service.js` accepts a host supplied Supabase client and participant ID through `window.ProjectKPhotoBoothConnection`. The host must provide the connection on both the booth and Files pages. The adapter uses the photo_sessions, photo_participants, photo_uploads and photo_gallery_entries tables and the photo-booth storage bucket.

No live Supabase project is connected by this change. Shared uploads and the book require the backend and participant identity to be configured on each page, including the new reader. A host that connects after load can call `ProjectKLiveBooth.connect(client, participantId)` on the booth and `ProjectKMemoryBook.connect(client, participantId)` on the reader. Captures stay in the current tab until the participant saves their half. Both halves must be uploaded before the completed strip appears in the book. Strip finalization currently runs in the browser and can be interrupted if both participants close their pages.

The soundtrack is awaiting the supplied file. The host can provide its URL through `ProjectKBoothAudio.setSource(url)`.

## Book correction

The reader reuses the four-page menu cat artwork as a still image. The pointer tracking, blink and head motion were removed from the book page. The little book has no visible hover caption; its accessible name remains available to screen readers. Opening the reader zooms the book and swings the cover away. Returning swings the cover shut while the book recedes. Page turns only become available when real completed shared strips exist.

Node syntax checks passed for the reader, booth, shared service, page entry and gallery scripts. Chromium rendered the desktop blank reader with its full cat artwork and empty pages. A mobile reduced-motion screenshot request stalled, so the latest mobile rendering was not confirmed. The browser logged only the missing favicon request. Supabase and two-device capture were not configured or tested.

## Files

The booth page is `prototype/booth.html`. The reader is `prototype/memory-book.html`. Their assets are in `prototype/files/photo-booth/`. The entry is in `prototype/files.html` and `prototype/files/booth-entry.css`.

## Verification

Verified the booth and separate reader JavaScript with Node syntax checks and confirmed the live camera path uses `getUserMedia`. The local book reads completed strips only and starts blank when no shared data is configured. Browser verification of the latest capture and storage changes is still needed. The Supabase project and participant IDs have not been provided, so database upload, merging and cross-device viewing remain unavailable until connection setup.
