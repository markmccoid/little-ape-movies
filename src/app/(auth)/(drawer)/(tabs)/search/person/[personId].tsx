import React from "react";
import { useLocalSearchParams } from "expo-router";
import PersonContainer from "@/components/person/PersonContainer";

/** Actor details with their Movies and TV Shows; opened from person search or a cast member. */
const PersonRoute = () => {
  const { personId, personName, personImage } = useLocalSearchParams<{
    personId: string;
    personName?: string;
    personImage?: string;
  }>();
  return (
    <PersonContainer
      personId={parseInt(personId, 10)}
      personName={personName}
      personImage={personImage}
    />
  );
};

export default PersonRoute;
