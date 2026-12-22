import { ApplicationConfig } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { provideFrameUI } from '@frame-ui-ng/components/theme';
import { provideHttpClient } from '@angular/common/http';

import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { routes } from './app.routes';
import { onViewTransitionCreated } from './shared/view-transition';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'enabled',
      }),
      withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated }),
    ),
    provideClientHydration(withEventReplay()),
    provideHttpClient(),
    provideFrameUI(),
  ],
};
