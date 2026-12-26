import {type JSX} from '@solidjs/web';

interface SurfaceProps {
  bordered?: boolean;
  children: JSX.Element;
}

export default function Surface(props: SurfaceProps) {
  return (
    <div class={['surface', {'surface-bordered': props.bordered}]}>
      {props.children}
    </div>
  );
}
