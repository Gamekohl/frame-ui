import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FrControlValueAccessor, provideDsValueAccessor } from '@frame-ui-ng/components/forms';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

export type FrFileRejection = {
  readonly file: File;
  readonly reason: 'type' | 'size' | 'count';
};

/** Drop zone with a list of the chosen files. It hands you the files, sending them is up to the app. */
@Component({
  selector: 'frame-file-upload',
  exportAs: 'frFileUpload',
  providers: [provideDsValueAccessor(FrFileUpload)],
  host: {
    class: 'frame-file-upload',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-invalid]': 'invalid() ? "" : null',
    '[attr.data-dragging]': 'dragging() ? "" : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- A label, so its text names the input together with a field label. -->
    <label class="frame-file-upload__zone">
      <span class="frame-file-upload__content">
        <ng-content>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"></path>
            <path d="m7 9 5-5 5 5"></path>
            <path d="M12 4v12"></path>
          </svg>
          <span>{{ labels.fileUploadDrop }}</span>
        </ng-content>
      </span>
      <!-- Lies over the zone, so the browser itself handles clicks, keys, and dropped files. -->
      <input
        #picker
        class="frame-file-upload__input"
        type="file"
        [attr.id]="inputId()"
        [attr.accept]="accept()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-describedby]="ariaDescribedby()"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [multiple]="multiple()"
        [disabled]="disabled()"
        (change)="addFiles(picker.files); picker.value = ''"
        (dragenter)="dragging.set(true)"
        (dragleave)="dragging.set(false)"
        (drop)="dragging.set(false)"
        (blur)="markAsTouched()"
      />
    </label>

    @if (files().length > 0) {
      <ul class="frame-file-upload__list">
        @for (file of files(); track file) {
          <li class="frame-file-upload__file">
            <span class="frame-file-upload__name">{{ file.name }}</span>
            <span class="frame-file-upload__size">{{ formatSize(file.size) }}</span>
            <button
              class="frame-file-upload__remove"
              type="button"
              [attr.aria-label]="labels.remove + ' ' + file.name"
              [disabled]="disabled()"
              (click)="remove(file)"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M18 6 6 18"></path>
                <path d="m6 6 12 12"></path>
              </svg>
            </button>
          </li>
        }
      </ul>
    }
  `,
})
export class FrFileUpload extends FrControlValueAccessor<readonly File[] | null> {
  private readonly picker = viewChild.required<ElementRef<HTMLInputElement>>('picker');
  private readonly locale = inject(LOCALE_ID);
  protected readonly labels = inject(FRAME_UI_CONFIG).labels;
  protected readonly dragging = signal(false);

  readonly value = model<readonly File[] | null>([]);
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Same format as on a native input, e.g. `image/*,.pdf`. Also checked for dropped files. */
  readonly accept = input<string | null>(null);
  /** Largest allowed size of one file in bytes. */
  readonly maxSize = input(Infinity, { transform: numberAttribute });
  readonly maxFiles = input(Infinity, { transform: numberAttribute });
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly invalidInput = input(false, { alias: 'invalid', transform: booleanAttribute });
  /** Id for the inner input, so a `<label for>` can point at it. */
  readonly inputId = input<string | null>(null);
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  /** Files that were not taken over, with the reason. */
  readonly rejected = output<readonly FrFileRejection[]>();

  readonly files = computed(() => this.value() ?? []);
  readonly disabled = computed(() => this.disabledInput() || this.formDisabled());
  readonly invalid = computed(() => this.showInvalid(this.invalidInput()));

  addFiles(list: FileList | readonly File[] | null): void {
    const rejections: FrFileRejection[] = [];
    const files = this.multiple() ? [...this.files()] : [];
    const limit = this.multiple() ? this.maxFiles() : 1;

    for (const file of Array.from(list ?? [])) {
      const reason = !accepts(this.accept(), file)
        ? 'type'
        : file.size > this.maxSize()
          ? 'size'
          : files.length >= limit
            ? 'count'
            : null;

      if (reason) {
        rejections.push({ file, reason });
      } else {
        files.push(file);
      }
    }

    // A rejected file must not clear the one that is already there.
    if (rejections.length < (list?.length ?? 0)) {
      this.commit(files);
    }

    if (rejections.length > 0) {
      this.rejected.emit(rejections);
    }
  }

  remove(file: File): void {
    this.commit(this.files().filter((item) => item !== file));
    // The button that had the focus is gone.
    this.picker().nativeElement.focus();
  }

  protected formatSize(bytes: number): string {
    const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'];
    const index = bytes < 1 ? 0 : Math.min(Math.floor(Math.log10(bytes) / 3), units.length - 1);

    return new Intl.NumberFormat(this.locale, {
      style: 'unit',
      unit: units[index],
      maximumFractionDigits: 1,
    }).format(bytes / 1000 ** index);
  }

  protected setViewValue(value: readonly File[] | null): void {
    this.value.set(value ?? []);
  }

  private commit(files: readonly File[]): void {
    this.value.set(files);
    this.notifyValueChange(files);
    this.markAsTouched();
  }
}

/** Browsers ignore `accept` for dropped files. */
function accepts(accept: string | null, file: File): boolean {
  const rules = (accept ?? '')
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  const type = file.type.toLowerCase();

  return (
    rules.length === 0 ||
    rules.some((rule) =>
      rule.startsWith('.')
        ? file.name.toLowerCase().endsWith(rule)
        : rule.endsWith('/*')
          ? type.startsWith(rule.slice(0, -1))
          : type === rule,
    )
  );
}
