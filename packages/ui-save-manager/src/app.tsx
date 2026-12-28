import {createRouter, intentPreload, RouteSectionProps, useMatch} from "@solidjs/router";
import {fileRoutes} from "@solidjs/router/fs";
import {pageRoutes} from "virtual:file-routes";
import "./app.css";
import {Component, Loading, Show} from "solid-js";
import {appName, resolveVersionLabel} from "~/messages/appMessages";
import HomeDisclaimer from "~/components/HomeDisclaimer";
import ApplicationTitle from "~/components/shell/ApplicationTitle";
import SaveManagerMenu from "~/components/shell/SaveManagerMenu";
import {preventDropOutsideAreas} from "~/lib/preventDropOutsideAreas";
import {PAGE_PATHS} from "~/lib/pagePaths";
import {version} from "../package.json";
import {LoadedSaveProvider} from "~/providers/LoadedSaveProvider.tsx";
import {HistoryClearingProvider} from "~/providers/HistoryClearingProvider.tsx";
import {KeptSavesProvider} from "~/providers/KeptSavesProvider.tsx";
import {MergedSavesProvider} from "~/providers/MergedSavesProvider.tsx";
import {PowerDisplayFormProvider} from "~/providers/PowerDisplayFormProvider.tsx";

const Router = createRouter({routes: fileRoutes(pageRoutes), preloadLinks: intentPreload()});

const Layout: Component<RouteSectionProps> = (props) => {
  preventDropOutsideAreas();
  const isHomePage = useMatch(() => PAGE_PATHS.homePath);

  return (
    <LoadedSaveProvider>
      <Show when={isHomePage()}>
        <header>
          <ApplicationTitle class="text-center drop-shadow-engraved">{appName}</ApplicationTitle>
        </header>
      </Show>
      <HistoryClearingProvider>
        <div class={["container rounded-lg shell", {"shell-without-menu": !!isHomePage()}]}>
          <Show when={!isHomePage()}>
            <SaveManagerMenu/>
          </Show>
          <main class="shell-page">
            <HomeDisclaimer/>
            <Loading>
              {props.children}
            </Loading>
          </main>
        </div>
      </HistoryClearingProvider>
      <footer class="application-version" data-testid="application-version">
        {resolveVersionLabel(version)}
      </footer>
    </LoadedSaveProvider>
  );
};

export default function App() {
  return (
    <Loading>
      <MergedSavesProvider>
        <KeptSavesProvider>
          <PowerDisplayFormProvider>
            <Router>
              {(props) => <Layout {...props}/>}
            </Router>
          </PowerDisplayFormProvider>
        </KeptSavesProvider>
      </MergedSavesProvider>
    </Loading>
  );
}
