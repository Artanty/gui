# Bus & web-component exposure protocol

The event bus is the control channel between host and remotes; web
components are the UI channel. Both revolve around typlib.

## Event bus (typlib)

- `EVENT_BUS` = `BehaviorSubject<BusEvent>` shared singleton via DI
  (AppModule provides it in web/); an endpoint's identity is
  `projectId@namespace` (e.g. `note@web-host`, `gui@web`).
- GuiComponent (MF `./Component`) defines LOCAL tokens
  `EVENT_BUS_LISTENER` / `EVENT_BUS_PUSHER` (they are NOT imported from
  typlib): the listener filters events with
  `to === PROJECT_ID@NAMESPACE`, the pusher just `next()`s onto the bus.
- Known event pairs (platform-wide; distilled from the pre-harness
  AGENTS.md — verify in ../host when touching them):
  - `ASK_ROUTER_PATH` / `ROUTER_PATH` — host↔remote router sync
  - `ASK_REMOTE_RESOURCE` / `REMOTE_RESOURCE` — fetching directive
    classes (the GuiDirectiveBody delivery mechanism)
  - `ASK_BACK_URLS` / `ANSWER` — backend URL discovery
  - `ADD_REMOTES` → `ADD_REMOTES_DONE` → `SET_REMOTES_CONFIGS_DONE` →
    `AUTH_DONE` — host boot lifecycle
  - `REGISTER_COMPONENTS` / `RENDER_COMPONENTS` — remote component
    rendering

## remote.json contract

Each remote serves `assets/configs/remote.json`; the host fetches it and
wires `event_bus_hooks` (trigger→action patterns) and `interceptors`
(HTTP interceptor rules, e.g. auto auth-header injection). gui's file is
currently empty.

## GuiDirectiveBody — how a remote renders a gui element

Key file: `web/src/app/gui/_exposed/gui-directive-body.ts`.

1. Remote asks the host for the `gui@web` resource
   (`{ remoteName: 'gui', resourceName: 'directive', busEventId: … }`)
   via `ASK_REMOTE_RESOURCE`.
2. Host returns the `GuiDirectiveBody` class.
3. Remote instantiates it (element, injector, WebComponentWrapperComponent…).
4. Remote calls `await directiveBody._findCustomElement()`.
5. gui reads the element's tagName + type, looks it up in `ElementsMap`
   (key built by `buildCustomElName`: `DIV__<ID>` when an `id` attribute
   is present, else `<TAG>__<TYPE>` — uppercased, `-`→`_`), extracts the
   owning remote from the tag's first segment, checks that remote is
   loaded.
6. Fetches the element assuming the remote defined it:
   `customElements.get(customElementName)`.

Elements that define themselves live in the exposed module (the main
module only USES the components directly). The host knows how to reach a
remote's `Exposed` module and define custom elements there.

Helpers (`gui-service.ts` / `gui-utils.ts`, exported via `./Exposed`):
`getCustomElement(key)` resolves the tag via ElementsMap and validates
the remote is loaded (`window[remoteName]`; remote name = tag prefix
before the first `-`); `waitForWebComponent(tag)` polls
`customElements.get` every 100 ms, 5 s timeout.

Note: the consumer-side `WebComponentWrapperComponent` — the latest
actual version lives in doro@web (per the old web/README).
