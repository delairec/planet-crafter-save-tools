import {type ParentProps} from "solid-js";
import {HydrationScript} from "@solidjs/web";
import {appName} from "~/messages/appMessages";

export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <link rel="icon" href="/favicon.ico"/>
        <title>{appName}</title>
        <HydrationScript/>
      </head>
      <body>
        <div id="app" class="app">{props.children}</div>
      </body>
    </html>
  );
}
