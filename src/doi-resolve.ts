import { closeMainWindow, LaunchProps, open } from "@raycast/api";
import { DoiArguments, doiUrl, fail, resolveInputDoi } from "./doi";

export default async function Command(props: LaunchProps<{ arguments: DoiArguments }>) {
  const doi = await resolveInputDoi(props.arguments);
  if (!doi) return;
  try {
    await open(doiUrl(doi));
    await closeMainWindow();
  } catch (error) {
    await fail("Could not open DOI", error);
  }
}
