import { LaunchProps, showToast, Toast } from "@raycast/api";
import { copyAndConfirm, DoiArguments, fail, fetchBibtex, resolveInputDoi } from "./doi";

export default async function Command(props: LaunchProps<{ arguments: DoiArguments }>) {
  const doi = await resolveInputDoi(props.arguments);
  if (!doi) return;
  await showToast({ style: Toast.Style.Animated, title: "Fetching BibTeX…", message: doi });
  try {
    await copyAndConfirm(await fetchBibtex(doi), `Copied BibTeX for ${doi}`);
  } catch (error) {
    await fail("Could not get BibTeX", error);
  }
}
