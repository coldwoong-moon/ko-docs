<!-- 원문: https://arize.com/docs/phoenix/learn/production-evals | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 새 실행을 평가하고 테스트 업데이트하기

프로젝트 평가자로 새 에이전트 실행을 평가하고, Phoenix에서 결과를 검토하고, 다음 테스트 집합을 개선합니다.

[CI](ci-checks.md)는 이미 테스트한 요구 사항을 보호하는 데 도움이 되지만, 사용자는 테스트 집합이 다루지 않는 요청을 보낼 수 있습니다. 이런 빈틈을 찾으려면 새 애플리케이션 실행을 검토하고 유용한 예를 테스트로 가져와야 합니다.

Phoenix가 새 실행마다 판단하도록 예산 심사자를 [프로젝트 평가자](https://github.com/Arize-ai/project-rosetta-stone)로 [Wonder Toys](../evaluation/project-evaluators/overview.md) 프로젝트에 추가합니다. 그런 다음 Phoenix에서 판단을 검토하고 어떤 예를 다음 테스트 집합에 넣을지 결정합니다.

[다이어그램: 프로젝트 평가자가 새 실행을 판단하고, 검토한 실패가 데이터셋으로 돌아갑니다](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/project-evaluator-to-dataset.html?theme=light&layout=wide&v=253cfbf6a5affd31)

## 시작하기 전에

다음을 준비하세요.

- [추적이 활성화된](capture-first-run.md) 상태로 실행 중인 Wonder Toys.
- 실험과 같은 루브릭을 사용하는, [LLM 심사자 작성하고 검증하기](llm-judge.md)의 예산 심사자.
- Phoenix가 심사자의 모델을 호출할 수 있도록 Phoenix에 저장된 Anthropic API 키. 앱의 `.env.local`에 있는 키만으로는 충분하지 않습니다. [AI 제공자 설정하기](../prompt-engineering/how-to-prompts/configure-ai-providers.md#option-2-save-secrets-encrypted-in-the-database)를 참고하세요.

## 1단계: 프로젝트에 예산 심사자 추가하기

프로젝트 평가자는 Phoenix에서 새 실행마다 심사자를 실행합니다. 추가한 뒤에 도착하는 실행만 판단합니다.

1. **Tracing → wonder-toys**를 열고 **Evaluators** 탭을 선택하세요. **Add evaluator**를 선택한 다음 **New LLM evaluator**를 선택하세요.
2. **Name**을 `budget_compliance_judge`로 설정하세요. Phoenix는 각 판단을 이 이름의 주석으로 저장합니다.
3. 대상은 **Span**으로, 필터는 `parent_id is None`으로 유지하세요. 그러면 평가자가 각 실행의 최상위 **Wonder Toys** 스팬을 판단합니다.
4. **Evaluator Prompt**에서 **System** 메시지를 삭제하세요. **User** 메시지의 텍스트를 `academy/evaluations/budget_rubric.txt`의 루브릭으로 바꾸세요.
5. 모델을 선택한 다음 **Anthropic**, 이어서 `claude-sonnet-4-6`을 선택하세요. `budget_judge.py`가 사용하는 모델입니다.
6. **Evaluator Annotation**에서 선택지 `true`와 `false`의 이름을 `pass`(점수 `1`)와 `fail`(점수 `0`)로 바꾸세요. **Add choice**를 선택해 점수 없이 `needs_review`를 추가하세요.
7. **Map Prompt Variables**에서 `request`를 `input`으로, `response`를 `output`으로 설정하세요. 최상위 스팬의 요청과 답변입니다.

![request가 input에, response가 output에 매핑되어 있고 그 옆에 Wonder Toys 실행의 실제 쇼핑객 요청과 답변이 표시된 Map Prompt Variables 섹션](../../../phoenix/img/assets_images_phoenix-docs-images_learn_production-evals-mapping-2026-12.webp)

*루브릭의 자리 표시자를 최상위 스팬의 요청과 답변에 매핑하세요. 오른쪽에는 최근 실행의 값이 표시됩니다.*

8. **Test all**을 선택해 최근 실행에 심사자를 시도하세요. Phoenix는 이 테스트 결과를 저장하지 않습니다.
9. **Create**를 선택하세요.

## 2단계: 검토할 새 실행 선택하기

Wonder Toys 에이전트에서 새 대화를 시작하고 다음과 같은 요청을 보내세요.

```text
Find dinosaur toys for a 6-year-old under $20. Recommend at most 2 options.
```

답변이 완료되면 Phoenix에서 트레이스를 찾으세요.

- **Tracing → wonder-toys**를 열고 완료된 요청을 선택하세요.
- 최상위 **Wonder Toys** 스팬을 선택하세요. **Input**이 쇼핑객의 요청이고 **Output**이 최종 답변인지 확인하세요.

답변은 예산을 충족할 수도, 충족하지 못할 수도 있습니다. 이 실습에서는 어느 쪽이든 괜찮습니다. 평가자는 실제로 기록된 응답을 판단합니다.

## 3단계: 판단을 답변과 비교해 확인하기

실행이 완료된 직후 평가자가 최상위 스팬에 판단을 붙입니다. Phoenix는 이를 수동으로 한 `budget_compliance` 검토와 별개로, **kind** 열에 **LLM**으로 표시된 [`budget_compliance_judge` 주석](../tracing/how-to-tracing/feedback-and-annotations/annotating-in-the-ui.md)으로 저장합니다. 트레이스를 새로 고치고 같은 루트 스팬을 선택하세요.

- **Annotations**를 펼치고 **Table**을 선택하세요.
- `budget_compliance_judge`를 찾아 레이블과 설명을 읽으세요. 텍스트가 잘리면 행 줄바꿈 컨트롤을 사용하세요.
- 판단을 아래 **Input**과 **Output**의 쇼핑객 요청 및 에이전트 답변과 비교하세요.

[동영상: 루트 스팬의 Annotations 테이블에 budget_compliance_judge 레이블과 설명이 표시됩니다](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/learn/production-review.mp4)

*루트 스팬에서 Annotations를 열어 LLM 판단과 그 설명을 살펴보세요.*

레이블을 [예산 기준](choose-evals.md)과 비교해 확인하세요.

- **`fail`:** 한도를 위반한 추천을 찾으세요.
- **`pass`:** 설명이 비싼 추천을 간과하지 않았는지 확인하세요.
- **`needs_review`:** 모호하거나 누락된 근거를 살펴보세요. 이 레이블에는 숫자 점수가 없습니다.

판단이 나타나지 않으면 **Evaluators** 탭에서 평가자를 열고 **Traces**를 선택해 오류를 확인하세요. 그 실행을 예산 실패로 취급하기 전에 오류를 조사하세요.

## 4단계: 검토한 뒤 유용한 케이스 저장하기

다음에 무엇을 바꿀지는 검토 결과에 따라 결정됩니다.

- **확인된 에이전트 실패:** 루트 스팬에서 **Add to Dataset**을 사용하세요. [실패를 대표 케이스로 바꾸기](build-test-cases.md)에 따라 요청을 저장하되, 저장하기 전에 **Output**을 기대 동작으로 설정하세요. 소스 트레이스를 보존하세요.
- **유용한 통과 케이스:** 향후 비교에서 유지하고 싶은 범위를 더해 준다면 보관하세요.
- **잘못된 심사자 결정:** 그 답변을 [심사자 검증 실습](llm-judge.md)에 사용하고, 더 많은 점수에 의존하기 전에 루브릭을 검토하세요.

실패한 답변은 문제의 근거입니다. 데이터셋의 기대 출력은 올바른 답변이 무엇을 해야 하는지 설명해야 합니다.

## 5단계: 검토 반복하기

애플리케이션이 더 많은 요청을 받으면 평가자가 새 실행마다 판단합니다. 판단된 실행의 표본을 골라 같은 과정으로 검토하고, 다음을 정하세요.

- 어떤 실행을 선택하고 얼마나 자주 검토할지.
- 평가자가 어떤 루브릭 버전을 사용하는지. 루브릭을 변경하면 새 실행을 그 버전으로 판단하도록 평가자를 편집하세요.
- 실패와 불확실한 판단을 누가 언제 검토할지.

새 실행의 일부만 판단하려면 평가자에서 **Sampling**을 낮추세요. 시간에 따른 결과를 비교할 때는 샘플링 규칙을 일관되게 유지하세요. 이 실습을 위해 고른 몇 개의 요청이 애플리케이션의 전체 실패율을 대표하지는 않습니다.

업데이트한 데이터셋을 사용해 [다음 실험을 실행](run-experiment.md)한 다음 [릴리스 결정](ship-decision.md)을 다시 검토하세요. 이제 새 요청이 다음 변경과 테스트 실행을 위한 근거를 제공합니다.

## 핵심 학습 과정 완료

Wonder Toys를 첫 트레이스부터 변경 테스트와 새 실행 검토까지 따라왔습니다. 그 과정에서 다음을 연습했습니다.

- **동작 이해하기:** 모델 호출, 도구 결과, 대화를 살펴봅니다.
- **실패 찾기:** 트레이스와 피드백을 검토한 다음 대표적인 테스트 케이스를 저장합니다.
- **평가 설계하기:** 코드 검사를 작성하고 검토한 예로 LLM 심사자를 검증합니다.
- **변경 테스트하기:** 프롬프트와 에이전트 버전을 비교하고 Harbor로 완료된 태스크를 검증합니다.
- **출시하고 반복하기:** 릴리스 결정을 설명하고, 중요한 검사를 반복하고, 새 요청으로 테스트를 개선합니다.

자신의 애플리케이션에도 같은 과정을 적용하세요. 이해해야 하는 동작으로 시작해 근거를 모으고, 변경을 테스트하고, 그다음에 일어나는 일을 검토하세요.
