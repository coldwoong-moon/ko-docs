<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/document-annotations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 문서 주석

@arizeai/phoenix-client로 RAG 평가를 위한 문서 수준 주석 기록하기

문서 주석은 검색기 스팬 안에서 검색된 개별 문서에 관련 있음 또는 관련 없음을 표시합니다. RAG 평가의 기본 구성 요소이며, 문서에 관련성 점수로 주석을 달면 Phoenix가 프로젝트 전체에 걸쳐 **nDCG**, **Precision@K**, **MRR**, **Hit Rate** 같은 검색 지표를 자동으로 계산합니다.

모든 함수는 `@arizeai/phoenix-client/spans`에서 임포트합니다. 공통 주석 모델과 개념은 [주석](annotations.md)을 참고하세요.

## 문서 주석을 사용하는 이유

검색기가 순위가 매겨진 문서 목록을 반환하면 다음을 알아야 합니다.

- **올바른 문서가 검색되었는가?**(관련성)
- **올바른 순서로 순위가 매겨졌는가?**(nDCG, MRR)
- **관련 있는 문서가 하나 이상 반환되었는가?**(적중률)
- **상위 K개 중 몇 개가 관련 있었는가?**(Precision@K)

문서 주석을 사용하면 검색된 각 문서에 관련성 점수를 붙일 수 있습니다. 그러면 Phoenix가 그 점수를 스팬별로, 그리고 프로젝트 전체에 걸쳐 표준 검색 지표로 집계합니다.

## 문서 주석의 작동 방식

각 문서 주석은 검색기 스팬 출력에서의 **위치**로 특정 문서를 가리킵니다. `documentPosition`은 0부터 시작하는 인덱스입니다. 검색기가 문서 5개를 반환하면 위치 `0`부터 `4`까지가 유효한 대상입니다.

문서 주석은 스팬 주석과 같은 필드(`spanId`, `name`, `annotatorKind`, `label`, `score`, `explanation`, `metadata`)를 공유합니다. `documentPosition`은 피드백이 검색된 문서 중 *어느* 문서에 적용되는지 Phoenix에 알려 줍니다.

### 자동 검색 지표

!!! note

    Phoenix는 `annotatorKind: "LLM"`과 숫자 `score`가 있는 문서 주석에서 **nDCG**, **Precision@K**, **MRR**, **Hit Rate**를 자동으로 계산합니다. `annotatorKind: "HUMAN"` 또는 `"CODE"`인 주석은 저장되지만 자동으로 계산되는 검색 지표에는 반영되지 않습니다.

Phoenix가 검색 지표를 계산하게 하려면 관련성 점수를 기록할 때 `annotatorKind: "LLM"`을 사용하세요. 검색 결과에 대해 심사자로서의 LLM 관련성 평가자를 실행할 때의 일반적인 패턴입니다.

## 검색의 모든 문서 채점하기

가장 흔한 패턴은 검색기가 문서 N개를 반환한 뒤 각 문서의 관련성을 채점하는 것입니다. `logDocumentAnnotations`를 사용해 하나의 배치로 보내세요.

```ts
import { logDocumentAnnotations } from "@arizeai/phoenix-client/spans";

// retrievedDocs comes from your evaluator — each has a relevanceScore
const annotations = retrievedDocs.map((doc, position) => ({
  spanId: retrieverSpanId,
  documentPosition: position,
  name: "relevance",
  annotatorKind: "LLM" as const,
  score: doc.relevanceScore,
  label: doc.relevanceScore > 0.7 ? "relevant" : "not-relevant",
}));

await logDocumentAnnotations({ documentAnnotations: annotations });
// Phoenix now auto-computes nDCG, Precision@K, MRR, and Hit Rate
// for this retriever span in the UI.
```

## 이진 관련성 레이블링

가장 단순한 관련성 체계에서는 각 문서가 관련 있거나(1) 관련 없습니다(0). 적중률과 nDCG에 가장 흔히 쓰이는 입력입니다.

```ts
import { logDocumentAnnotations } from "@arizeai/phoenix-client/spans";

const annotations = retrievedDocs.map((doc, position) => ({
  spanId: retrieverSpanId,
  documentPosition: position,
  name: "relevance",
  annotatorKind: "LLM" as const,
  score: isRelevant(doc, userQuery) ? 1 : 0,
  label: isRelevant(doc, userQuery) ? "relevant" : "irrelevant",
}));

await logDocumentAnnotations({ documentAnnotations: annotations });
```

이진 점수를 사용하면 다음과 같습니다.

