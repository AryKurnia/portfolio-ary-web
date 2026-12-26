"use client";

import { SectionCard } from "../ui/SectionCard";
import { AboutFields, HomeFields, QueryState, useProfile } from "./profile";

export function HomeSection() {
  const profile = useProfile();
  return (
    <SectionCard id="home" description="Hero greeting, tagline, status bar and photo.">
      <QueryState label="profile" rows={2} isPending={profile.isPending} isError={profile.isError} refetch={() => void profile.refetch()}>
        {profile.data && <HomeFields profile={profile.data} />}
      </QueryState>
    </SectionCard>
  );
}

export function AboutSection() {
  const profile = useProfile();
  return (
    <SectionCard id="about-me" description="Short profile paragraph.">
      <QueryState label="profile" rows={2} isPending={profile.isPending} isError={profile.isError} refetch={() => void profile.refetch()}>
        {profile.data && <AboutFields profile={profile.data} />}
      </QueryState>
    </SectionCard>
  );
}
