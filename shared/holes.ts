/**
 * Published par and yardages for 푸른솔GC 포천 (meters).
 * Tips are short original hazard notes for the in-game signs, not the club's prose.
 * Source tables: https://www.purunsol.co.kr/Course/Info.aspx
 * Captured 2026-12-05. See references/purunsol/.
 */

export type CourseId = "mountain" | "valley" | "lake";
export type HoleShape = "straight" | "dogleg-left" | "dogleg-right";

export interface CourseInfo {
  id: CourseId;
  name: string;
  letter: string;
  blurb: string;
  /** Flag and sign accent. */
  color: number;
}

export interface HoleFact {
  course: CourseId;
  hole: number;
  par: 3 | 4 | 5;
  black: number;
  blue: number;
  white: number;
  lady: number;
  tip: string;
  shape: HoleShape;
  /** Side water, not drawn across the walking path. */
  water: Array<"left" | "right" | "front">;
  bunkers: Array<"landing-left" | "landing-right" | "green-left" | "green-right" | "green-front">;
  rocks: Array<"left" | "right">;
}

export const COURSES: CourseInfo[] = [
  {
    id: "mountain",
    name: "마운틴",
    letter: "M",
    blurb: "계곡과 암벽이 많은 북쪽 9홀",
    color: 0xc4503a,
  },
  {
    id: "valley",
    name: "밸리",
    letter: "V",
    blurb: "숲과 호수가 붙은 동쪽 9홀",
    color: 0x2f6d4f,
  },
  {
    id: "lake",
    name: "레이크",
    letter: "L",
    blurb: "워터해저드가 많은 서쪽 9홀",
    color: 0x1d6fbf,
  },
];

