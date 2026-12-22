import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { FrComboboxModule } from '@frame-ui-ng/components/combobox';

const CITIES = [
  { id: 'ber', name: 'Berlin' },
  { id: 'bcn', name: 'Barcelona' },
  { id: 'lis', name: 'Lisbon' },
  { id: 'osl', name: 'Oslo' },
  { id: 'par', name: 'Paris' },
  { id: 'prg', name: 'Prague' },
];

@Component({
  selector: 'docs-combobox-server-preview',
  host: {
    class: 'block w-full max-w-md',
  },
  imports: [FrComboboxModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      frCombobox
      showClear
      [filter]="false"
      [itemToStringValue]="nameOf"
      [(value)]="selected"
      (queryChange)="search($event)"
    >
      <input frComboboxInput aria-label="City" placeholder="Search cities" />

      <ng-template frComboboxContent>
        <div frComboboxPanel>
          <p frComboboxEmpty>{{ loading() ? 'Searching…' : 'No cities found.' }}</p>
          <div frComboboxList>
            @for (city of cities(); track city.id) {
              <button frComboboxItem [value]="city.id">{{ city.name }}</button>
            }
          </div>
        </div>
      </ng-template>
    </div>
  `,
})
export class DocsComboboxServerPreviewComponent {
  private timer?: ReturnType<typeof setTimeout>;

  protected readonly cities = signal(CITIES);
  protected readonly loading = signal(false);
  protected readonly selected = signal<string | string[] | null>(null);
  protected readonly nameOf = (id: unknown) => CITIES.find((city) => city.id === id)?.name ?? '';

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** Stands in for a request to a server. */
  protected search(query: string): void {
    clearTimeout(this.timer);
    this.loading.set(true);
    this.timer = setTimeout(() => {
      this.cities.set(
        CITIES.filter((city) => city.name.toLowerCase().includes(query.trim().toLowerCase())),
      );
      this.loading.set(false);
    }, 300);
  }
}
