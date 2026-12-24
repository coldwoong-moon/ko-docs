<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/create-evaluator | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 평가자 만들기

@arizeai/phoenix-evals로 사용자 지정 평가자 만들기

평가 로직이 일반 TypeScript이고, 일관된 메타데이터와 텔레메트리를 갖춘 재사용 가능한 평가자 객체를 원할 때 `createEvaluator`를 사용하세요.

## 예제

```ts
import { createEvaluator } from "@arizeai/phoenix-evals";

const exactMatch = createEvaluator(
  ({ output, expected }) => ({
    score: output === expected ? 1 : 0,
    label: output === expected ? "match" : "mismatch",
  }),
  {
    name: "exact-match",
    kind: "CODE",
  }
);

const result = await exactMatch.evaluate({
  output: "Paris",
  expected: "Paris",
});
```

## 얻는 것

- 평가자 이름
- `CODE`나 `LLM` 같은 평가자 종류
- 최적화 방향 메타데이터
- 실행을 감싸는 선택적 OpenTelemetry 스팬

## 코드 평가자를 사용할 때

채점 로직이 결정론적이고, 저렴하고, 완전히 통제할 수 있어야 한다면 코드 평가자가 적합합니다.

- 정규식 또는 정확히 일치 확인
- JSON 구조 유효성 검사
- 지연 시간과 비용 임계값
- 기존 모델 출력에 대한 후처리 확인

```ts
import { createEvaluator } from "@arizeai/phoenix-evals";

const lengthCheck = createEvaluator(
  ({ output }) => {
    const score = typeof output === "string" && output.length < 280 ? 1 : 0;
    return {
      score,
      label: score ? "fits-limit" : "too-long",
    };
  },
  {
    name: "response-length",
    kind: "CODE",
  }
);
```

## 관련 도우미

- `asEvaluatorFn`
- `toEvaluationResult`