export const HOLES: HoleFact[] = [
  hole("mountain", 1, 5, 567, 528, 503, 438, "내리막 티. 왼쪽 연못, 이후 왼쪽 암벽·오른쪽 호수.", "dogleg-left", ["left", "right"], ["landing-left"], ["left"]),
  hole("mountain", 2, 4, 393, 356, 330, 278, "계곡을 넘는 파4. 착지 양쪽 벙커, 도그레그 레프트.", "dogleg-left", ["left"], ["landing-left", "landing-right"], []),
  hole("mountain", 3, 4, 420, 389, 363, 286, "좁은 착지. 그린 좌우 벙커, 오르막 어프로치.", "straight", [], ["green-left", "green-right"], []),
  hole("mountain", 4, 4, 410, 374, 335, 265, "페어웨이 벙커 없음. 오른쪽이 유리하고 그린 오른쪽 벙커가 큼.", "straight", [], ["green-right"], []),
  hole("mountain", 5, 3, 220, 194, 175, 142, "긴 파3. 오른쪽 암벽, 그린 앞 계곡.", "straight", ["front"], [], ["right"]),
  hole("mountain", 6, 5, 540, 508, 495, 445, "왼쪽 호수와 계곡을 넘기면 짧아지는 파5.", "dogleg-left", ["left"], [], []),
  hole("mountain", 7, 4, 350, 321, 302, 253, "내리막. 왼쪽 암벽, 그린 앞 호수.", "straight", ["front", "left"], [], ["left"]),
  hole("mountain", 8, 3, 190, 158, 123, 99, "내리막 파3. 오른쪽 호수, 왼쪽 벙커.", "straight", ["right"], ["green-left"], []),
  hole("mountain", 9, 4, 400, 375, 357, 301, "높은 티, 좁은 페어웨이. 착지 왼쪽 벙커. 그린 뒤가 클럽하우스 방향.", "straight", [], ["landing-left"], ["right"]),

  hole("valley", 1, 5, 526, 488, 449, 418, "오르막 파5. 페어웨이가 두 번 좁아짐.", "straight", [], ["landing-left", "landing-right"], []),
  hole("valley", 2, 4, 360, 330, 296, 266, "좌우가 해저드. 그린 주변 벙커.", "straight", ["left", "right"], ["green-left", "green-right"], []),
  hole("valley", 3, 4, 390, 368, 348, 285, "착지 오른쪽 벙커. 그린 앞과 왼쪽 벙커.", "straight", [], ["landing-right", "green-left", "green-front"], []),
  hole("valley", 4, 3, 160, 133, 133, 116, "계곡을 넘는 짧은 파3. 호수와 벙커.", "straight", ["front", "left"], ["green-right"], []),
  hole("valley", 5, 5, 530, 501, 483, 458, "높은 홀. 왼쪽 암벽, 그린 근처 벙커 둘.", "straight", [], ["green-left", "green-right"], ["left"]),
  hole("valley", 6, 3, 185, 165, 134, 113, "챔피언 티는 골짜기 캐리. 한쪽 암벽, 반대쪽 숲.", "straight", ["front"], [], ["left"]),
  hole("valley", 7, 4, 345, 311, 311, 283, "좁은 숲 길. 왼쪽 절벽, 그린 오른쪽 벙커.", "straight", [], ["landing-left", "green-right"], ["left"]),
  hole("valley", 8, 4, 370, 307, 288, 238, "내리막. 착지 왼쪽 큰 벙커, 그린 앞뒤 벙커.", "straight", [], ["landing-left", "green-front", "green-left"], []),
  hole("valley", 9, 4, 390, 363, 324, 268, "약 25m 내리막. 오른쪽 암벽, 왼쪽 긴 벙커.", "dogleg-right", [], ["landing-left", "green-front"], ["right"]),

  hole("lake", 1, 5, 550, 512, 468, 438, "도그레그 파5. 티 오른쪽 벙커, 두 번째 착지 왼쪽 벙커.", "dogleg-right", [], ["landing-right", "landing-left"], []),
  hole("lake", 2, 4, 410, 392, 374, 302, "긴 파4. 그린 오른쪽 앞 대형 벙커.", "straight", [], ["green-right", "green-left"], []),
  hole("lake", 3, 4, 395, 372, 338, 264, "티 오른쪽 호수. 도그레그 레프트, 벙커 셋.", "dogleg-left", ["right"], ["landing-right", "green-left", "green-right"], []),
  hole("lake", 4, 3, 185, 183, 162, 100, "짧은 파3. 그린 옆 실개천과 작은 벙커.", "straight", ["left", "right"], ["green-left", "green-right"], []),
  hole("lake", 5, 4, 370, 337, 317, 255, "좁은 페어웨이. 그린 양쪽 벙커.", "straight", [], ["green-left", "green-right"], ["left"]),
  hole("lake", 6, 4, 370, 334, 301, 240, "도그레그 라이트. 페어웨이 오른쪽이 유리.", "dogleg-right", [], ["landing-left"], []),
  hole("lake", 7, 4, 350, 321, 260, 243, "착지를 벙커 셋이 조임. 그린 뒤 물.", "straight", ["front"], ["landing-left", "landing-right"], []),
  hole("lake", 8, 3, 163, 150, 128, 109, "내리막 파3. 그린 왼쪽 연못.", "straight", ["left"], [], []),
  hole("lake", 9, 5, 525, 485, 455, 371, "티샷은 계곡 너머. 착지 오른쪽 넓은 벙커, 그린 앞 벙커.", "straight", ["front"], ["landing-right", "landing-left", "green-front"], []),
];

export function holesFor(course: CourseId): HoleFact[] {
  return HOLES.filter((item) => item.course === course);
}

export function courseInfo(id: CourseId): CourseInfo {
  const found = COURSES.find((item) => item.id === id);
  if (!found) throw new Error(`unknown course ${id}`);
  return found;
}

/** Throws if a hand edit breaks the published par totals. */
export function assertScorecard(): void {
  const blackTotal: Record<CourseId, number> = {
    mountain: 3490,
    valley: 3256,
    lake: 3318,
  };
  for (const course of COURSES) {
    const holes = holesFor(course.id);
    if (holes.length !== 9) {
      throw new Error(`${course.id} has ${holes.length} holes`);
    }
    const par = holes.reduce((sum, item) => sum + item.par, 0);
    if (par !== 36) throw new Error(`${course.id} par ${par}`);
    const black = holes.reduce((sum, item) => sum + item.black, 0);
    if (black !== blackTotal[course.id]) {
      throw new Error(`${course.id} black ${black}`);
    }
    holes.forEach((item, index) => {
      if (item.hole !== index + 1) throw new Error(`${course.id} hole order`);
    });
  }
}

function hole(
  course: CourseId,
  n: number,
  par: 3 | 4 | 5,
  black: number,
  blue: number,
  white: number,
  lady: number,
  tip: string,
  shape: HoleShape,
  water: HoleFact["water"],
  bunkers: HoleFact["bunkers"],
  rocks: HoleFact["rocks"],
): HoleFact {
  return {
    course,
    hole: n,
    par,
    black,
    blue,
    white,
    lady,
    tip,
    shape,
    water,
    bunkers,
    rocks,
  };
}
