export { GuiDirectiveBody as directive } from './gui-directive-body';
export { getCustomElement, isRemoteLoaded } from './gui-service';
export { buildCustomElName, waitForWebComponent } from './gui-utils';
export { ElementsMap } from './custom-elements-map.constant';
export { defineCustomElements } from './define-custom-element';

import { buildCustomElName, waitForWebComponent } from './gui-utils';
import { ElementsMap } from './custom-elements-map.constant';
export const GuiUtils = { ElementsMap, buildCustomElName, waitForWebComponent };
