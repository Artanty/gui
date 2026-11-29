import { ElementsMap } from "./custom-elements-map.constant"

export async function getCustomElement(elementName: string): Promise<string> {
  const customElementName = ElementsMap[elementName as keyof typeof ElementsMap];
  if (!customElementName) {
    throw new Error(`Unknown element: ${elementName}`);
  }

  const remoteName = getRemoteName(customElementName);
  if (!isRemoteLoaded(remoteName)) {
    throw new Error(`Remote '${remoteName}' is not loaded`);
  }

  if (!customElements.get(customElementName)) {
    throw new Error(`${customElementName} is not registered`);
  }

  return customElementName;
}

export function isRemoteLoaded(remoteName: string): boolean {
  return !!(window as any)[remoteName];
}

function getRemoteName(customElementName: string): string {
  return customElementName.split('-')[0];
}
