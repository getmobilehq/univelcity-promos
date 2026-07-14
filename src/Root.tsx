import React from "react";
import { Composition } from "remotion";
import "./index.css";
import "./fonts";
import { BrandPromo } from "./BrandPromo";
import { CoursePromo, type CoursePromoProps } from "./CoursePromo";
import courses from "./data/courses.json";
import type { Course } from "./data/brand";

const FPS = 30;
const COURSE_DURATION = 15 * FPS; // 15s
const BRAND_DURATION = 15 * FPS;

/** YouTube / landscape ads */
const LANDSCAPE = { width: 1920, height: 1080 } as const;
/** Stories / Reels / TikTok */
const PORTRAIT = { width: 1080, height: 1920 } as const;

const typedCourses = courses as Course[];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* —— 16:9 —— */}
      <Composition
        id="BrandPromo"
        component={BrandPromo}
        durationInFrames={BRAND_DURATION}
        fps={FPS}
        {...LANDSCAPE}
      />

      {typedCourses.map((course) => (
        <Composition
          key={course.id}
          id={`Course-${course.id}`}
          component={CoursePromo}
          durationInFrames={COURSE_DURATION}
          fps={FPS}
          {...LANDSCAPE}
          defaultProps={
            {
              course,
            } satisfies CoursePromoProps
          }
        />
      ))}

      {/* —— 9:16 —— */}
      <Composition
        id="BrandPromo-9x16"
        component={BrandPromo}
        durationInFrames={BRAND_DURATION}
        fps={FPS}
        {...PORTRAIT}
      />

      {typedCourses.map((course) => (
        <Composition
          key={`${course.id}-9x16`}
          id={`Course-${course.id}-9x16`}
          component={CoursePromo}
          durationInFrames={COURSE_DURATION}
          fps={FPS}
          {...PORTRAIT}
          defaultProps={
            {
              course,
            } satisfies CoursePromoProps
          }
        />
      ))}
    </>
  );
};
