<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/tutorial/run-experiments-with-code-evals | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 코드 평가로 실험 실행하기

코드 기반 평가자와 정답 데이터를 사용해 AI 애플리케이션을 체계적으로 평가하는 실험을 정의하고 실행하는 방법을 배웁니다.

- **[전체 TypeScript 튜토리얼을 보며 따라 하기](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/experiments-quickstart)**

    처음부터 끝까지 다루는 TypeScript 튜토리얼

다음으로 코드 기반 평가자를 사용해 에이전트의 도구 출력을 정답 참조와 비교하여 점수를 매기는 반복 가능한 실험을 실행합니다. 이러한 평가자는 빠르며, 일반적으로 정확한 일치나 예상 레이블과의 비교처럼 정확성에 대한 결정적 확인을 수행합니다.

## 실험의 구성 요소

실험은 네 가지 주요 구성 요소로 이루어집니다.

1. **태스크 함수**

    태스크 함수는 애플리케이션이 데이터셋 예제 하나에 대해 수행하는 작업을 나타냅니다. 데이터셋의 입력(또는 다른 필드)을 이 함수에 전달하면 평가할 출력을 만듭니다.

    태스크는 실제 시스템만큼 단순하거나 복잡할 수 있습니다. LLM 하나를 호출하거나, 여러 단계의 파이프라인을 호출하거나, 컨텍스트를 검색하거나, 도구 호출을 실행할 수 있습니다. 중요한 것은 실험 결과가 실제 성능을 반영하도록 태스크가 애플리케이션의 실제 동작을 그대로 따르는 것입니다.

    태스크를 한 번 정의하고 모든 데이터셋 예제에 실행하면 시스템의 모든 버전이 일관된 조건에서 평가됩니다.

2. **평가자**

    평가자는 Phoenix가 각 태스크 출력의 품질을 측정하는 방법을 결정합니다. 태스크 출력을 받아 선택적으로 데이터셋의 참조 출력이나 예상 출력과 비교합니다.

    **코드 기반 평가자**는 정확한 일치나 정답 레이블과의 비교처럼 정확성을 프로그램으로 명확하게 정의할 수 있을 때 유용한 결정적 Python 함수입니다.

    이와 달리 [**심사자로서의 LLM 평가자**](run-experiments-with-llm-judge.md)는 LLM을 사용해 출력 품질을 평가하며, 주관적인 품질 평가나 정답이 없을 때 유용합니다.

    같은 실험에서 평가자를 하나 또는 여러 개 사용해 품질의 여러 측면을 담을 수 있습니다.

3. **데이터셋 선택**

    다음으로 실험을 데이터셋에 연결합니다. 전체 데이터셋에 실험을 실행하거나 특정 부분집합을 선택할 수 있습니다. 이 구성 단계에서 실험의 정확한 범위와 엄밀함이 정해집니다.

4. **실험 실행**

    태스크, 평가자, 데이터셋, 구성을 정의하면 실험을 실행할 수 있습니다. Phoenix는 선택한 모든 예제에 태스크를 실행하고, 각 출력에 평가자를 적용하고, 결과를 저장합니다.

    각 실험 실행은 구성, 출력, 평가 점수와 함께 추적되므로 시간에 따라 실험을 비교하기 쉽습니다. 이를 통해 프롬프트 변경이 정확도를 높였는지, 모델 교체가 회귀를 일으켰는지, 데이터셋마다 성능이 어떻게 다른지와 같은 질문에 답할 수 있습니다.

## 일반 평가 대신 실험을 사용하는 이유

트레이스나 임시 예제에 개별 평가를 실행할 수도 있지만, 실험은 체계적인 평가를 위한 구조화되고 반복 가능한 프레임워크를 제공합니다. 실험의 장점은 다음과 같습니다.

- **일관성**: 실험은 시스템의 모든 버전이 같은 데이터셋과 태스크를 사용해 동일한 조건에서 평가되도록 합니다. 수동 테스트나 일회성 평가에서 생기는 변동이 사라집니다.

- **비교 가능성**: 실험은 시간에 따라 구성, 출력, 점수를 추적하므로 에이전트의 여러 버전을 비교하기 쉽습니다. "프롬프트 변경이 정확도를 높였나?" 또는 "모델을 바꾼 것이 회귀를 일으켰나?" 같은 질문에 답할 수 있습니다.

