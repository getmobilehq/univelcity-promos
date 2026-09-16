import type { Course } from "./brand";

/**
 * Spoken scripts for ~12–14s ads (not a full read of on-screen copy).
 * Edit here or set `voiceover` on a course in courses.json to override.
 */

export const BRAND_VOICEOVER_ID = "brand";

export const brandVoiceoverText =
  "The world is changing. Your skills should change too. " +
  "Learn to build with AI — live, hands-on — at Univelcity. " +
  "Browse courses today.";

/** Frames to wait before VO so the open lands first (30fps → ~0.27s). */
export const VOICEOVER_START_FRAME = 8;

export function courseVoiceoverText(course: Course): string {
  if (course.voiceover?.trim()) {
    return course.voiceover.trim();
  }
  return (
    `${course.title}. ${course.tagline} ` +
    `${course.cta} at Univelcity.`
  );
}

export function brandAudioFile(): string {
  return "audio/brand.mp3";
}

export function courseAudioFile(courseId: string): string {
  return `audio/course-${courseId}.mp3`;
}

export function brandCaptionsFile(): string {
  return "audio/brand.captions.json";
}

export function courseCaptionsFile(courseId: string): string {
  return `audio/course-${courseId}.captions.json`;
}
