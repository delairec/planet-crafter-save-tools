import {configureServerErrors} from '@solidjs/web';

configureServerErrors({
  onError: (error) => {
    console.error(error);
  }
});
