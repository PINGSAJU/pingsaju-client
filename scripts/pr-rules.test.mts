import { describe, expect, it } from "vitest";
import {
  SECTION_HEADINGS,
  TYPES,
  checkBody,
  checkBranch,
  checkCommit,
  checkTitle,
  parseTitle,
} from "./pr-rules.mts";

const VS16 = "\uFE0F";

function body(sections: Record<string, string[]> = {}): string {
  const defaults: Record<string, string[]> = {
    "## 📍 개요": ["> 첫 화면을 만들었다"],
    [`## 🛠${VS16} 작업 내용`]: ["- 입장 버튼 추가"],
    "## 📸 결과물": ["스크린샷 없음"],
    "## 🔗 관련 링크": ["- 이슈 번호: closes #12"],
  };
  return Object.entries({ ...defaults, ...sections })
    .map(([heading, lines]) => [heading, ...lines, ""].join("\n"))
    .join("\n");
}

describe("parseTitle", () => {
  it("올바른 제목을 분해한다", () => {
    expect(parseTitle("[feat] 대운 계산 추가 - #12")).toEqual({
      type: "feat",
      description: "대운 계산 추가",
      issue: 12,
    });
  });

  it.each(TYPES)("%s 타입을 받아들인다", (type) => {
    expect(parseTitle(`[${type}] 설명 - #1`)?.type).toBe(type);
  });

  it.each([
    ["알 수 없는 타입", "[wip] 설명 - #1"],
    ["대괄호 없음", "feat 설명 - #1"],
    ["이슈 번호 없음", "[feat] 설명"],
    ["이슈 번호 0", "[feat] 설명 - #0"],
    ["이슈 번호가 0으로 시작", "[feat] 설명 - #012"],
    ["이슈 번호 뒤에 글자", "[feat] 설명 - #12번"],
    ["앞에 글자", "x[feat] 설명 - #1"],
    ["설명 없음", "[feat]  - #1"],
    ["공백 하나 부족", "[feat]설명 - #1"],
  ])("%s이면 null이다", (_label, title) => {
    expect(parseTitle(title)).toBeNull();
  });

  it("설명 안에 ' - #' 가 있어도 마지막 이슈 번호를 쓴다", () => {
    expect(parseTitle("[fix] a - #3 처리 - #7")).toEqual({
      type: "fix",
      description: "a - #3 처리",
      issue: 7,
    });
  });
});

describe("checkTitle", () => {
  it("올바른 제목은 문제가 없다", () => {
    expect(checkTitle("[feat] 첫 화면과 입장 영상 구현 - #6")).toEqual([]);
  });

  it("형식이 틀리면 형식 안내를 돌려준다", () => {
    const problems = checkTitle("첫 화면 구현");
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("형식이 아니다");
    for (const type of TYPES) expect(problems[0]).toContain(type);
  });

  it("설명이 마침표로 끝나면 알려 준다", () => {
    const problems = checkTitle("[feat] 첫 화면 구현. - #6");
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("마침표");
    expect(problems[0]).toContain("제목");
  });

  it("설명에 한글이 없으면 알려 준다", () => {
    const problems = checkTitle("[feat] add intro - #6");
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("한국어");
  });

  it("설명 앞뒤 공백을 알려 준다", () => {
    expect(checkTitle("[feat]  첫 화면 - #6")).toEqual([
      "제목의 설명 앞뒤에 공백이 있다",
    ]);
    expect(checkTitle("[feat] 첫 화면  - #6")).toEqual([
      "제목의 설명 앞뒤에 공백이 있다",
    ]);
  });

  it("문제가 여러 개면 모두 돌려준다", () => {
    expect(checkTitle("[feat]  add. - #6")).toHaveLength(3);
  });
});

describe("checkBranch", () => {
  const title = parseTitle("[feat] 첫 화면 구현 - #6");

  it("제목과 맞는 브랜치는 문제가 없다", () => {
    expect(checkBranch("feat/6-intro-landing-entry", title)).toEqual([]);
  });

  it("제목이 없어도 형식이 맞으면 문제가 없다", () => {
    expect(checkBranch("feat/6-intro", null)).toEqual([]);
  });

  it.each([
    "main",
    "feat/6",
    "feat/6-",
    "feat/06-intro",
    "feat/0-intro",
    "feat/6-Intro",
    "feat/6-intro_entry",
    "feat/6-intro--entry",
    "feat/6-intro-",
    "wip/6-intro",
    "feat/6-한글",
    "x/feat/6-intro",
    "feat/6-intro/extra",
  ])("%s 는 형식 오류다", (branch) => {
    const problems = checkBranch(branch, title);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("형식이 아니다");
    expect(problems[0]).toContain(branch);
  });

  it("형식 오류면 제목이 없어도 알려 준다", () => {
    expect(checkBranch("main", null)).toHaveLength(1);
  });

  it("타입이 다르면 알려 준다", () => {
    const problems = checkBranch("fix/6-intro", title);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("fix");
    expect(problems[0]).toContain("feat");
  });

  it("이슈 번호가 다르면 알려 준다", () => {
    const problems = checkBranch("feat/7-intro", title);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("#7");
    expect(problems[0]).toContain("#6");
  });

  it("타입과 이슈 번호가 모두 다르면 둘 다 알려 준다", () => {
    expect(checkBranch("fix/7-intro", title)).toHaveLength(2);
  });
});

