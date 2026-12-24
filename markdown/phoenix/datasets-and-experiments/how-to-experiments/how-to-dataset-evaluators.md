<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 평가자

실험은 데이터셋의 각 예제에 플레이그라운드 프롬프트 같은 작업을 실행합니다. 데이터셋 평가자는 플레이그라운드에서 실행하는 실험에서 각 예제에 대한 작업의 출력을 평가합니다. Phoenix는 각 결과를 실험 실행의 주석으로 저장합니다.

예를 들어 `docs-assistant-qa` 데이터셋의 각 예제에는 제품에 대한 질문, 참조 답변, 검색된 문서 발췌문이 있습니다. 이 데이터셋의 `correctness`와 `faithfulness` 평가자는 `docs-assistant` 프롬프트의 각 답변을 평가합니다.

SDK로 실행하는 실험은 데이터셋 평가자를 실행하지 않습니다. 대신 `run_experiment`에 평가자를 전달하세요. [평가자 사용하기](using-evaluators.md)를 참고하세요.

## 데이터셋 평가자 추가하기

데이터셋의 **Evaluators** 탭이나 플레이그라운드 실험 도구 모음의 **Evaluators**에서 평가자를 추가합니다. **Add evaluator**에는 다음 옵션이 있습니다.

![concise와 correctness 평가자가 있는 support-questions 데이터셋의 Evaluators 탭과, LLM, 결정, 코드 평가자를 만들거나 LLM 평가자 템플릿이나 내장 코드 평가자를 사용하는 옵션이 있는 Add evaluator 메뉴](../../../../phoenix/img/images_datasets-and-experiments_how-to-experiments_dataset-add-evaluator-menu-2026-12.webp)

| 옵션 | 평가자 |
| --- | --- |
| **Create new LLM evaluator** | 모델이 답하는 프롬프트. [LLM 평가자](../../evaluation/server-evals/llm-evaluators.md)를 참고하세요. |
| **Use LLM evaluator template** | 템플릿으로 만든 LLM 평가자: `completeness`, `correctness`, `hallucination`, `pii_detection`, `tool_invocation` 또는 `tool_selection`. |
| **Create new decision evaluator** | 결정 모델이 답하는 질문. [결정 만들기](../../prompt-engineering/how-to-prompts/create-a-decision.md)를 참고하세요. |
| **Create new code evaluator** | Python 또는 TypeScript 함수. [코드 평가자](../../evaluation/server-evals/code-evaluators.md)를 참고하세요. |
| **Use built-in code evaluator** | 바로 사용할 수 있는 확인. [내장 코드 평가자](#built-in-code-evaluators)를 참고하세요. |

**Name**은 결과를 담는 주석의 이름이기도 합니다. 입력을 예제의 `input`, `reference`, `metadata`와 작업의 출력인 `output`에 매핑하세요. [입력 매핑](../../evaluation/server-evals/input-mapping.md)을 참고하세요.

평가자를 만들기 전에 양식에서 예제로 평가자를 테스트할 수 있습니다. 테스트는 모든 예제가 공유하는 샘플 작업 출력을 사용합니다. 자체 작업의 출력 형식으로 테스트하려면 **Example data** 아래의 `output`을 편집하세요. 편집 내용과 테스트 결과는 저장되지 않습니다.

## 평가자 실행하기

플레이그라운드에서 데이터셋에 대해 프롬프트를 실행하면 선택된 각 평가자가 각 실행을 평가합니다. 평균 점수가 출력 위에 표시됩니다.

![두 평가자가 선택된 상태에서 support-questions 데이터셋에 대해 실행한 플레이그라운드. 작업 A와 B의 출력 위에 concise와 correctness의 평균 점수가 있습니다](../../../../phoenix/img/images_datasets-and-experiments_how-to-experiments_dataset-evaluator-averages-2026-12.webp)

데이터셋의 모든 평가자는 처음에 선택되어 있습니다. 실행에서 평가자를 건너뛰려면 실험 도구 모음의 **Evaluators** 아래에서 선택을 해제하세요. 결과를 검토하려면 [UI에서 실험 실행하기](running-experiments-in-the-ui.md)를 참고하세요.

## 내장 코드 평가자

내장 코드 평가자는 데이터셋에서만 사용할 수 있습니다.

| 평가자 | 결과 | 설정 |
| --- | --- | --- |
| `contains` | **Text**에 쉼표로 구분된 **Words**가 있는지 여부. | **Case sensitive**, **Require all** |
| `exact_match` | **Actual**이 **Expected**와 같은지 여부. | **Case sensitive** |
| `regex` | **Text**가 **Pattern**과 일치하는지 여부. | **Full match** |
| `levenshtein_distance` | **Expected**와 **Actual** 사이의 편집 거리. | **Case sensitive** |
| `json_distance` | JSON 값 **Expected**와 **Actual** 사이의 차이 수. | **Parse strings as JSON** |

## 데이터셋 평가자 관리하기

**Evaluators** 탭의 행에서 평가자를 편집하거나 삭제하고, 여러 평가자를 한 번에 삭제할 수도 있습니다. 행의 **Playground**는 LLM 평가자나 코드 평가자를 플레이그라운드에서 엽니다. [평가자 비교하기](../../prompt-engineering/how-to-prompts/using-the-playground.md#comparing-evaluators)를 참고하세요. 평가자의 **Spans** 탭에는 각 평가의 트레이스가 있습니다.

평가자를 삭제하면 Phoenix는 그 트레이스도 삭제합니다. 기본적으로 **Delete associated prompt** 또는 **Delete associated decision**이 선택되어 있습니다. 다른 프로젝트나 데이터셋이 평가자를 사용하지 않을 때 평가자의 프롬프트나 결정을 삭제합니다.

## Evaluators 페이지

사이드바의 **Evaluators** 페이지에는 모든 프로젝트와 데이터셋의 평가자가 표시됩니다.

| 탭 | 내용 |
| --- | --- |
| **Project evaluators** | 모든 프로젝트의 프로젝트 평가자와 대기열. [모든 프로젝트](../../evaluation/project-evaluators/monitor.md#all-projects)를 참고하세요. |
| **Dataset evaluators** | 모든 데이터셋의 데이터셋 평가자와 각각의 데이터셋. |
| **All evaluators** | 두 종류 모두와 각 평가자의 연결 대상 및 상태. |

## 다음 단계

- [실험](../overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [UI에서 실험 실행하기](running-experiments-in-the-ui.md): 데이터셋에 대해 프롬프트를 실행하고 결과를 검토합니다.
