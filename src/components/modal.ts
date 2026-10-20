/**
 * Smart Hostel Management System - Modal Management
 */

export function openAppModal(options: {
  title: string;
  body: string;
  footer?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onShow?: () => void;
}): void {
  let modalEl = document.getElementById('appDynamicModal');
  if (!modalEl) {
    const modalHtml = `
      <div class="modal fade" id="appDynamicModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered" id="appDynamicModalDialog">
          <div class="modal-content border-0 shadow-lg">
            <div class="modal-header bg-light border-bottom py-2 px-3">
              <h5 class="modal-title fs-6 fw-bold text-dark d-flex align-items-center gap-2" id="appDynamicModalTitle"></h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-3" id="appDynamicModalBody"></div>
            <div class="modal-footer bg-light border-top py-2 px-3" id="appDynamicModalFooter"></div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    modalEl = document.getElementById('appDynamicModal')!;
  }

  const dialog = document.getElementById('appDynamicModalDialog')!;
  dialog.className = `modal-dialog modal-dialog-centered ${options.size ? `modal-${options.size}` : 'modal-lg'}`;

  const titleEl = document.getElementById('appDynamicModalTitle')!;
  titleEl.innerHTML = options.title;

  const bodyEl = document.getElementById('appDynamicModalBody')!;
  bodyEl.innerHTML = options.body;

  const footerEl = document.getElementById('appDynamicModalFooter')!;
  if (options.footer !== undefined) {
    footerEl.innerHTML = options.footer;
    footerEl.classList.remove('d-none');
  } else {
    footerEl.innerHTML = '<button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>';
    footerEl.classList.remove('d-none');
  }

  // @ts-ignore
  if (window.bootstrap && window.bootstrap.Modal) {
    // @ts-ignore
    const modalInstance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
    modalInstance.show();
    if (options.onShow) {
      setTimeout(options.onShow, 100);
    }
  }
}

export function closeAppModal(): void {
  const modalEl = document.getElementById('appDynamicModal');
  if (modalEl) {
    // @ts-ignore
    if (window.bootstrap && window.bootstrap.Modal) {
      // @ts-ignore
      const modalInstance = window.bootstrap.Modal.getInstance(modalEl);
      if (modalInstance) {
        modalInstance.hide();
      }
    }
  }
}
