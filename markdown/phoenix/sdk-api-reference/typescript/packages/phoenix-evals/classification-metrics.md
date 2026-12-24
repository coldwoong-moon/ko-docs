<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/classification-metrics | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 분류 지표

@arizeai/phoenix-evals의 정밀도, 재현율, F-beta 코드 평가자

`code` 진입점은 분류 지표인 정밀도, 재현율, F-beta(F1 포함)를 위한 결정론적이고 LLM을 사용하지 않는 평가자를 제공합니다. 이 패키지의 다른 곳에 있는 행 단위 LLM 평가자와 달리, 이들은 데이터셋 수준입니다. `expected`와 `output`은 한 행의 레이블이 아니라, 함께 채점하려는 모든 예제에 걸친 전체 레이블 시퀀스입니다.

## 예제

```ts
import { createF1Evaluator } from "@arizeai/phoenix-evals/code";

const f1 = createF1Evaluator();

const result = await f1.evaluate({
  expected: ["cat", "dog", "cat", "bird"],
  output: ["cat", "cat", "cat", "bird"],
});
// { score: 0.6 }
```

## 내장 평가자 팩토리

- `createPrecisionEvaluator(options?)`: `score`는 정밀도입니다
- `createRecallEvaluator(options?)`: `score`는 재현율입니다
- `createF1Evaluator(options?)`: `score`는 F1(`beta: 1`인 F-beta)입니다
- `createFBetaEvaluator(options?)`: `score`는 F-beta입니다. 재현율(`beta > 1`)이나 정밀도(`beta < 1`)에 더 큰 가중치를 주려면 `beta`를 설정하세요
- `createPrecisionRecallFScoreEvaluators(options?)`: `{ precision, recall, fScore }`를 반환합니다. 하나의 공유 옵션 객체로 만든 별개의 평가자 세 개입니다

각 평가자는 하나의 `{ score }`로 해석됩니다. (Python의 `PrecisionRecallFScore`는 한 번의 호출로 세 점수를 모두 반환합니다. TypeScript에서는 각 평가자가 점수 하나를 내므로, 세 점수를 모두 얻으려면 위의 묶음을 사용하세요.) 각 팩토리는 같은 옵션을 받습니다.

```ts
interface PrecisionRecallFScoreOptions {
  beta?: number; // default 1
  average?: "macro" | "micro" | "weighted"; // default "macro"
  positiveLabel?: string | number; // for binary one-vs-rest scoring
  zeroDivision?: number; // default 0, used when a metric is undefined (0/0)
}
```

## 이진 분류

```ts
import {
  createPrecisionEvaluator,
  createRecallEvaluator,
} from "@arizeai/phoenix-evals/code";

const precision = createPrecisionEvaluator({ positiveLabel: "spam" });
const recall = createRecallEvaluator({ positiveLabel: "spam" });

const example = {
  expected: ["spam", "ham", "spam", "ham", "spam"],
  output: ["spam", "spam", "ham", "ham", "spam"],
};

await precision.evaluate(example); // { score: 0.667 }
await recall.evaluate(example); // { score: 0.667 }
```

## 다중 클래스 평균화

```ts
import { createPrecisionRecallFScoreEvaluators } from "@arizeai/phoenix-evals/code";

// "macro" (default): unweighted mean across classes
// "weighted": mean weighted by each class's support
// "micro": pool TP/FP/FN across classes first (equals accuracy for
// single-label multi-class problems)
const { precision, recall, fScore } = createPrecisionRecallFScoreEvaluators({
  average: "weighted",
});
```

## 사용할 때

- 정답 레이블에 대해 분류나 레이블 지정 작업(라우팅, 태깅, 콘텐츠 조정 범주)을 채점할 때
- 실험이나 데이터셋에서 수집한 예측 레이블 시퀀스와 예상 레이블 시퀀스를 비교할 때
- 작업에서 거짓 양성과 거짓 음성의 비용에 맞는 F-beta 가중치를 고를 때(예: 참 양성을 놓치는 것이 잘못된 경보보다 비용이 클 때 `beta: 2`)

기반이 되는 공식, 정밀도와 재현율의 절충, 평균화 전략의 의미, 인용은 [정밀도 / 재현율 / F-점수](../../../../evaluation/pre-built-metrics/precision-recall-fscore.md) 가이드를 참고하세요. 이진 분류, F-beta 절충, 세 가지 평균화 전략을 모두 다루는 실행 가능한 예제는 패키지의 [`examples/classification_metrics_example.ts`](https://github.com/Arize-ai/phoenix/blob/main/js/packages/phoenix-evals/examples/classification_metrics_example.ts)에 있습니다.
