<!-- 원문: https://docs.langchain.com/langsmith/evaluate-pairwise | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 쌍별 평가 실행하기

!!! info

    개념: [쌍별 평가](evaluation-concepts.md#pairwise)

LangSmith는 **기존** 실험을 비교 방식으로 평가하는 기능을 지원합니다. 한 번에 출력 하나를 평가하는 대신 여러 실험의 출력을 서로 비교해 점수를 매길 수 있습니다. 이 안내에서는 기존 실험 두 개에 [`evaluate()`](https://reference.langchain.com/python/langsmith/evaluation/_runner/evaluate)를 사용해 [평가자를 정의](#define-a-pairwise-evaluator)하고 [쌍별 평가를 실행](#run-a-pairwise-evaluation)합니다. 마지막으로 LangSmith UI에서 [쌍별 실험을 확인](#view-pairwise-experiments)합니다.

## 사전 준비

* 비교할 실험을 아직 만들지 않았다면 [빠른 시작](evaluation-quickstart.md)이나 [방법 안내](evaluate-llm-application.md)를 참고해 평가를 시작하세요.
* 이 안내를 따라 하려면 Python은 `langsmith>=0.2.0`, JS는 `langsmith>=0.2.9`가 필요합니다.

!!! info

    세 개 이상의 기존 실험에는 [`evaluate_comparative()`](https://reference.langchain.com/python/langsmith/evaluation/_runner/evaluate_comparative)를 사용할 수도 있습니다.

## `evaluate()` 비교 인수

가장 간단하게는 `evaluate` / `aevaluate` 함수가 다음 인수를 받습니다.

| 인수 | 설명 |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | 서로 비교해 평가할 두 **기존 실험**의 리스트. uuid 또는 실험 이름을 사용할 수 있습니다. |
| `evaluators` | 이 평가에 연결할 쌍별 평가자의 리스트. 정의 방법은 아래 절을 참고하세요. |

이와 함께 다음 선택적 인수도 전달할 수 있습니다.

| 인수 | 설명 |
| ---------------------------------------- | --- |
| `randomize_order` / `randomizeOrder`     | 각 평가에서 출력 순서를 무작위로 섞을지 나타내는 선택적 불리언. 프롬프트의 위치 편향을 최소화하는 전략입니다. LLM은 순서에 따라 한 응답으로 치우치는 경우가 많습니다. 이 문제는 주로 프롬프트 엔지니어링으로 해결해야 하지만, 이 인수도 선택할 수 있는 또 하나의 완화책입니다. 기본값은 False입니다. |
| `experiment_prefix` / `experimentPrefix` | 쌍별 실험 이름의 앞에 붙일 접두사. 기본값은 None입니다. |
| `description`                            | 쌍별 실험의 설명. 기본값은 None입니다. |
| `max_concurrency` / `maxConcurrency`     | 동시에 실행할 평가의 최대 개수. 기본값은 5입니다. |
| `client`                                 | 사용할 LangSmith 클라이언트. 기본값은 None입니다. |
| `metadata`                               | 쌍별 실험에 첨부할 메타데이터. 기본값은 None입니다. |
| `load_nested` / `loadNested`             | 실험의 모든 자식 실행을 불러올지 여부. False이면 루트 트레이스만 평가자에 전달됩니다. 기본값은 False입니다. |

## 쌍별 평가자 정의하기

쌍별 평가자는 예상되는 시그니처를 갖춘 함수일 뿐입니다.

### 평가자 인수

사용자 지정 평가자 함수의 인수에는 특정한 이름을 사용해야 합니다. 다음 인수 중 일부만 골라서 받을 수 있습니다.

* `inputs: dict`: 데이터셋의 예제 하나에 해당하는 입력의 딕셔너리.
* `outputs: list[dict]`: 주어진 입력에 대해 각 실험이 생성한 출력 딕셔너리 두 개로 된 리스트.
* `reference_outputs` / `referenceOutputs: dict`: 예제와 연결된 참조 출력의 딕셔너리(있는 경우).
* `runs: list[Run]`: 주어진 예제에 대해 두 실험이 생성한 전체 [Run](run-data-format.md) 객체 두 개로 된 리스트. 중간 단계나 각 실행의 메타데이터에 접근해야 할 때 사용합니다.
* `example: Example`: 예제 입력, 출력(있는 경우), 메타데이터(있는 경우)를 포함한 전체 데이터셋 [Example](example-data-format.md).

대부분의 사용 사례에서는 `inputs`, `outputs`, `reference_outputs` / `referenceOutputs`만 필요합니다. `runs`와 `example`은 애플리케이션의 실제 입력과 출력 외에 트레이스나 예제 메타데이터가 추가로 필요할 때만 유용합니다.

### 평가자 출력

사용자 지정 평가자는 다음 타입 중 하나를 반환해야 합니다.

Python과 JS/TS

* `dict`: 다음 키가 있는 딕셔너리입니다.

    * `key`: 기록할 피드백 키를 나타냅니다.
    * `scores`: 실행 ID에서 해당 실행의 점수로의 매핑입니다.
    * `comment`: 문자열입니다. 모델의 추론 과정을 기록할 때 가장 많이 사용합니다.

현재 Python에서만 지원

* `list[int | float | bool]`: 점수 두 개로 된 리스트. 이 리스트는 `runs` / `outputs` 평가자 인수와 순서가 같다고 간주됩니다. 평가자 함수 이름을 피드백 키로 사용합니다.

실행의 표준 피드백과 구별되는 피드백 키를 선택해야 합니다. 쌍별 피드백 키에는 `pairwise_` 또는 `ranked_` 접두사를 붙이는 것이 좋습니다.

## 쌍별 평가 실행하기

다음 예제는 두 AI 어시스턴트의 응답 중 어느 쪽이 더 나은지 결정하도록 LLM에 요청하는 [프롬프트](https://smith.langchain.com/hub/langchain-ai/pairwise-evaluation-2)를 사용합니다. 구조화된 출력을 사용해 AI의 응답을 0, 1, 2 중 하나로 파싱합니다.

!!! info

    아래 Python 예제에서는 [LangChain Hub](manage-prompts.md#public-prompt-hub)에서 [이 구조화된 프롬프트](https://smith.langchain.com/hub/langchain-ai/pairwise-evaluation-2)를 가져와 LangChain 채팅 모델 래퍼와 함께 사용합니다.

    **LangChain 사용은 전적으로 선택 사항입니다.** 이 점을 보여 주기 위해 TypeScript 예제에서는 OpenAI SDK를 직접 사용합니다.

- Python: `langsmith>=0.2.0` 필요
- TypeScript: `langsmith>=0.2.9` 필요

=== "Python"

    ```python
    from langchain_classic import hub
    from langchain.chat_models import init_chat_model
    from langsmith import evaluate

    # See the prompt: https://smith.langchain.com/hub/langchain-ai/pairwise-evaluation-2
    prompt = hub.pull("langchain-ai/pairwise-evaluation-2")
    model = init_chat_model("gpt-6.1-sol")
    chain = prompt | model

    def ranked_preference(inputs: dict, outputs: list[dict]) -> list:
        # Assumes example inputs have a 'question' key and experiment
        # outputs have an 'answer' key.
        response = chain.invoke({
            "question": inputs["question"],
            "answer_a": outputs[0].get("answer", "N/A"),
            "answer_b": outputs[1].get("answer", "N/A"),
        })
        if response["Preference"] == 1:
            scores = [1, 0]
        elif response["Preference"] == 2:
            scores = [0, 1]
        else:
            scores = [0, 0]
        return scores

    evaluate(
        ("experiment-1", "experiment-2"),  # Replace with the names/IDs of your experiments
        evaluators=[ranked_preference],
        randomize_order=True,
        max_concurrency=4,
    )
    ```

## 쌍별 실험 보기

데이터셋 페이지에서 "Pairwise Experiments" 탭으로 이동합니다.

![Pairwise Experiments 탭](../../langsmith/img/pairwise-from-dataset.png.webp)

살펴볼 쌍별 실험을 클릭하면 비교 보기로 이동합니다.

![쌍별 비교 보기](../../langsmith/img/pairwise-comparison-view.png.webp)

테이블 헤더의 좋아요/싫어요 버튼을 클릭하면 첫 번째 실험이 더 좋았던 실행이나 그 반대인 실행만 필터링할 수 있습니다.

![쌍별 필터링](../../langsmith/img/filter-pairwise.png.webp)