- **체계적인 범위**: 실험은 모든 데이터셋 예제에 태스크 함수를 실행하므로 몇 가지 사례만 확인하는 대신 포괄적으로 평가합니다.

## 도구 호출 정확도를 위한 코드 기반 평가자

이 실험은 에이전트의 `classify_ticket` 도구 출력을 데이터셋의 정답 레이블과 비교해 정확도를 평가합니다. 정답이 있는 골든 데이터셋이 있으므로 빠르고 결정적인 평가를 위해 코드 기반 평가자를 사용할 수 있습니다.

### 태스크 함수 정의하기

이 예제에서 태스크 함수는 데이터셋에서 예제를 받아 사용자의 쿼리를 추출하고 `classify_ticket` 도구에 전달합니다. 도구는 내부의 `classify_ticket` 함수를 호출하고, 이 함수는 LLM을 호출해 티켓의 범주를 billing, technical, account, other 중에서 결정합니다. 그런 다음 태스크 함수는 이 분류를 최종 출력으로 반환합니다.

이는 에이전트가 도구 호출을 수행하는 방식을 모사하므로 특정 기능을 분리해 평가할 수 있습니다. 전체 구현은 위에 링크된 참고 튜토리얼을 참고하세요.

이 태스크 함수는 모든 데이터셋 예제에 사용됩니다.

=== "Python"

    ```python
    def classify_ticket_task(input):
        """
        Task used specifically for evaluating tool call accuracy.
        """
        query = input.get("query")
        classification = classify_ticket(query)
        return classification
    ```

### 코드 기반 평가자 정의하기

데이터셋의 `expected_category` 필드에 정답이 있으므로 코드 기반 평가자로 태스크 출력이 예상과 일치하는지 확인할 수 있습니다. 이 평가자는 도구의 출력을 데이터셋의 참조 출력과 비교합니다.

=== "Python"

    ```python
    # Define Code-Based Evaluator for Tool Call Accuracy
    from phoenix.client.experiments import create_evaluator

    @create_evaluator(kind="CODE", name="tool-call-accuracy")
    def tool_call_accuracy(output: str, expected: dict) -> bool:
        """
        Code-based evaluator that checks if the classify_ticket tool output
        matches the expected category from the dataset.
        """
        if expected is None:
            return None
        expected_category = expected.get("expected_category")
        return output.strip().lower() == expected_category.strip().lower()
    ```

### 실험 실행하기

이제 정답이 있는 데이터셋에 실험을 실행할 수 있습니다. 앞에서 만든 골든 데이터셋을 사용하겠습니다.

=== "Python"

    ```python
    from phoenix.client.experiments import run_experiment

    golden_dataset = px_client.datasets.get_dataset(
        dataset="support-ticket-queries"
    )

    experiment = run_experiment(
        dataset=golden_dataset,
        task=classify_ticket_task,
        evaluators=[tool_call_accuracy],
        experiment_name="tool call accuracy experiment",
        experiment_description="Evaluating classify_ticket tool accuracy against ground truth labels using a code-based evaluator"
    )
    ```

Phoenix UI에서 실험을 클릭해 결과를 살펴볼 수 있습니다.

- **태스크 함수 트레이스**를 사용하면 모든 실행을 자세히 살펴보며 정확한 입력, 도구 호출, 출력을 볼 수 있습니다. 예제가 실패했을 때 디버깅하거나 모델이 왜 그렇게 동작했는지 이해하는 데 유용합니다.

- **예제별 점수**는 시스템이 어떤 입력을 맞히거나 틀렸는지 보여 주므로 실패 패턴을 찾고 수정의 우선순위를 정할 수 있습니다.

- **집계된 실험 성능 메트릭**은 이 실행이 전체적으로 어땠는지 한눈에 보여 주므로 실험을 비교하고 변경이 품질을 개선하는지 퇴보시키는지 추적하기 쉽습니다.

[동영상](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/datasets-and-experiments/tutorial/code-evaluator-experiment.mp4)

*코드 기반 평가자로 실험 실행하기*

# 다음 단계

정답을 사용해 실험을 실행하는 방법을 배웠으므로, 더 주관적인 품질 평가를 위해 심사자로서의 LLM 평가자로 에이전트를 평가할 수도 있습니다.

- **[심사자로서의 LLM으로 실험 실행하기](run-experiments-with-llm-judge.md)**

    심사자로서의 LLM 실험
