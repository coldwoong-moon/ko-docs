<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/how-to-prompts/create-a-decision | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 결정 만들기

결정은 정해진 답변 옵션이 있는 질문의 저장된 집합입니다. 결정 모델은 상태(state)라고 하는 입력에 대한 질문에 답합니다. 예를 들어 `ticket-triage` 결정은 어느 부서가 지원 티켓을 처리해야 하는지, 티켓이 긴급한지 묻습니다. 결정은 **Prompts** 페이지의 **Decisions** 탭에 있습니다.

결정 모델을 LLM 심사자와 비교하려면 [심사자로서의 결정 모델](../../evaluation/concepts-evals/decision-models-as-a-judge.md)을 참고하세요.

## 요구 사항

결정 모델을 제공하는 제공자와 그 API 키. 내장 제공자는 OpenAI, Azure OpenAI, Google Gemini, TypeSafe, Fireworks, Ollama입니다. 사용자 지정 제공자도 결정 모델을 제공할 수 있습니다. [AI 제공자 설정하기](configure-ai-providers.md)와 [사용자 지정 AI 제공자](../../settings/custom-ai-providers.md#decision-models)를 참고하세요.

## 결정 만들기

1. **Prompts** 페이지의 **Decisions** 탭에서 **New Decision**을 선택합니다. 플레이그라운드가 샘플 결정과 함께 열립니다.
2. 모델 메뉴(**Select a model**)를 열고 **Decision** 탭을 선택한 다음 모델을 선택합니다.
3. **State**에 모델의 입력을 작성합니다. `{{name}}`으로 변수를 추가합니다(예: `{{ticket}}`).
4. 샘플 질문을 편집하거나 **Yes / No**, **Choice**, **Scale**로 질문을 추가합니다.
5. **Inputs**에 각 변수의 값을 입력한 다음 **Run**을 선택합니다. 출력에 각 답변의 확률이 표시됩니다.
6. **Decision**을 선택하고 `ticket-triage` 같은 이름을 입력한 다음 **Create decision**을 선택합니다.

![플레이그라운드의 ticket-triage 결정. 상태 템플릿과 두 질문이 있고, 그 아래에 지원 티켓에 대한 답변인 각 부서의 확률과 티켓이 긴급한지 여부가 있습니다](../../../../phoenix/img/sets_images_phoenix-docs-images_prompt-engineering_how-to-prompts_decision-playground.webp)

## 질문

각 질문에는 **Name**과 **Instructions**가 있습니다. 이름은 답변의 키이며 결정 안에서 고유해야 합니다.

| 유형 | 설정 | 답변 |
| --- | --- | --- |
| **Yes / No** | 선택적 기준: **true when…**과 **false when…**. | 답변이 참일 확률. |
| **Choice** | 2~255개의 옵션. 각 옵션에는 값과 선택적 설명이 있습니다. | 선택된 옵션과 각 옵션의 확률. |
| **Scale** | 낮은 것부터 높은 것까지 2~10개의 단계. 각 단계에는 레이블과 선택적 루브릭이 있습니다. | 각 단계의 확률과 기대 단계. 기대 단계는 확률로 가중한 평균 단계이며 첫 번째 단계는 0입니다. |

## 상태와 변수

| 상태 | 전송 형식 |
| --- | --- |
| **Text** | 텍스트. 변수는 값으로 대체됩니다. |
| **JSON** | JSON. `"{{ticket}}"`처럼 변수 하나로만 된 문자열은 해당 변수의 JSON 타입을 가진 값이 됩니다. |

지시문, 기준, 설명에도 변수를 넣을 수 있습니다. 이름, 옵션 값, 단계 레이블에는 넣을 수 없습니다. 템플릿 형식은 **Mustache**(`{{ticket}}`), **F-String**(`{ticket}`) 또는 **None**(변수 없음)입니다.

## 버전과 태그

기존 결정을 저장할 때마다 버전이 추가됩니다. 태그는 결정의 한 버전을 가리킵니다. 애플리케이션과 평가자는 태그를 따를 수 있습니다.

- 다른 버전에 있는 태그를 새 버전에 붙이면 태그가 새 버전으로 옮겨집니다.
- 플레이그라운드에서 결정은 최신 버전으로 불러와집니다.
- **Clone**은 태그를 제외하고 모든 버전을 새 결정으로 복사합니다.
- 평가자가 실행하는 결정은 삭제할 수 없습니다.

## 데이터셋으로 테스트하기

각 변수는 예제의 입력에서 같은 이름의 필드를 읽습니다. 예를 들어 `{{ticket}}`은 `input.ticket`을 읽습니다. Phoenix는 실행을 데이터셋에 대한 실험으로 기록하며, 기본 이름은 `playground-experiment decision:<model>`입니다. 경로나 이름을 변경하려면 [데이터셋 설정](using-the-playground.md#dataset-settings)을 참고하세요.

## 결정을 평가자로 사용하기

결정 평가자는 각 실험 실행, 스팬, 트레이스, 세션에 대해 결정의 질문을 합니다. 질문마다 주석을 하나씩 저장합니다.

데이터셋이나 프로젝트의 **Evaluators** 탭에서 추가합니다. 저장된 결정을 사용하거나 새 질문을 작성할 수 있습니다. 평가자를 만들면 Phoenix가 새 질문을 평가자의 이름을 가진 결정으로 저장합니다. 저장된 결정에 대한 변경은 그 결정의 새 버전이 됩니다.

결정의 각 변수를 데이터의 필드에 매핑합니다. **Scoring**은 답변이 레이블과 점수가 되는 방식을 설정합니다.

| 질문 | 레이블 | 점수 |
| --- | --- | --- |
| **Yes / No** | 확률이 **Threshold**(기본값 0.5) 이상이면 `true`, 그렇지 않으면 `false`. | 참일 확률. |
| **Choice** | 선택된 옵션. | 옵션에 설정한 점수. 점수가 없는 옵션은 점수를 제공하지 않습니다. |
| **Scale** | **Also label with the most probable level**이 켜져 있으면 가장 확률이 높은 단계. | 기대 단계. |

주석의 이름은 평가자의 이름입니다. 질문이 둘 이상이면 이름은 `<evaluator name>.<question name>`입니다.

평가자는 자체 태그인 `<evaluator name>-evaluator-<id>`가 가리키는 버전을 실행합니다. 버전을 변경하려면 그 태그를 옮기세요. 태그를 삭제하면 평가자는 최신 버전을 실행합니다.

다른 설정은 [데이터셋 평가자](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md)와 [프로젝트 평가자 추가하기](../../evaluation/project-evaluators/add-a-project-evaluator.md)를 참고하세요.

## API와 CLI

| 인터페이스 | 진입점 |
| --- | --- |
| [REST API](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/decisions/list-decisions) | `/v1/decisions`, `/v1/decision_versions`, `/v1/decision_labels` |
| [CLI](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-cli) | `px decision list`, `get`, `delete` |

애플리케이션에서 결정을 사용하려면 `GET /v1/decisions/{decision}/tags/{tag}`로 태그된 버전을 가져옵니다. 변수를 채운 다음 상태와 질문을 해당 모델의 제공자에 보내세요.

## 다음 단계

- [플레이그라운드 사용하기](using-the-playground.md): 모델과 데이터셋에 대해 결정을 실행합니다.
- [심사자로서의 결정 모델](../../evaluation/concepts-evals/decision-models-as-a-judge.md): 결정 모델을 사용해 출력을 평가합니다.
