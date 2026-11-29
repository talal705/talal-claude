// The browser storage keys of the PC pages, in a module of their own so a light page (Home) can read saved progress
// without loading the planner or the assembly code. The keys and their formats are unchanged.

/** Progress of the fixed practice build (the original key, so an existing learner's progress migrates in place). */
export const SIMPLE_SAVE_KEY = "ytl_simple_pc_v1";
/** The planned build and which screen the learner was on. */
export const PLAN_KEY = "ytl_pc_plan_v1";
/** Assembly progress of the planned build (version 4 snapshots). */
export const PLAN_PROGRESS_KEY = "ytl_pc_plan_progress_v1";