describe("checkCommit", () => {
  it("올바른 커밋 제목은 문제가 없다", () => {
    expect(checkCommit("feat: 첫 화면 추가")).toEqual([]);
  });

  it.each(TYPES)("%s 타입을 받아들인다", (type) => {
    expect(checkCommit(`${type}: 설명 추가`)).toEqual([]);
  });

  it("끝의 줄바꿈과 CRLF는 무시한다", () => {
    expect(checkCommit("feat: 첫 화면 추가\n")).toEqual([]);
    expect(checkCommit("feat: 첫 화면 추가\r\n")).toEqual([]);
  });

  it.each([
    "첫 화면 추가",
    "feat 첫 화면 추가",
    "feat:첫 화면 추가",
    "wip: 첫 화면 추가",
    "Feat: 첫 화면 추가",
    "feat: ",
  ])("'%s' 는 형식 오류다", (message) => {
    const problems = checkCommit(message);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems[0]).toContain("type: 설명");
  });

  it("설명 규칙을 커밋에도 적용한다", () => {
    expect(checkCommit("feat: 첫 화면 추가.")).toEqual([
      "커밋의 설명이 마침표로 끝난다. 명사형으로 끝내고 마침표를 쓰지 않는다",
    ]);
    expect(checkCommit("feat: add intro")).toEqual([
      "커밋의 설명은 한국어로 쓴다",
    ]);
    expect(checkCommit("feat:  첫 화면")).toEqual([
      "커밋의 설명 앞뒤에 공백이 있다",
    ]);
  });

  it("본문이 있으면 알려 준다", () => {
    expect(checkCommit("feat: 첫 화면 추가\n\n자세한 설명")).toEqual([
      "커밋 본문을 쓰지 않는다. 제목 한 줄만 쓴다",
    ]);
  });

  it("빈 메시지는 형식 오류다", () => {
    expect(checkCommit("").length).toBeGreaterThan(0);
  });

  it.each([
    ["Co-Authored-By", "feat: 첫 화면 추가\n\nCo-Authored-By: Someone"],
    ["co-authored-by 소문자", "feat: 첫 화면 추가\n\nco-authored-by: x"],
    ["Generated with", "feat: 첫 화면 추가\n\nGenerated with tool"],
    ["로봇 이모지", "feat: 첫 화면 추가 🤖"],
    ["제목 안의 Generated with", "feat: 첫 화면 Generated with 추가"],
  ])("AI 표기(%s)를 잡아낸다", (_label, message) => {
    expect(checkCommit(message)).toContain("AI 공동 저자 표기를 쓰지 않는다");
  });

  it("AI 표기가 없으면 그 안내를 하지 않는다", () => {
    expect(checkCommit("feat: 첫 화면 추가\n\n본문")).not.toContain(
      "AI 공동 저자 표기를 쓰지 않는다",
    );
  });
});

