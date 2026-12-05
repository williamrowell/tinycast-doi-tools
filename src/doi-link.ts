import { LaunchProps } from "@raycast/api";
import { copyAndConfirm, DoiArguments, doiUrl, resolveInputDoi } from "./doi";

export default async function Command(props: LaunchProps<{ arguments: DoiArguments }>) {
  const doi = await resolveInputDoi(props.arguments);
  if (!doi) return;
  const url = doiUrl(doi);
  await copyAndConfirm(url, `Copied ${url}`);
}
