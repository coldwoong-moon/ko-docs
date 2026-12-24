<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/input-mapping | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 입력 매핑

입력 매핑은 평가자의 각 입력 값을 설정합니다. 입력은 LLM 평가자나 결정 평가자의 프롬프트 변수, 코드 평가자의 함수 매개변수, 또는 내장 코드 평가자의 필드입니다.

## 평가자 입력

매핑은 Phoenix가 평가자에 제공하는 필드에서 읽습니다. Path 모드의 입력은 이 필드에서 값을 읽습니다. Text 모드의 입력은 고정 값을 받으며 필드를 읽지 않습니다.

[다이어그램: 입력 매핑이 경로나 텍스트로 각 평가자 입력을 채우는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/input-mapping.html?theme=light&layout=wide&v=6e7037109d5698e7)

| 필드 | 데이터셋 평가자 | 프로젝트 평가자 |
| --- | --- | --- |
| `input` | 데이터셋 예제의 입력. | 스팬, 트레이스, 세션의 입력. |
| `output` | 해당 예제에 대한 작업의 출력. | 스팬, 트레이스, 세션의 출력. |
| `reference` | 데이터셋 예제의 출력. | 없음. |
| `metadata` | 데이터셋 예제의 메타데이터. | ID, 시작 시간, 종료 시간 같은 스팬, 트레이스, 세션의 세부 정보. |

각 프로젝트 대상의 필드는 [평가자 입력](../project-evaluators/reference.md#evaluator-input)을 참고하세요.

플레이그라운드 프롬프트가 작업이면 `output`에는 응답의 메시지가 있습니다. 응답의 텍스트는 `output.messages[0].content`에 있습니다.

## 모드

각 입력에는 **Path** 또는 **Text** 모드가 있습니다.

이 예제에서 내장 `contains` 평가자는 지원 에이전트가 정책 문서에 질문에 대한 답이 없다고 말하는 답변을 찾습니다. `text` 입력은 `output.messages[0].content`가 지정된 Path 모드를 사용합니다. `words` 입력은 고정 값 `doesn't cover, couldn't find`가 지정된 Text 모드를 사용합니다.

![support-questions 데이터셋에 있는 내장 contains 평가자 cannot-answer의 양식. Text는 output.messages[0].content가 지정된 Path 모드를, Words는 doesn't cover, couldn't find가 지정된 Text 모드를 사용하며, 첫 번째 예제의 테스트는 true를 반환합니다](https://storage.googleapis.com/arize-phoenix-assets/assets/images/phoenix-docs-images/evaluation/server-evals/input-mapping-path-and-text-2026-12.webp)

| 모드 | 값 |
| --- | --- |
| **Path** | 평가자 입력에 대한 JSONPath 표현식. 이 필드는 테스트 패널의 데이터에서 경로를 제안합니다. |
| **Text** | 단어 목록이나 정규식처럼 모든 평가에서 같은 고정 값. |

이름이 `input`, `output`, `reference`, `metadata`인 입력은 비워 두면 같은 이름의 필드를 읽습니다. 다른 모든 입력에는 경로나 텍스트가 필요합니다. 없으면 평가자 양식의 테스트 패널에 입력이 누락된 것으로 표시됩니다.

`{{input.question}}`처럼 중첩 필드를 읽는 프롬프트 변수는 [프롬프트 변수](llm-evaluators.md#prompt-variables)를 참고하세요.

## 경로

| 경로 | 값 |
| --- | --- |
| `output` | 전체 출력. |
| `input.question` | 입력의 필드. |
| `output.messages[0].content` | 목록의 첫 번째 항목에 있는 필드. |
| `metadata.turns[-1].input` | 목록의 마지막 항목에 있는 필드. |
| `metadata.turns[:-1]` | 마지막을 제외한 목록의 모든 항목(목록). |
| `output.messages[*].content` | 각 항목의 필드(목록). |
| `metadata['user-id']` | 이름에 특수 문자가 있는 필드. |

- 경로는 `$.`로 시작할 수 있습니다(예: `$.input.question`).
- 둘 이상의 값과 일치하는 경로는 목록을 제공합니다.
- 아무것도 일치하지 않는 경로는 오류이며 평가가 실패합니다.

## API

REST API와 클라이언트에서 `input_mapping`에는 두 개의 키가 있습니다. **Path**에는 `path_mapping`, **Text**에는 `literal_mapping`을 사용합니다. 두 키가 같은 입력을 설정하면 `literal_mapping`이 우선합니다.

## 다음 단계

- [프로젝트 평가자](../project-evaluators/overview.md): 프로젝트에 평가자를 연결해 실제 트래픽을 평가합니다.
- [프로젝트 평가자 레퍼런스](../project-evaluators/reference.md): 각 프로젝트 대상의 필드를 다룹니다.
