//~~ ------------------------------------------------------
//~~ The person screen is registered in both the Home and Search stacks
//~~ (like movie detail), so a cast tap stays in the tab the user is on.
//~~ ------------------------------------------------------
export const personPathnameFor = (currentPathname: string) =>
  currentPathname.includes("/search")
    ? ("/search/person/[personId]" as const)
    : ("/home/person/[personId]" as const);

/** One person screen per person: pushing a person already open goes back to it. */
export const personScreenGetId = ({ params }: { params?: Record<string, any> }) => {
  const personId = params?.personId;
  if (typeof personId === "string" || typeof personId === "number") {
    return String(personId);
  }
  return undefined;
};

export const personScreenOptions = {
  headerShown: true,
  title: "",
  // Transparent like the Home grid and movie detail; PersonContainer insets below it.
  headerTransparent: true,
  headerShadowVisible: false,
  // Native back button, chevron only (matches movie detail).
  headerBackButtonDisplayMode: "minimal",
} as const;
