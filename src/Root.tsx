import React from "react";
import { Composition } from "remotion";
import "./index.css";
import "./fonts";
import { BrandPromo } from "./BrandPromo";
import { CoursePromo, type CoursePromoProps } from "./CoursePromo";
import courses from "./data/courses.json";
import type { Course } from "./data/brand";
import {
  FORMAT_ORDER,
  FORMATS,
  PROMO_DURATION_FRAMES,
  FPS,
  compositionId,
  type FormatId,
} from "./formats";

const typedCourses = courses as Course[];

const brandDefaults = {
  showSafeZones: false as boolean,
  withVoiceover: true as boolean,
  withCaptions: true as boolean,
};
const courseDefaults = (course: Course) =>
  ({
    course,
    showSafeZones: false,
    withVoiceover: true,
    withCaptions: true,
  }) satisfies CoursePromoProps;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {FORMAT_ORDER.map((formatId: FormatId) => {
        const format = FORMATS[formatId];
        return (
          <React.Fragment key={formatId}>
            <Composition
              id={compositionId("BrandPromo", format)}
              component={BrandPromo}
              durationInFrames={PROMO_DURATION_FRAMES}
              fps={FPS}
              width={format.width}
              height={format.height}
              defaultProps={brandDefaults}
            />

            {typedCourses.map((course) => (
              <Composition
                key={`${course.id}-${formatId}`}
                id={compositionId(`Course-${course.id}`, format)}
                component={CoursePromo}
                durationInFrames={PROMO_DURATION_FRAMES}
                fps={FPS}
                width={format.width}
                height={format.height}
                defaultProps={courseDefaults(course)}
              />
            ))}
          </React.Fragment>
        );
      })}
    </>
  );
};
