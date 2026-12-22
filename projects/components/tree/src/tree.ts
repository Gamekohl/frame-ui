import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  computed,
  contentChild,
  inject,
  input,
  model,
  signal,
} from '@angular/core';

export interface FrTreeNode {
  /** Unique in the whole tree. */
  readonly id: string;
  readonly label: string;
  readonly children?: readonly FrTreeNode[];
  /** Shows the arrow before the children are there, to load them when the node opens. */
  readonly expandable?: boolean;
  readonly disabled?: boolean;
}

export interface FrTreeNodeContext<T extends FrTreeNode = FrTreeNode> {
  readonly $implicit: T;
  readonly expanded: boolean;
  readonly level: number;
}

interface VisibleNode {
  readonly node: FrTreeNode;
  readonly parent: FrTreeNode | null;
  readonly expandable: boolean;
  readonly context: FrTreeNodeContext;
  readonly position: number;
  readonly size: number;
}

/** Template for the content of every node, for example with an icon. */
@Directive({ selector: 'ng-template[frTreeNode]' })
export class FrTreeNodeTemplate {
  readonly template = inject<TemplateRef<FrTreeNodeContext>>(TemplateRef);
}

/** Tree view for nested data such as folders, with single selection and full keyboard support. */
@Component({
  selector: 'frame-tree',
  exportAs: 'frTree',
  imports: [NgTemplateOutlet],
  host: {
    class: 'frame-tree',
    role: 'tree',
    '(keydown)': 'handleKeydown($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (item of visible(); track item.node.id) {
      <!-- The tree itself listens for Enter and Space. -->
      <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events -->
      <div
        class="frame-tree__node"
        role="treeitem"
        [style.--frame-tree-level]="item.context.level"
        [attr.data-node]="item.node.id"
        [attr.aria-level]="item.context.level"
        [attr.aria-posinset]="item.position"
        [attr.aria-setsize]="item.size"
        [attr.aria-expanded]="item.expandable ? item.context.expanded : null"
        [attr.aria-selected]="item.node.id === selected()"
        [attr.aria-disabled]="item.node.disabled ? 'true' : null"
        [attr.tabindex]="item.node.id === tabStop() ? 0 : -1"
        (click)="activate(item)"
        (focus)="focused.set(item.node.id)"
      >
        <span class="frame-tree__toggle" aria-hidden="true">
          @if (item.expandable) {
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m9 18 6-6-6-6"></path>
            </svg>
          }
        </span>
        <span class="frame-tree__label">
          @if (nodeTemplate(); as custom) {
            <ng-container
              [ngTemplateOutlet]="custom.template"
              [ngTemplateOutletContext]="item.context"
            />
          } @else {
            {{ item.node.label }}
          }
        </span>
      </div>
    }
  `,
})
export class FrTree {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly nodeTemplate = contentChild(FrTreeNodeTemplate);
  protected readonly focused = signal<string | null>(null);

  readonly nodes = input.required<readonly FrTreeNode[]>();
  /** Id of the selected node. */
  readonly selected = model<string | null>(null);
  /** Ids of the open nodes. */
  readonly expanded = model<readonly string[]>([]);

  /** A flat list, because closed branches need no elements and the arrow keys walk it line by line. */
  protected readonly visible = computed(() => {
    const expanded = new Set(this.expanded());
    const result: VisibleNode[] = [];
    const add = (nodes: readonly FrTreeNode[], parent: FrTreeNode | null, level: number) =>
      nodes.forEach((node, index) => {
        const expandable = !!node.children?.length || !!node.expandable;
        const isOpen = expandable && expanded.has(node.id);

        result.push({
          node,
          parent,
          expandable,
          context: { $implicit: node, expanded: isOpen, level },
          position: index + 1,
          size: nodes.length,
        });

        if (isOpen) {
          add(node.children ?? [], node, level + 1);
        }
      });

    add(this.nodes(), null, 1);
    return result;
  });

  /** The one node the Tab key stops at. */
  protected readonly tabStop = computed(() => {
    const ids = this.visible().map((item) => item.node.id);

    return (
      [this.focused(), this.selected()].find((id) => id !== null && ids.includes(id)) ?? ids[0]
    );
  });

  expand(id: string): void {
    if (!this.expanded().includes(id)) {
      this.expanded.update((ids) => [...ids, id]);
    }
  }

  collapse(id: string): void {
    if (this.expanded().includes(id)) {
      this.expanded.update((ids) => ids.filter((item) => item !== id));
    }
  }

  protected activate(item: VisibleNode): void {
    if (item.node.disabled) {
      return;
    }

    this.selected.set(item.node.id);

    if (item.context.expanded) {
      this.collapse(item.node.id);
    } else if (item.expandable) {
      this.expand(item.node.id);
    }
  }

  protected handleKeydown(event: KeyboardEvent): void {
    const visible = this.visible();
    const index = visible.findIndex((item) => item.node.id === this.tabStop());
    const item = visible[index];
    const isNode = (event.target as HTMLElement).getAttribute('role') === 'treeitem';

    // Buttons and inputs inside a node template keep their keys.
    if (!item || !isNode || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const isRtl = getComputedStyle(this.host).direction === 'rtl';

    switch (event.key) {
      case 'ArrowDown':
        this.focusNode(visible[index + 1]);
        break;
      case 'ArrowUp':
        this.focusNode(visible[index - 1]);
        break;
      case 'Home':
        this.focusNode(visible[0]);
        break;
      case 'End':
        this.focusNode(visible.at(-1));
        break;
      case isRtl ? 'ArrowLeft' : 'ArrowRight':
        if (item.context.expanded) {
          this.focusNode(visible[index + 1]?.parent === item.node ? visible[index + 1] : undefined);
        } else if (item.expandable && !item.node.disabled) {
          this.expand(item.node.id);
        }
        break;
      case isRtl ? 'ArrowRight' : 'ArrowLeft':
        if (item.context.expanded && !item.node.disabled) {
          this.collapse(item.node.id);
        } else {
          this.focusNode(visible.find((other) => other.node === item.parent));
        }
        break;
      case 'Enter':
      case ' ':
        this.activate(item);
        break;
      default:
        if (event.key.length === 1) {
          this.focusByLetter(event.key, index);
        }
        return;
    }

    event.preventDefault();
  }

  private focusByLetter(letter: string, index: number): void {
    const visible = this.visible();
    const next = [...visible.slice(index + 1), ...visible.slice(0, index)];

    this.focusNode(
      next.find((item) => item.node.label.toLowerCase().startsWith(letter.toLowerCase())),
    );
  }

  private focusNode(item: VisibleNode | undefined): void {
    const index = item ? this.visible().indexOf(item) : -1;

    this.host.querySelectorAll<HTMLElement>('.frame-tree__node')[index]?.focus();
  }
}