describe("checkBody", () => {
  it("올바른 본문은 문제가 없다", () => {
    expect(checkBody(body(), 12)).toEqual([]);
  });

  it("제목의 이슈 번호를 모르면(null) 번호 비교를 건너뛴다", () => {
    expect(checkBody(body(), null)).toEqual([]);
  });

  it("두 자리 이상의 이슈 번호도 받아들인다", () => {
    const multi = body({ "## 🔗 관련 링크": ["- 이슈 번호: closes #123"] });
    expect(checkBody(multi, 123)).toEqual([]);
  });

  it("CRLF 줄바꿈도 같게 본다", () => {
    expect(checkBody(body().replaceAll("\n", "\r\n"), 12)).toEqual([]);
  });

  it("이모지 변형 선택자가 없는 제목도 받아들인다", () => {
    const plain = body().replace(`🛠${VS16}`, "🛠");
    expect(checkBody(plain, 12)).toEqual([]);
  });

  it("제목 앞뒤 공백은 무시한다", () => {
    expect(
      checkBody(body().replace("## 📍 개요", "  ## 📍 개요  "), 12),
    ).toEqual([]);
  });

  it.each([null, undefined, ""])(
    "본문이 %s 이면 모든 섹션이 없다고 한다",
    (value) => {
      const problems = checkBody(value, 12);
      for (const heading of SECTION_HEADINGS) {
        expect(problems).toContain(`본문에 \`${heading}\` 섹션이 없다`);
      }
    },
  );

  it("섹션이 빠지면 알려 준다", () => {
    const problems = checkBody(
      body().replace("## 📸 결과물\n스크린샷 없음\n", ""),
      12,
    );
    expect(problems).toContain("본문에 `## 📸 결과물` 섹션이 없다");
    expect(problems).toHaveLength(1);
  });

  it("템플릿 문구 그대로면 알려 준다", () => {
    const problems = checkBody(
      body({
        "## 📍 개요": ["> 작업 내용 한 줄 요약"],
        [`## 🛠${VS16} 작업 내용`]: ["- 구체적인 변경 사항"],
        "## 📸 결과물": ["(스크린샷)"],
      }),
      12,
    );
    expect(problems).toHaveLength(3);
    for (const problem of problems) expect(problem).toContain("템플릿 문구");
  });

  it("빈 섹션이면 알려 준다", () => {
    const problems = checkBody(body({ "## 📸 결과물": ["", "   "] }), 12);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("비어 있거나");
  });

  it("템플릿 문구와 실제 내용이 함께 있으면 통과한다", () => {
    expect(
      checkBody(body({ "## 📸 결과물": ["(스크린샷)", "실제 설명"] }), 12),
    ).toEqual([]);
  });

  it("섹션이 두 번 나오면 알려 준다", () => {
    const problems = checkBody(`${body()}\n## 📍 개요\n또 씀\n`, 12);
    expect(problems).toContain("`## 📍 개요` 섹션이 두 번 있다");
  });

  it("중복된 섹션의 내용은 앞 섹션에 섞지 않는다", () => {
    const problems = checkBody(
      `${body({ "## 📍 개요": ["> 작업 내용 한 줄 요약"] })}\n## 📍 개요\n실제 내용\n`,
      12,
    );
    expect(problems).toContain("`## 📍 개요` 섹션이 두 번 있다");
    expect(problems.some((p) => p.includes("템플릿 문구"))).toBe(true);
  });

  it("섹션 순서가 다르면 알려 준다", () => {
    const reordered = [
      "## 🛠️ 작업 내용\n- 변경\n",
      "## 📍 개요\n> 요약\n",
      "## 📸 결과물\n사진\n",
      "## 🔗 관련 링크\n- 이슈 번호: closes #12\n",
    ].join("\n");
    expect(checkBody(reordered, 12)).toEqual([
      "섹션 순서가 PR 템플릿과 다르다",
    ]);
  });

  it("이슈 줄이 없으면 알려 준다", () => {
    const problems = checkBody(
      body({ "## 🔗 관련 링크": ["- 참고: 없음"] }),
      12,
    );
    expect(problems).toEqual([
      "관련 링크에 `- 이슈 번호: closes #번호` 줄이 정확히 하나 있어야 한다",
    ]);
  });

  it("이슈 줄이 둘이면 알려 준다", () => {
    const problems = checkBody(
      body({
        "## 🔗 관련 링크": [
          "- 이슈 번호: closes #12",
          "- 이슈 번호: closes #13",
        ],
      }),
      12,
    );
    expect(problems).toEqual([
      "관련 링크에 `- 이슈 번호: closes #번호` 줄이 정확히 하나 있어야 한다",
    ]);
  });

  it.each([
    "- 이슈 번호: closes #N",
    "- 이슈 번호: #12",
    "- 이슈 번호: fixes #12",
    "- 이슈 번호: closes #0",
    "- 이슈 번호: closes #12 끝",
    "- 이슈 번호:closes #12",
  ])("이슈 줄 '%s' 는 형식 오류다", (line) => {
    const problems = checkBody(body({ "## 🔗 관련 링크": [line] }), 12);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("closes #번호");
    expect(problems[0]).toContain("형식이 아니다");
  });

  it("본문과 제목의 이슈 번호가 다르면 알려 준다", () => {
    const problems = checkBody(body(), 99);
    expect(problems).toEqual([
      "본문의 closes #12이 제목의 이슈 번호(#99)와 다르다",
    ]);
  });
});
