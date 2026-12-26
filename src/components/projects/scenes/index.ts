import type { ProjectId } from "@/content/portfolio";
import type { Scene } from "../types";
import { chestxpert } from "./ChestXpert";
import { english } from "./English";
import { gymz } from "./Gymz";
import { teachini } from "./Teachini";
import { twitter } from "./Twitter";
import { vermeg } from "./Vermeg";

/** How each project opens. */
export const scenes: Record<ProjectId, Scene> = { vermeg, gymz, chestxpert, twitter, teachini, english };
