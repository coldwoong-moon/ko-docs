<!-- 원문: https://deepeval.com/docs/metrics-custom | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 직접 만드는 지표

`Custom`

`deepeval`에서는 누구나 `deepeval`의 생태계에 자동으로 통합되는 자체 사용자 지정 LLM 평가 지표를 쉽게 만들 수 있습니다. 여기에는 다음이 포함됩니다.

- **CI/CD 파이프라인**에서 사용자 지정 지표를 실행합니다.
- **지표 캐싱과 멀티프로세싱** 같은 `deepeval`의 기능을 활용합니다.
- 로그인했다면 나머지 실행과 함께 사용자 지정 지표 결과를 **Confident AI**로 보냅니다.

자체 LLM 평가 지표를 만들고 싶을 만한 이유는 다음과 같습니다.

- 사용하는 평가 기준을 **더 세밀하게 제어하고 싶은 경우**(그리고 [`GEval`](metrics-llm-evals.md)이나 [`DAG`](metrics-dag.md)로는 부족하다고 생각하는 경우).
- 평가에 **LLM을 사용하고 싶지 않은 경우**(`deepeval`의 모든 지표는 LLM으로 구동되므로).
- **여러 `deepeval` 지표를 조합하고 싶은 경우**(예: 답변 관련성과 충실성을 모두 확인하는 지표는 매우 합리적입니다).

