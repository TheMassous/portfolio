import { projects, type ProjectId } from "@/content/portfolio";

/** Each project has its own link, e.g. /#chestxpert. Browser only. */
export function projectInLink(): ProjectId | undefined {
  return projects.find(({ id }) => `#${id}` === window.location.hash)?.id;
}
