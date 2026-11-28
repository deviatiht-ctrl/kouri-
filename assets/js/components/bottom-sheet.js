/**
 * ======================================================================
 * KOURI — Draggable Bottom Sheet Component (bottom-sheet.js)
 * Height-based mobile sheet with snap points (peek, half, full) so
 * CTA buttons inside .sheet-content are never pushed off-screen.
 * ======================================================================
 */

class BottomSheet {
  constructor(elementId) {
    this.sheet = document.getElementById(elementId);
    if (!this.sheet) return;

    this.handle = this.sheet.querySelector('.sheet-handle-wrapper');
    this.currentSnap = 'half';
    this.isDragging = false;
    this.startY = 0;
    this.startHeight = 0;

    this.init();
  }

  init() {
    if (!this.handle) return;

    this.handle.addEventListener('touchstart', (e) => this.onDragStart(e.touches[0].clientY), { passive: true });
    window.addEventListener('touchmove', (e) => this.onDragMove(e.touches[0].clientY), { passive: true });
    window.addEventListener('touchend', () => this.onDragEnd(), { passive: true });

    this.handle.addEventListener('mousedown', (e) => this.onDragStart(e.clientY));
    window.addEventListener('mousemove', (e) => this.onDragMove(e.clientY));
    window.addEventListener('mouseup', () => this.onDragEnd());

    this.snapTo('half', false);

    window.addEventListener('resize', () => {
      if (window.innerWidth <= 768) {
        this.snapTo(this.currentSnap, false);
      } else {
        this.sheet.style.height = '';
        this.sheet.style.transform = '';
      }
    });
  }

  getSnapHeights() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    return {
      peek: 190,
      half: Math.round(vh * 0.64),
      full: Math.round(vh * 0.90)
    };
  }

  snapTo(point = 'half', animated = true) {
    if (window.innerWidth > 768) return;

    this.currentSnap = point;
    this.sheet.classList.remove('snap-peek', 'snap-half', 'snap-full');
    this.sheet.classList.add(`snap-${point}`);

    const snaps = this.getSnapHeights();
    const targetH = snaps[point] !== undefined ? snaps[point] : snaps.half;

    this.sheet.style.transform = 'none';
    if (!animated) {
      this.sheet.style.transition = 'none';
      this.sheet.style.height = `${targetH}px`;
      void this.sheet.offsetHeight;
      this.sheet.style.transition = '';
    } else {
      this.sheet.style.height = `${targetH}px`;
    }
  }

  onDragStart(clientY) {
    if (window.innerWidth > 768) return;
    this.isDragging = true;
    this.startY = clientY;
    this.startHeight = this.sheet.getBoundingClientRect().height;
    this.sheet.style.transition = 'none';
  }

  onDragMove(clientY) {
    if (!this.isDragging) return;
    const deltaY = this.startY - clientY; // dragging up increases height
    const snaps = this.getSnapHeights();
    const nextH = Math.max(snaps.peek - 20, Math.min(snaps.full + 20, this.startHeight + deltaY));
    this.sheet.style.height = `${nextH}px`;
  }

  onDragEnd() {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.sheet.style.transition = '';
    this.resolveSnap();
  }

  resolveSnap() {
    const curH = this.sheet.getBoundingClientRect().height;
    const snaps = this.getSnapHeights();
    const diffPeek = Math.abs(curH - snaps.peek);
    const diffHalf = Math.abs(curH - snaps.half);
    const diffFull = Math.abs(curH - snaps.full);

    if (diffFull < diffHalf && diffFull < diffPeek) this.snapTo('full');
    else if (diffHalf < diffPeek) this.snapTo('half');
    else this.snapTo('peek');
  }
}

window.BottomSheet = BottomSheet;
