import { LaunchProps, showToast, Toast } from "@raycast/api";
import { copyAndConfirm, DoiArguments, fail, fetchShortDoi, resolveInputDoi } from "./doi";

export default async function Command(props: LaunchProps<{ arguments: DoiArguments }>) {
  const doi = await resolveInputDoi(props.arguments);
  if (!doi) return;
  await showToast({ style: Toast.Style.Animated, title: "Looking up short DOI…", message: doi });
  try {
    const shortDoi = await fetchShortDoi(doi);
    await copyAndConfirm(shortDoi, `Copied ${shortDoi}`);
  } catch (error) {
    await fail("Could not get short DOI", error);
  }
}
