<!-- 원문: https://arize.com/docs/phoenix/evaluation/how-to-evals | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# SDK 평가자

Phoenix Evals SDK는 Python이나 TypeScript로 평가를 작성하고 실행하기 위한 조합 가능한 구성 요소를 제공합니다. 사용하려면 평가자란 무엇인지, 두 가지 평가자 유형, 입력 매핑의 동작 방식이라는 세 가지 개념을 알아야 합니다.

## 평가자란?

평가자는 입력을 받아 **Score**를 반환하는 모든 것입니다. `Score` 객체는 모든 평가자의 공통 출력입니다.

| 속성 | 필수 여부 | 설명 |
|----------|----------|-------------|
| `name` | ✓ | 사람이 읽기 쉬운 평가자 이름 |
| `kind` | ✓ | 신호의 출처: `llm`, `code`, `human` |
| `direction` | ✓ | 점수가 높을수록 좋은지 나쁜지 |
| `score` | 선택 사항 | 수치 결과 |
| `label` | 선택 사항 | 범주형 결과(예: `"correct"`, `"hallucinated"`) |
| `explanation` | 선택 사항 | 결과의 근거(언어 모델 심사자를 사용할 때만 있음) |
| `metadata` | 선택 사항 | 임의의 추가 컨텍스트 |

모든 평가자는 단일 레코드에 대해 실행하는 `evaluate`와 `async_evaluate` 메서드, 그리고 필요한 필드를 설명하는 `input_schema`를 제공합니다.

## 평가자 유형

**LLM 기반 평가자**는 "정답"이 주관적인 충실도, 유해성, 관련성 같은 정성적 기준을 심사 모델로 평가합니다. 심사자는 프롬프트 템플릿을 읽고 레이블이 붙은 점수를 생성합니다. 심사자는 설명도 반환하는 언어 모델(`LLM`)이거나, 설명 대신 레이블별 확률을 반환하는 결정 모델(`DecisionModel`)일 수 있습니다. [사용자 지정 LLM 평가자](how-to-evals/custom-llm-evaluators.md)와 [LLM 설정하기](how-to-evals/configuring-the-llm.md)를 참고하세요.

**코드 평가자**는 "정답"이 객관적인 경우에 정확한 일치, 정규식, 레벤슈타인 거리 같은 결정적 로직이나 휴리스틱을 사용합니다. LLM 호출 없이 실행되며 빠르고 저렴합니다. [코드 평가자](how-to-evals/code-evaluators.md)를 참고하세요.

## 입력 매핑

데이터가 평가자가 기대하는 필드 이름과 정확히 일치하는 경우는 드뭅니다. 각 평가자에 맞게 데이터의 형태를 바꾸는 대신, **입력 매핑**으로 평가자를 데이터에 맞춥니다.

각 평가자에는 필요한 필드를 나열하는 `input_schema`가 있어 이를 확인할 수 있습니다. 데이터와 함께 `input_mapping`을 전달해 평가자에게 필드를 추출하는 방법을 알려 주세요. 매핑 값은 다음 세 가지 타입 중 하나입니다.

- **키 매핑**: 입력의 최상위 키에 직접 매핑되는 일반 문자열: `"response"`
- **경로 매핑**: [JSONPath](https://www.rfc-editor.org/rfc/rfc9535.html) 구문으로 중첩된 구조와 배열을 탐색하는 점 경로 문자열: `"output.response"`, `"messages[0].content"`
- **콜러블**: 전체 입력을 받아 값을 반환하는 함수. 경로로 표현할 수 없는 변환에 사용합니다: `lambda x: " ".join(x["documents"])`

=== "Python"

    ```python
    eval_input = {
        "input": {"query": "What is photosynthesis?", "documents": ["doc A", "doc B"]},
        "output": {"response": "Photosynthesis converts sunlight to energy."},
    }

    # Map evaluator field names → paths into your data
    input_mapping = {
        "input": "input.query",        # dot notation for nested keys
        "context": lambda x: " ".join(x["input"]["documents"]),  # callable for transforms
        "output": "output.response",
    }

    scores = faithfulness_evaluator.evaluate(eval_input, input_mapping)
    ```

### 바인드 패턴

같은 평가자를 같은 매핑으로 여러 레코드에 재사용하고 싶다면(예: 일괄 평가 실행이나 실험 안에서) 매핑을 한 번만 **바인드**하세요.

=== "Python"

    ```python
    from phoenix.evals import bind_evaluator

    bound = bind_evaluator(faithfulness_evaluator, {
        "input": "input.query",
        "context": lambda x: " ".join(x["input"]["documents"]),
        "output": "output.response",
    })

    # Now call it with just the data — mapping is baked in
    scores = bound(eval_input)
    ```

더 자세한 예제는 [사용자 지정 LLM 평가자](how-to-evals/custom-llm-evaluators.md)를 참고하세요.

## 동기와 비동기

간단한 스크립트나 노트북에는 `evaluate`를 사용하세요. 많은 평가를 동시에 실행할 때는 `async_evaluate`를 사용하세요. 내부의 실행기가 속도 제한, 재시도, 동적 동시성을 자동으로 처리합니다.

전체 데이터프레임에 평가를 실행하려면 `async_evaluate_dataframe`을 사용하세요. 전체 워크플로는 [일괄 평가](how-to-evals/batch-evaluations.md)를 참고하세요.

## 다음 단계

- [LLM 심사자 작성하기](how-to-evals/custom-llm-evaluators.md): 프롬프트 템플릿으로 분류 평가자를 만듭니다.
- [코드 평가자 작성하기](how-to-evals/code-evaluators.md): 결정적 함수로 출력을 확인합니다.
- [미리 만들어진 평가자](pre-built-metrics.md): 충실도, 정확성, 도구 사용 등을 위한 평가자입니다.
