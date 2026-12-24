<!-- 원문: https://arize.com/docs/phoenix/evaluation/project-evaluators/add-a-project-evaluator | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트 평가자 추가하기

프로젝트의 **Evaluators** 탭에서 평가자를 추가합니다. 새 평가자는 만들 때 켜진 상태입니다.

## 요구 사항

- LLM 평가자와 결정 평가자에는 Phoenix에 저장되었거나 서버에 설정된 API 키가 있는 모델 제공자가 필요합니다. [AI 제공자 설정하기](../../prompt-engineering/how-to-prompts/configure-ai-providers.md)와 [비밀](../../settings/secrets.md)을 참고하세요.
- 코드 평가자에는 [샌드박스](../../settings/sandboxes.md)가 필요합니다.

## 평가자 선택하기

**Add evaluator**를 선택한 다음 옵션 중 하나를 선택합니다.

| 옵션 | 설명 |
| --- | --- |
| **Browse eval gallery** | 일반적인 확인을 위한 LLM 평가자 템플릿입니다. 템플릿이 대상과 필터를 설정합니다. |
| **New LLM evaluator** | 모델이 답하는 프롬프트입니다. 레이블과, 선택적으로 각 레이블의 점수를 설정합니다. 모델이 설명을 제공할 수도 있습니다. |
| **New code evaluator** | 샌드박스에서 실행되는 Python 또는 TypeScript 코드입니다. 코드는 `input`, `output`, `metadata`를 받습니다. 숫자를 반환하면 결과는 점수이고, 문자열을 반환하면 결과는 레이블입니다. 정확한 일치나 정규식 같은 준비된 확인을 사용하려면 양식에서 **Templates**를 선택하세요. [코드 평가자](../server-evals/code-evaluators.md)를 참고하세요. |
| **New decision evaluator** | [결정 모델](../concepts-evals/decision-models-as-a-judge.md)이 답하는 질문으로, 예/아니요, 선택, 척도 중 하나입니다. 결과에는 설명이 없습니다. 예/아니요 질문에서 점수는 '예'의 확률입니다. |
| **Copy existing LLM evaluator**, **code evaluator**, **decision evaluator** | 이미 있는 평가자의 복사본입니다. 복사본은 프롬프트나 코드를 유지합니다. 대상, 필터, 샘플링은 기본값에서 시작합니다. LLM 평가자는 모델도 기본값에서 시작합니다. |
| **Add existing code evaluator** | 다른 프로젝트가 사용하는 코드 평가자입니다. 코드는 공유되므로 코드를 편집하면 그 코드를 사용하는 모든 프로젝트에 적용됩니다. 대상, 필터, 샘플링은 프로젝트마다 설정합니다. |

## 평가자 이름 정하기

이름은 결과를 담는 주석의 이름이기도 합니다. 소문자, 숫자, `-`, `_`를 사용하세요. 이름은 문자나 숫자로 시작하고 끝나야 합니다.

## 범위 설정하기

범위는 대상, 샘플링, 평가 지연, 필터로 이루어집니다.

![새 LLM 평가자 task-completed-sampled의 양식. Trace 대상, 25% 샘플링, 120초 평가 지연, 트레이스 필터 num_spans >= 3이 설정되어 있고 옆에는 최근 트레이스 10개의 테스트 결과가 있습니다](../../../../phoenix/img/images_phoenix-docs-images_evaluation_project-evaluators_evaluator-form-scope-2026-12.webp)

| 필드 | 설명 |
| --- | --- |
| **Target** | **Span**, **Trace**, **Session** 중 하나. 평가자를 만든 뒤에는 대상을 바꿀 수 없습니다. |
| **Sampling** | 필터링된 데이터 중 평가할 비율(%). 기본값은 100%입니다. |
| **Evaluation delay (sec)** | 트레이스와 세션에만 해당합니다. 평가를 시작하기 전에 새 스팬이 없어야 하는 시간입니다. 기본값은 300초이고 최솟값은 10초입니다. |
| **Span filter**, **Trace filter**, **Session filter** | 대상에 대한 [필터 표현식](../../tracing/how-to-tracing/filter-expressions.md). 모든 데이터를 평가하려면 비워 두세요. |

새 스팬 평가자는 `parent_id is None` 필터로 시작합니다. 이 필터는 루트 스팬만 선택합니다. 다른 스팬을 평가하려면 필터를 바꾸세요. 예를 들어 `span_kind == 'LLM'`은 모든 LLM 스팬을 선택합니다.

평가 지연은 트레이스나 대화에서 예상되는 가장 긴 멈춤보다 길게 설정하세요. [평가 지연](overview.md#evaluation-delay)을 참고하세요.

## 입력 매핑하기

평가자의 각 입력을 스팬, 트레이스, 세션의 필드에 매핑합니다. 이 구역은 LLM 평가자에서는 **Map Prompt Variables**, 코드 평가자나 결정 평가자에서는 **Input Mapping**입니다. `input`, `output`, `metadata`를 매핑하지 않으면 평가자는 같은 이름의 필드를 읽습니다.

![user-friction 세션 평가자의 Map Prompt Variables 구역. conversation은 metadata.turns[:-1]에, user_message는 metadata.turns[-1].input에 매핑되어 있고, 테스트가 friction으로 레이블을 붙인 세션에서 확인된 값이 표시됩니다](https://storage.googleapis.com/arize-phoenix-assets/assets/images/phoenix-docs-images/evaluation/project-evaluators/evaluator-form-input-mapping-2026-12.webp)

각 대상의 필드는 [평가자 입력](reference.md#evaluator-input)을, 경로 구문은 [입력 매핑](../server-evals/input-mapping.md)을 참고하세요.

## 평가자 테스트하기

양식에는 필터와 일치하는 최근 스팬, 트레이스, 세션 10개가 나열되므로 평가자를 만들기 전에 테스트할 수 있습니다. 테스트는 평가자를 실행하므로 LLM 평가자나 결정 평가자는 모델을 호출합니다. 테스트 결과는 프로젝트에 저장되지 않습니다. 데이터셋에서 평가자를 테스트하려면 [평가자 비교하기](../../prompt-engineering/how-to-prompts/using-the-playground.md#comparing-evaluators)를 참고하세요.

## 추적

기본적으로 각 평가는 입력, 출력, 지연 시간, 토큰 비용의 트레이스를 저장합니다. 주석만 저장하려면 **Advanced** 아래의 **Tracing**을 끄세요. 트레이스가 없으면 Phoenix는 평가자의 비용을 표시하지 않습니다.

## 다음 단계

- [프로젝트 평가자 모니터링하기](monitor.md): 각 평가자의 대기열, 상태, 결과를 다룹니다.
- [프로젝트 평가자 레퍼런스](reference.md): 설정, 해당 API 필드, 기본값을 다룹니다.
