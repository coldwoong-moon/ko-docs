<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/annotations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 주석

@arizeai/phoenix-client로 스팬, 문서, 트레이스, 세션에 구조화된 피드백 추가하기

주석은 Phoenix의 관측성 아티팩트에 첨부되는 구조화된 피드백 레코드로, 레이블, 점수, 설명을 담습니다. 최종 사용자, LLM 심사자, 프로그래밍 방식 검사 중 어디에서 나온 것이든 품질 신호를 기록하는 주된 메커니즘입니다.

## 주석이 중요한 이유

주석은 LLM 애플리케이션의 피드백 루프를 완성합니다.

- **사람의 피드백**: 최종 사용자의 좋아요/싫어요, 팀원의 QA 검토, 데이터셋 큐레이션을 위한 레이블링 작업.
- **심사자로서의 LLM 평가**: 두 번째 LLM을 사용한 자동 품질 채점(근거성, 유용성, 안전성).
- **코드 기반 지표**: 정규식 검증, 임계값 비교, 검색 정밀도 계산 같은 프로그래밍 방식 검사.

첨부된 주석은 Phoenix UI에 트레이스와 함께 표시되며, 스팬을 필터링하고 데이터셋을 만들고 실험 중 개선을 추적하는 데 사용할 수 있습니다.

## 주석 대상

Phoenix는 네 가지 주석 대상을 지원하며, 각각 애플리케이션의 서로 다른 수준에 초점을 둡니다.

- **[스팬 주석](span-annotations.md)**: LLM 호출, 도구 호출, 검색 단계 같은 추적된 개별 작업에 대한 피드백입니다. 가장 흔한 주석 대상입니다.
- **[문서 주석](document-annotations.md)**: 검색기 스팬 안에서 검색된 특정 문서에 대한 피드백이며 위치로 색인됩니다. RAG 파이프라인의 품질 평가에 필수적입니다.
- **[세션 주석](session-annotations.md)**: 멀티턴 대화나 스레드 전체에 대한 피드백입니다. 해결률이나 고객 만족도 같은 대화 수준의 품질 신호에 사용하세요.
- **[트레이스 주석](traces.md#annotate-a-single-trace)**: 트레이스 ID로 식별되는 단일 트레이스에 첨부되는 피드백입니다. 엔드투엔드 요청을 채점할 때는 `@arizeai/phoenix-client/traces`의 `addTraceAnnotation`이나 `logTraceAnnotations`를 사용하세요. 멀티턴 대화 전체를 채점할 때는 대신 세션 주석을 사용하세요.

## 주석 작성자 종류

모든 주석은 *누가 또는 무엇이* 피드백을 만들었는지 기록합니다.

| 종류 | 기본값 | 사용 사례 |
|---|---|---|
| `"HUMAN"` | 예 | 수동 검토, 최종 사용자의 좋아요/싫어요, 레이블링 작업 |
| `"LLM"` | - | 심사자로서의 LLM 평가, 자동 품질 채점 |
| `"CODE"` | - | 프로그래밍 방식 규칙, 정규식 검사, 임계값 기반 지표 |

## 공통 주석 형태

모든 주석 타입은 다음 기본 인터페이스를 공유합니다.

```ts
interface Annotation {
  name: string;                        // What is being measured (e.g. "groundedness")
  label?: string;                      // Categorical result (e.g. "grounded")
  score?: number;                      // Numeric result (e.g. 0.95)
  explanation?: string;                // Free-text justification
  identifier?: string;                 // For idempotent upserts
  metadata?: Record<string, unknown>;  // Arbitrary context
}
```

`label`, `score`, `explanation` 중 하나 이상을 반드시 제공해야 합니다.

각 대상은 자체 식별자 필드를 추가합니다. 스팬은 `spanId`, 문서는 `spanId` + `documentPosition`, 트레이스는 `traceId`, 세션은 `sessionId`입니다.

## 동기와 비동기

모든 주석 쓰기 함수는 선택적 `sync` 매개변수를 받습니다.

- **`sync: false`**(기본값): 서버가 수신을 확인하고 주석을 비동기적으로 처리합니다. 처리량이 더 높지만 응답에 주석 ID가 포함되지 않습니다.
- **`sync: true`**: 서버가 주석을 동기적으로 처리하고 ID를 반환합니다. 주석을 즉시 다시 읽어야 하는 테스트나 워크플로에 유용합니다.