- **Hit Rate** = 점수가 1인 문서가 하나라도 있으면 1, 아니면 0
- **Precision@K** = 상위 K개 문서 중 점수가 1인 문서의 비율
- **MRR** = 1 / (점수가 1인 첫 번째 문서의 순위)
- **nDCG** = 순위 목록 전체의 정규화된 할인 누적 이득

## 등급별 관련성

더 세밀하게 평가하려면 이진 점수 대신 연속 점수(예: 0~1)를 사용하세요. 이렇게 하면 문서가 관련 있는지 여부만이 아니라 각 문서가 *얼마나* 관련 있는지에 대해 nDCG에 더 많은 신호를 줍니다.

```ts
import { logDocumentAnnotations } from "@arizeai/phoenix-client/spans";

// LLM judge returns a 0-1 relevance score per document
const annotations = retrievedDocs.map((doc, position) => ({
  spanId: retrieverSpanId,
  documentPosition: position,
  name: "relevance",
  annotatorKind: "LLM" as const,
  score: doc.relevanceScore, // e.g. 0.0, 0.3, 0.7, 1.0
  explanation: doc.relevanceReasoning,
  metadata: { model: "gpt-4o-mini" },
}));

await logDocumentAnnotations({ documentAnnotations: annotations });
```

## 단일 문서 주석 추가하기

사람 검토자가 특정 문서를 표시하는 경우처럼 일회성 주석에 사용합니다.

```ts
import { addDocumentAnnotation } from "@arizeai/phoenix-client/spans";

await addDocumentAnnotation({
  documentAnnotation: {
    spanId: "retriever-span-id",
    documentPosition: 0,
    name: "relevance",
    annotatorKind: "LLM",
    score: 0.95,
    label: "relevant",
    explanation: "Document directly answers the user question.",
  },
});
```

## 다차원 문서 채점

서로 다른 주석 이름을 사용해 같은 문서를 여러 축에서 채점하세요. 각 이름은 Phoenix UI에서 별도의 주석 계열을 만듭니다.

```ts
import { logDocumentAnnotations } from "@arizeai/phoenix-client/spans";

const relevanceAnnotations = docs.map((doc, position) => ({
  spanId: retrieverSpanId,
  documentPosition: position,
  name: "relevance",
  annotatorKind: "LLM" as const,
  score: doc.relevanceScore,
}));

const recencyAnnotations = docs.map((doc, position) => ({
  spanId: retrieverSpanId,
  documentPosition: position,
  name: "recency",
  annotatorKind: "CODE" as const,
  score: isRecent(doc.publishDate) ? 1 : 0,
}));

await logDocumentAnnotations({
  documentAnnotations: [...relevanceAnnotations, ...recencyAnnotations],
});
```

## 재순위화 평가

문서 주석은 재순위화기를 평가하는 데 유용합니다. 같은 검색기 스팬에 재순위화 전후로 주석을 달아 원래 순서와 재순위화된 순서의 품질을 비교하세요.

```ts
import { logDocumentAnnotations } from "@arizeai/phoenix-client/spans";

// Score documents in the re-ranker's output order
const annotations = rerankedDocs.map((doc, position) => ({
  spanId: rerankerSpanId,
  documentPosition: position,
  name: "relevance",
  annotatorKind: "LLM" as const,
  score: doc.relevanceScore,
}));

await logDocumentAnnotations({ documentAnnotations: annotations });
// Compare nDCG between the retriever span and re-ranker span
// in the Phoenix UI to measure re-ranking effectiveness.
```

## 매개변수 레퍼런스

### `DocumentAnnotation`

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `spanId` | `string` | 예 | 검색기 스팬의 OpenTelemetry ID |
| `documentPosition` | `number` | 예 | 검색 결과에서 문서의 0부터 시작하는 인덱스 |
| `name` | `string` | 예 | 주석 이름(예: `"relevance"`) |
| `annotatorKind` | `"HUMAN" \| "LLM" \| "CODE"` | 아니요 | 기본값은 `"HUMAN"`. 자동으로 계산되는 검색 지표에는 `"LLM"`을 사용하세요. |
| `label` | `string` | 아니요* | 범주형 레이블(예: `"relevant"`, `"irrelevant"`) |
| `score` | `number` | 아니요* | 숫자 관련성 점수(예: 이진은 0 또는 1, 등급별은 0~1) |
| `explanation` | `string` | 아니요* | 자유 텍스트 설명 |
| `metadata` | `Record<string, unknown>` | 아니요 | 임의의 메타데이터 |

\*`label`, `score`, `explanation` 중 하나 이상이 필요합니다.

문서 주석은 `(name, spanId, documentPosition)`을 기준으로 고유합니다. 스팬 주석과 달리 문서 주석에서는 `identifier` 필드가 지원되지 않습니다.
