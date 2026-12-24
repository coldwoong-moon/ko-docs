<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/llm-evaluators | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# LLM 평가자

LLM 평가자는 모델에 프롬프트를 보냅니다. 모델은 정의한 레이블 중 하나를 선택하며 선택한 이유를 설명할 수 있습니다. LLM 평가자를 [프로젝트](../project-evaluators/add-a-project-evaluator.md)나 [데이터셋](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md)에 연결하세요.

## 요구 사항

- Phoenix에 저장되었거나 서버에 설정된 API 키가 있는 모델 제공자. [AI 제공자 설정하기](../../prompt-engineering/how-to-prompts/configure-ai-providers.md)와 [비밀](../../settings/secrets.md)을 참고하세요.
- 도구 호출을 지원하는 모델. 모델은 레이블을 도구 호출로 반환합니다.

## LLM 평가자 만들기

프로젝트나 데이터셋의 **Evaluators** 탭에서 **Add evaluator**를 선택합니다. 각 메뉴의 옵션은 [프로젝트 평가자 추가하기](../project-evaluators/add-a-project-evaluator.md#choose-an-evaluator)와 [데이터셋 평가자 추가하기](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md#add-a-dataset-evaluator)를 참고하세요.

이 예제에서 `correctness` 평가자는 지원 에이전트의 답변을 채점합니다. 각 답변을 데이터셋 예제의 예상 답변과 비교합니다.

![support-questions 데이터셋에 있는 correctness 평가자의 LLM 평가자 양식. 모델은 llm-gateway gpt-4o-mini이고 프롬프트는 input.question, reference.expected_answer, output을 사용하며, 옆에는 각 예제에 correct 또는 incorrect 레이블을 지정한 테스트 결과가 있습니다](../../../../phoenix/img/assets_images_phoenix-docs-images_evaluation_server-evals_llm-evaluator-form-2026-12.webp)

| 필드 | 설명 |
| --- | --- |
| **Name** | 소문자, 숫자, `-`, `_`. 문자나 숫자로 시작하고 끝납니다. Phoenix는 이 이름으로 결과를 저장합니다. |
| **Evaluator Prompt** | Phoenix가 모델에 보내는 메시지. `{{variable}}`에는 **Mustache**를, `{variable}`에는 **F-String**을 선택합니다. 저장된 프롬프트에서 시작하려면 **Select a prompt**를 사용합니다. |
| 모델 | **Select a prompt** 오른쪽에 있는 제공자와 모델. |
| **Choice**와 **Score** | 모델이 선택할 수 있는 레이블과 각 레이블의 선택적 점수. |
| **Optimization direction** | 점수가 높을수록 더 좋은지 여부. 기본값은 **Maximize (higher is better)**입니다. |
| **Include explanation** | 기본적으로 켜져 있습니다. 모델이 레이블에 대한 설명도 제공합니다. |
| **Map Prompt Variables** | 각 프롬프트 변수의 값. [입력 매핑](input-mapping.md)을 참고하세요. |

## 프롬프트 변수

- `{{input}}`, `{{output}}`, `{{metadata}}`는 같은 이름의 필드를 읽습니다. 데이터셋 평가자에는 데이터셋 예제의 출력인 `{{reference}}`도 있습니다.
- 변수는 중첩 필드를 읽을 수 있습니다. 예를 들어 Mustache에서는 `{{input.question}}`, F-String에서는 `{input.question}`입니다. 이 변수에는 매핑이 필요하지 않습니다.
- 다른 모든 변수는 필드에 매핑합니다. 예를 들어 `reply`를 `output.messages[0].content`에 매핑합니다.
- `{{output}}`처럼 전체 객체나 목록을 가리키는 변수는 프롬프트에 JSON으로 표시됩니다.

각 프로젝트 대상의 필드는 [평가자 입력](../project-evaluators/reference.md#evaluator-input)을 참고하세요.

## 프롬프트 버전

LLM 평가자의 프롬프트는 **Prompts** 페이지에 저장된 프롬프트입니다. Phoenix는 새 평가자 프롬프트의 이름을 `correctness-evaluator-cd96f90c`처럼 평가자의 이름을 따서 지정합니다.

평가자는 태그가 가리키는 프롬프트 버전을 실행합니다. 태그의 이름도 평가자의 이름을 따릅니다. 평가자 표의 **prompt / decision** 열에 프롬프트와 태그가 표시됩니다.

- 평가자 양식에서 프롬프트의 변경 사항을 저장하면 Phoenix가 새 버전을 저장하고 태그를 그 버전으로 옮깁니다.
- 플레이그라운드에서 새 버전을 저장하면 평가자는 기존 버전을 유지합니다. 태그를 옮기려면 저장할 때 **Tags (optional)** 아래에서 선택하세요.
- 태그를 삭제하면 평가자는 프롬프트의 최신 버전을 실행합니다.

[다이어그램: 데이터셋에서 프롬프트 버전을 테스트한 다음 태그 옮기기](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/tune-and-promote.html?theme=light&layout=wide&v=056f2fa28a54c031)

평가자에 대한 편집은 해당 평가자를 사용하는 모든 프로젝트와 데이터셋에 적용됩니다. 프로젝트 평가자의 경우 [대기열](../project-evaluators/monitor.md#queue)에서 기다리는 평가에도 편집이 적용됩니다.

## 결과

각 결과는 평가자의 이름을 가진 주석입니다. 레이블, 레이블의 점수, 설명이 있습니다. 주석자 종류는 `LLM`입니다.

- 프로젝트 평가자는 스팬, 트레이스, 세션에 주석을 저장합니다. [결과](../project-evaluators/monitor.md#results)를 참고하세요.
- 데이터셋 평가자는 실험 실행에 주석을 저장합니다.

## 평가자 트레이스

Phoenix는 매핑된 입력, 모델에 보낸 프롬프트, 응답, 지연 시간, 토큰 수 등 각 평가를 추적합니다. 트레이스를 보려면 평가자를 열고 프로젝트 평가자는 **Traces**, 데이터셋 평가자는 **Spans**를 선택하세요. 프로젝트 평가자는 추적을 끌 수 있습니다. [추적](../project-evaluators/add-a-project-evaluator.md#tracing)을 참고하세요.

## 다음 단계

- [코드 평가자](code-evaluators.md): Python이나 TypeScript 함수로 출력을 확인합니다.
- [입력 매핑](input-mapping.md): 각 프롬프트 변수의 값을 설정합니다.
