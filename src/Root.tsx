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
const WIDTH = 1920;
const HEIGHT = 1080;

const typedCourses = courses as Course[];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BrandPromo"
        component={BrandPromo}
        durationInFrames={BRAND_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {typedCourses.map((course) => (
        <Composition
          key={course.id}
          id={`Course-${course.id}`}
          component={CoursePromo}
          durationInFrames={COURSE_DURATION}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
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
