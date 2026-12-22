import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { FrFileRejection, FrFileUpload } from '../../public-api';

@Component({
  imports: [FrFileUpload, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <frame-file-upload
      [formControl]="control"
      [multiple]="multiple()"
      accept="image/*,.pdf"
      [maxSize]="2000"
      [maxFiles]="2"
      (rejected)="rejected.set($event)"
    />
  `,
})
class FileUploadHostComponent {
  readonly control = new FormControl<readonly File[]>([]);
  readonly multiple = signal(true);
  readonly rejected = signal<readonly FrFileRejection[]>([]);
}

const file = (name: string, type = '', size = 10) => new File(['x'.repeat(size)], name, { type });

describe('FileUpload', () => {
  function create() {
    const fixture = TestBed.createComponent(FileUploadHostComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector('input')!;
    const choose = (...files: File[]) => {
      Object.defineProperty(input, 'files', { value: files, configurable: true });
      input.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    };
    const names = () => fixture.componentInstance.control.value!.map((item) => item.name);

    return { fixture, host: fixture.componentInstance, element, input, choose, names };
  }

  it('takes matching files and says why others were left out', () => {
    const { host, choose, names } = create();

    choose(
      file('photo.png', 'image/png'),
      file('notes.txt', 'text/plain'),
      file('large.pdf', 'application/pdf', 3000),
      file('Report.PDF'),
      file('more.png', 'image/png'),
    );

    expect(names()).toEqual(['photo.png', 'Report.PDF']);
    expect(host.rejected().map((item) => [item.file.name, item.reason])).toEqual([
      ['notes.txt', 'type'],
      ['large.pdf', 'size'],
      ['more.png', 'count'],
    ]);
  });

  it('replaces a single file, but not with a rejected one', () => {
    const { fixture, host, choose, names } = create();
    host.multiple.set(false);
    fixture.detectChanges();

    choose(file('first.png', 'image/png'));
    choose(file('second.png', 'image/png'));
    expect(names()).toEqual(['second.png']);

    choose(file('notes.txt', 'text/plain'));
    expect(names()).toEqual(['second.png']);
  });

  it('lists the files with size and removes them', () => {
    const { fixture, element, input, choose, names } = create();
    document.body.append(element);
    choose(file('photo.png', 'image/png', 1500), file('scan.pdf'));

    expect(element.querySelector('.frame-file-upload__size')?.textContent).toBe('1.5 kB');
    const remove = element.querySelector<HTMLButtonElement>('.frame-file-upload__remove')!;
    expect(remove.getAttribute('aria-label')).toBe('Remove photo.png');

    remove.click();
    fixture.detectChanges();
    expect(names()).toEqual(['scan.pdf']);
    expect(document.activeElement).toBe(input);
    element.remove();
  });
});