!!! info "Info"
    LLM 평가 지표를 구현하는 방법은 여러 가지입니다. [사용자 지정 지표 만들기 안내서](../guides/guides-building-custom-metrics.md)와 [LLM-as-a-judge 기법](https://deepeval.com/blog/llm-as-a-judge) 글에서 주요 채점 방식을 다룹니다.

## 사용자 지정 지표를 만들 때 따라야 할 규칙

### 1. `BaseMetric` 클래스 상속하기

먼저 `deepeval`의 `BaseMetric` 클래스를 상속하는 클래스를 만듭니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.metrics import BaseMetric

    class CustomMetric(BaseMetric):
        ...
    ```

    `BaseMetric` 클래스는 평가 중에 `deepeval`이 사용자 지정 지표를 단일 턴 지표로 인식하게 해 주므로 중요합니다.

=== "Multi-Turn"

    ```python
    from deepeval.metrics import BaseConversationalMetric

    class CustomConversationalMetric(BaseConversationalMetric):
        ...
    ```

    `BaseConversationalMetric` 클래스는 평가 중에 `deepeval`이 사용자 지정 지표를 멀티턴 지표로 인식하게 해 주므로 중요합니다.

<!-- -->

### 2. `__init__()` 메서드 구현하기

`BaseMetric` / `BaseConversationalMetric` 클래스는 사용자 지정 지표에 몇 가지 프로퍼티를 제공합니다. 이 프로퍼티는 구성할 수 있으며 평가 후 로컬이나 Confident AI에 표시됩니다.

한 예로 `threshold` 프로퍼티는 평가 중인 `LLMTestCase`가 통과했는지 결정합니다. **사용자 지정 지표가 동작하는 데는 `threshold` 프로퍼티만 있으면 되지만**, 더 많은 사용자 지정을 원하는 사람을 위한 추가 프로퍼티는 다음과 같습니다.

- `evaluation_model`: 사용한 평가 모델의 이름을 지정하는 `str`입니다.
- `include_reason`: 지표 점수와 함께 이유를 포함할지 지정하는 `bool`입니다. 평가에 LLM을 사용할 계획이 없다면 필요하지 않습니다.
- `strict_mode`: 만점일 때만 지표를 통과시킬지 지정하는 `bool`입니다.
- `async_mode`: 지표를 비동기로 실행할지 지정하는 `bool`입니다.

!!! tip "Tip"
    지금은 고급 프로퍼티에 너무 신경 쓰지 마세요. 이 안내서의 뒤쪽 섹션에서 어떻게 유용한지 살펴보겠습니다.

`__init__()` 메서드는 이런 프로퍼티를 설정하기에 좋은 곳입니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.metrics import BaseMetric

    class CustomMetric(BaseMetric):
        def __init__(
            self,
            threshold: float = 0.5,
            # Optional
            evaluation_model: str,
            include_reason: bool = True,
            strict_mode: bool = True,
            async_mode: bool = True
        ):
            self.threshold = threshold
            # Optional
            self.evaluation_model = evaluation_model
            self.include_reason = include_reason
            self.strict_mode = strict_mode
            self.async_mode = async_mode
    ```

=== "Multi-Turn"

    ```python
    from deepeval.metrics import BaseConversationalMetric

    class CustomConversationalMetric(BaseConversationalMetric):
        def __init__(
            self,
            threshold: float = 0.5,
            # Optional
            evaluation_model: str,
            include_reason: bool = True,
            strict_mode: bool = True,
            async_mode: bool = True
        ):
            self.threshold = threshold
            # Optional
            self.evaluation_model = evaluation_model
            self.include_reason = include_reason
            self.strict_mode = strict_mode
            self.async_mode = async_mode
    ```

<!-- -->

### 3. `measure()`와 `a_measure()` 메서드 구현하기

`measure()`와 `a_measure()` 메서드는 모든 평가가 일어나는 곳입니다. `deepeval`에서 평가는 채점 알고리즘에 따라 `LLMTestCase`에 지표를 적용해 점수와, (LLM을 사용한다면) 선택적으로 점수의 이유를 생성하는 과정입니다.

`a_measure()` 메서드는 단순히 `measure()` 메서드의 비동기 구현이므로 둘은 같은 채점 알고리즘을 사용해야 합니다.

!!! info "Info"
    `a_measure()` 메서드를 사용하면 `deepeval`이 사용자 지정 지표를 비동기로 실행할 수 있습니다. `assert_test` 함수를 예로 들어 보겠습니다.

    ```python
    from deepeval import assert_test

    def test_multiple_metrics():
        ...
        assert_test(test_case, [metric1, metric2], run_async=True)
    ```

    `run_async=True`(기본 동작)로 `assert_test()`를 실행하면 `deepeval`은 `a_measure()` 메서드를 호출하며, 덕분에 모든 지표가 차단하지 않는 방식으로 동시에 실행될 수 있습니다.

`measure()`와 `a_measure()`는 모두 **반드시** 다음을 해야 합니다.

- `LLMTestCase`를 인수로 받기
- `self.score` 설정하기
- `self.success` 설정하기

(평가에 LLM을 사용한다면) measure 메서드에서 선택적으로 `self.reason`을 설정하거나, 모든 것을 `try` 블록으로 감싸 예외를 잡고 `self.error`에 설정할 수도 있습니다. 가상의 예제는 다음과 같습니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.test_case import LLMTestCase
    from deepeval.metrics import BaseMetric

    class CustomMetric(BaseMetric):
        ...

        def measure(self, test_case: LLMTestCase) -> float:
            # Although not required, we recommend catching errors
            # in a try block
            try:
                self.score = generate_hypothetical_score(test_case)
                if self.include_reason:
                    self.reason = generate_hypothetical_reason(test_case)
                self.success = self.score >= self.threshold
                return self.score
            except Exception as e:
                # set metric error and re-raise it
                self.error = str(e)
                raise

        async def a_measure(self, test_case: LLMTestCase) -> float:
            # Although not required, we recommend catching errors
            # in a try block
            try:
                self.score = await async_generate_hypothetical_score(test_case)
                if self.include_reason:
                    self.reason = await async_generate_hypothetical_reason(test_case)
                self.success = self.score >= self.threshold
                return self.score
            except Exception as e:
                # set metric error and re-raise it
                self.error = str(e)
                raise
    ```

=== "Multi-Turn"

    ```python
    from deepeval.metrics import BaseConversationalMetric
    from deepeval.test_case import ConversationalTestCase

    class CustomConversationalMetric(BaseConversationalMetric):
        ...

        def measure(self, test_case: ConversationalTestCase) -> float:
            # Although not required, we recommend catching errors
            # in a try block
            try:
                self.score = generate_hypothetical_score(test_case)
                if self.include_reason:
                    self.reason = generate_hypothetical_reason(test_case)
                self.success = self.score >= self.threshold
                return self.score
            except Exception as e:
                # set metric error and re-raise it
                self.error = str(e)
                raise

        async def a_measure(self, test_case: ConversationalTestCase) -> float:
            # Although not required, we recommend catching errors
            # in a try block
            try:
                self.score = await async_generate_hypothetical_score(test_case)
                if self.include_reason:
                    self.reason = await async_generate_hypothetical_reason(test_case)
                self.success = self.score >= self.threshold
                return self.score
            except Exception as e:
                # set metric error and re-raise it
                self.error = str(e)
                raise
    ```

<!-- -->

!!! tip "Tip"
    LLM 평가 지표에서 차단이 일어나는 부분은 (OpenAI의 API 엔드포인트처럼) LLM 공급자에 대한 API 호출에서 비롯되는 경우가 많으므로, 궁극적으로 LLM 추론을 실제로 비동기로 만들 수 있는지 확인해야 합니다.

    모든 선택지를 살펴본 결과 LLM 호출의 비동기 구현이 없다면(예: Hugging Face의 `transformers` 라이브러리에서 오픈 소스 모델을 사용하는 경우), **`a_measure()`에서 `measure` 메서드를 재사용**하기만 하면 됩니다.

    ```python
    from deepeval.test_case import LLMTestCase
    from deepeval.metrics import BaseMetric

    class CustomMetric(BaseMetric):
        ...

        async def a_measure(self, test_case: LLMTestCase) -> float:
            return self.measure(test_case)
    ```

### 4. `is_successful()` 메서드 구현하기

내부적으로 `deepeval`은 주어진 `LLMTestCase`에 대한 지표의 상태를 판단하기 위해 `is_successful()` 메서드를 호출합니다. 아래 코드를 그대로 복사해 `is_successful()` 구현으로 붙여 넣는 것을 권장합니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.test_case import LLMTestCase
    from deepeval.metrics import BaseMetric

    class CustomMetric(BaseMetric):
        ...

        def is_successful(self) -> bool:
            if self.error is not None:
                self.success = False
            else:
                try:
                    self.success = self.score >= self.threshold
                except TypeError:
                    self.success = False
            return self.success
    ```

=== "Multi-Turn"

    ```python
    from deepeval.metrics import BaseConversationalMetric
    from deepeval.test_case import ConversationalTestCase

    class CustomConversationalMetric(BaseConversationalMetric):
        ...

        def is_successful(self) -> bool:
            if self.error is not None:
                self.success = False
            else:
                try:
                    self.success = self.score >= self.threshold
                except TypeError:
                    self.success = False
            return self.success
    ```

<!-- -->

### 5. 사용자 지정 지표에 이름 붙이기

아마 가장 쉬운 단계일 것입니다. 이제 사용자 지정 지표에 이름을 붙이는 일만 남았습니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.test_case import LLMTestCase
    from deepeval.metrics import BaseMetric

    class CustomMetric(BaseMetric):
        ...

        @property
        def __name__(self):
            return "My Custom Metric"
    ```

=== "Multi-Turn"

    ```python
    from deepeval.metrics import BaseConversationalMetric
    from deepeval.test_case import ConversationalTestCase

    class CustomConversationalMetric(BaseConversationalMetric):
        ...

        @property
        def __name__(self):
            return "My Custom Metric"
    ```

<!-- -->

**축하합니다 🎉!** `deepeval`의 생태계와 100% 통합된 사용자 지정 지표를 만드는 방법을 배웠습니다. 다음 섹션에서는 몇 가지 실제 예제를 살펴보겠습니다.

## 추가 예제

### 비 LLM 평가

LLM-Eval은 LLM을 사용해 점수를 매기는 LLM 평가 지표이므로, 비 LLM 평가는 단순히 LLM을 사용하지 않고 점수를 매기는 지표입니다. 이 예제에서는 대신 rouge 점수를 사용하는 방법을 보여 줍니다.

```python
from deepeval.test_case import LLMTestCase
from deepeval.metrics import BaseMetric
from deepeval.scorer import Scorer

class RougeMetric(BaseMetric):
    def __init__(self, threshold: float = 0.5):
        self.threshold = threshold
        self.scorer = Scorer()

    def measure(self, test_case: LLMTestCase):
        self.score = self.scorer.rouge_score(
            prediction=test_case.actual_output,
            target=test_case.expected_output,
            score_type="rouge1"
        )
        self.success = self.score >= self.threshold
        return self.score

    # Async implementation of measure(). If async version for
    # scoring method does not exist, just reuse the measure method.
    async def a_measure(self, test_case: LLMTestCase):
        return self.measure(test_case)

    def is_successful(self):
        return self.success

    @property
    def __name__(self):
        return "Rouge Metric"
```

!!! note "Note"
    자체 rouge 채점기를 자유롭게 구현할 수 있지만, 문서화되어 있지는 않아도 `deepeval`은 더 전통적인 NLP 채점 방법을 위한 `scorer` 모듈을 추가로 제공하며 [여기](https://github.com/confident-ai/deepeval/blob/main/deepeval/scorer/scorer.py)에서 찾을 수 있습니다.

    환경에 `rouge-score`가 아직 설치되어 있지 않다면 반드시 `pip install rouge-score`를 실행하세요.

이제 코드 몇 줄로 이 사용자 지정 지표를 단독으로 실행할 수 있습니다.

```python
...

#####################
### Example Usage ###
#####################
test_case = LLMTestCase(input="...", actual_output="...", expected_output="...")
metric = RougeMetric()

metric.measure(test_case)
print(metric.is_successful())
```

### 복합 지표

이 예제에서는 기본 `deepeval` 지표 두 개를 사용자 지정 지표로 조합하므로 "복합" 지표라고 부릅니다.

하나는 중요하게 여기면서 다른 하나는 그렇지 않은 사용자를 거의 보지 못했으므로, `AnswerRelevancyMetric`과 `FaithfulnessMetric`을 조합하겠습니다.

```python
from deepeval.metrics import BaseMetric, AnswerRelevancyMetric, FaithfulnessMetric
from deepeval.test_case import LLMTestCase

class FaithfulRelevancyMetric(BaseMetric):
    def __init__(
        self,
        threshold: float = 0.5,
        evaluation_model: Optional[str] = "gpt-4-turbo",
        include_reason: bool = True,
        async_mode: bool = True,
        strict_mode: bool = False,
    ):
        self.threshold = 1 if strict_mode else threshold
        self.evaluation_model = evaluation_model
        self.include_reason = include_reason
        self.async_mode = async_mode
        self.strict_mode = strict_mode

    def measure(self, test_case: LLMTestCase):
        try:
            relevancy_metric, faithfulness_metric = initialize_metrics()
            # Remember, deepeval's default metrics follow the same pattern as your custom metric!
            relevancy_metric.measure(test_case)
            faithfulness_metric.measure(test_case)

            # Custom logic to set score, reason, and success
            set_score_reason_success(relevancy_metric, faithfulness_metric)
            return self.score
        except Exception as e:
            # Set and re-raise error
            self.error = str(e)
            raise

    async def a_measure(self, test_case: LLMTestCase):
        try:
            relevancy_metric, faithfulness_metric = initialize_metrics()
            # Here, we use the a_measure() method instead so both metrics can run concurrently
            await relevancy_metric.a_measure(test_case)
            await faithfulness_metric.a_measure(test_case)

            # Custom logic to set score, reason, and success
            set_score_reason_success(relevancy_metric, faithfulness_metric)
            return self.score
        except Exception as e:
            # Set and re-raise error
            self.error = str(e)
            raise

    def is_successful(self) -> bool:
        if self.error is not None:
            self.success = False
        else:
            return self.success

    @property
    def __name__(self):
        return "Composite Relevancy Faithfulness Metric"

    ######################
    ### Helper methods ###
    ######################
    def initialize_metrics(self):
        relevancy_metric = AnswerRelevancyMetric(
            threshold=self.threshold,
            model=self.evaluation_model,
            include_reason=self.include_reason,
            async_mode=self.async_mode,
            strict_mode=self.strict_mode
        )
        faithfulness_metric = FaithfulnessMetric(
            threshold=self.threshold,
            model=self.evaluation_model,
            include_reason=self.include_reason,
            async_mode=self.async_mode,
            strict_mode=self.strict_mode
        )
        return relevancy_metric, faithfulness_metric

    def set_score_reason_success(
        self,
        relevancy_metric: BaseMetric,
        faithfulness_metric: BaseMetric
    ):
        # Get scores and reasons for both
        relevancy_score = relevancy_metric.score
        relevancy_reason = relevancy_metric.reason
        faithfulness_score = faithfulness_metric.score
        faithfulness_reason = faithfulness_reason.reason

        # Custom logic to set score
        composite_score = min(relevancy_score, faithfulness_score)
        self.score = 0 if self.strict_mode and composite_score < self.threshold else composite_score

        # Custom logic to set reason
        if include_reason:
            self.reason = relevancy_reason + "\n" + faithfulness_reason

        # Custom logic to set success
        self.success = self.score >= self.threshold
```

이제 사용해 보세요.

```python title="test_llm.py"
from deepeval.test_case import LLMTestCase
from deepeval import assert_test
...

def test_llm():
    metric = FaithfulRelevancyMetric()
    test_case = LLMTestCase(...)
    assert_test(test_case, [metric])
```

```bash
deepeval test run test_llm.py
```

## 자주 묻는 질문

??? question "`GEval`이나 DAG 대신 자체 `BaseMetric`은 언제 만들어야 하나요?"
    [GEval](metrics-llm-evals.md)과 [DAG](metrics-dag.md)로 충분하지 않을 때입니다. 채점을 완전히 제어해야 하거나, LLM을 전혀 원하지 않거나(예: ROUGE나 정규식), 여러 `deepeval` 지표를 하나의 점수로 조합하려는 경우입니다.

??? question "`measure()`와 `a_measure()`는 정확히 무엇을 설정해야 하나요?"
    `self.score`와 `self.success`입니다(보통 `self.success = self.score >= self.threshold`). LLM을 사용할 때만 `self.reason`을 설정하고, 본문을 `self.error`를 할당하고 다시 예외를 발생시키는 `try`로 감싸세요.

??? question "채점에 비동기 경로가 없다면 지표를 비동기에 안전하게 만들려면 어떻게 하나요?"
    동기 메서드를 재사용하세요: `async def a_measure(self, test_case): return self.measure(test_case)`. 차단하는 라이브러리에는 괜찮습니다. `run_async=True`에서 진정한 동시성을 얻으려면 대신 `a_measure()` 안에서 실제 비동기 LLM 호출을 `await`하세요.

??? question "사용자 지정 지표가 LLM 없이 동작할 수 있나요?"
    네. `RougeMetric` 예제는 `deepeval`의 `Scorer` 모듈을 사용합니다. 이유를 생성할 LLM이 없으므로 `include_reason`과 `evaluation_model`을 빼세요.

??? question "단일 턴과 멀티턴 중 어떤 기본 클래스를 상속해야 하나요?"
    단일 턴에는 `BaseMetric`(`LLMTestCase`를 받음), 멀티턴에는 `BaseConversationalMetric`(`ConversationalTestCase`를 받음)입니다. 기본 클래스는 `deepeval`에 어떤 테스트 케이스를 전달할지 알려 줍니다.
