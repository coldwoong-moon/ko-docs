<!-- 원문: https://deepeval.com/docs/faq | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자주 묻는 질문

## 일반

### `deepeval`을 사용하려면 OpenAI API 키가 필요한가요?

아니요. 다만 OpenAI가 기본값입니다. `deepeval`의 지표 대부분은 LLM-as-a-Judge 지표이며, 모델을 지정하지 않으면 OpenAI를 기본으로 사용합니다. 심사자 모델은 Anthropic, Gemini, Ollama, Azure OpenAI, 사용자 지정 LLM 등 **어떤 제공자로든** 바꿀 수 있습니다. CLI 단축 명령을 사용하세요.

```bash
deepeval set-ollama --model=deepseek-r1:1.5b
deepeval set-gemini --model=gemini-2.0-flash-001
```

또는 사용자 지정 모델을 어떤 지표에든 직접 전달하세요.

```python
metric = AnswerRelevancyMetric(model=your_custom_llm)
```

자세한 내용은 [사용자 지정 LLM 가이드](../guides/guides-using-custom-llms.md)를 참고하세요.

### `deepeval`은 Confident AI와 같은 것인가요?

아니요. Next.js와 Vercel의 관계처럼, 관련은 있지만 별개라고 생각하면 됩니다. `deepeval`은 출시하기 전에 로컬에서 실행하는 오픈 소스 LLM 평가 프레임워크입니다. Confident AI는 운영 환경의 앱을 위한 AI 모니터링입니다. 실패한 운영 추적을 드러내고 이를 다음 평가로 바꿔 줍니다. `deepeval`은 Confident AI와 기본적으로 통합되는 독립적인 오픈 소스 프레임워크이지만, 플랫폼은 **이에 한정되지 않습니다**. 자체 TypeScript SDK, OpenTelemetry 지원, 서드파티 통합, API도 갖추고 있습니다.

Confident AI는 무료로 시작할 수 있습니다.

<!-- -->

=== "Python"

    ```bash
    deepeval login
    ```

=== "TypeScript"

    ```bash
    export CONFIDENT_API_KEY="confident_us_..."
    ```

<!-- -->

### `deepeval`은 어떤 데이터를 수집하나요?

기본적으로 `deepeval`은 개인을 식별할 수 없는 기본적인 텔레메트리(평가 횟수와 사용한 지표)만 추적합니다. 개인 식별 정보는 수집하지 않습니다. 완전히 거부할 수도 있습니다.

```bash
export DEEPEVAL_TELEMETRY_OPT_OUT=1

```

Confident AI를 사용하는 경우, 모든 데이터는 비공개 AWS 클라우드에 안전하게 저장되며 여러분의 조직만 접근할 수 있습니다. 전체 내용은 [데이터 개인 정보 보호](data-privacy.md) 페이지를 참고하세요.

### `deepeval test run`과 `evaluate()`는 무엇이 다른가요?

둘 다 평가를 실행하고 같은 결과를 냅니다. 차이는 인터페이스입니다.

- **`deepeval test run`**은 Pytest를 기반으로 만든 CLI 명령입니다. CI/CD 파이프라인을 위해 설계되었으며, 통과/실패 종료 코드와 함께 `assert_test()` 의미 체계를 제공합니다.
- **`evaluate()`**는 Python 함수입니다. 결과를 코드에서 처리하려는 노트북, 스크립트, 프로그래밍 방식의 워크플로에 더 적합합니다.

둘 다 같은 설정(비동기, 캐싱, 오류 처리, 표시)을 모두 지원하고 Confident AI와 똑같이 통합됩니다.

---

## 지표

### 지표는 몇 개를 사용해야 하나요?

전부 합쳐 **지표 5개 이하**를 권장합니다.

- 시스템 유형에 맞는 **범용 지표 2~3개**(예: AI 에이전트에는 `TaskCompletionMetric`, RAG에는 `FaithfulnessMetric`과 `ContextualRelevancyMetric`)
- 특정 사용 사례에 맞는 **사용자 지정 지표 1~2개**(예: `GEval`을 사용한 어조, 형식 정확성, 도메인 정확도)

목표는 LLM 애플리케이션에 실제로 중요한 것의 우선순위를 정하도록 스스로를 강제하는 것입니다. 나중에 언제든지 더 추가할 수 있습니다.

### G-Eval과 DAG 지표는 무엇이 다른가요?

둘 다 사용자 지정 LLM-as-a-Judge 지표이지만 작동 방식이 다릅니다.

- **G-Eval**은 자연어 기준으로 평가하며, 정확성, 어조, 유용성 같은 **주관적인** 평가에 가장 적합합니다. 설정이 가장 간단합니다.
- **DAG(심층 비순환 그래프)**는 의사 결정 트리 구조를 사용하며, 결정론적 분기 로직이 필요한 **객관적이거나 혼합된** 기준에 가장 적합합니다(예: "먼저 형식을 확인한 다음 어조를 확인").

G-Eval로 시작하세요. 더 세밀한 제어가 필요할 때 DAG를 사용하세요.

### BLEU, ROUGE, BLEURT 같은 비LLM 지표를 사용할 수 있나요?

네. `BaseMetric`의 서브클래스로 [사용자 지정 지표](metrics-custom.md)를 만들고 전통적인 NLP 점수에는 `deepeval`에 내장된 `scorer` 모듈을 사용할 수 있습니다. 다만 저희 경험으로는, 평가하는 데 추론이 필요한 LLM 출력에서는 LLM-as-a-Judge 지표가 이런 전통적인 채점기보다 훨씬 뛰어납니다.

### 지표 점수가 무작위이거나 불안정해 보입니다. 어떻게 해야 하나요?

시도해 볼 만한 방법은 다음과 같습니다.

1. 지표에서 **`verbose_mode`를 켜** 중간 추론 단계를 살펴보세요.
   ```python
   metric = AnswerRelevancyMetric(verbose_mode=True)
   ```
2. 세밀한 점수가 필요 없다면 **`strict_mode=True`를 사용해** 이진(0 또는 1) 점수를 강제하세요.
3. 더 결정론적인 채점을 위해 G-Eval 대신 **DAG 지표를 사용해 보세요**.
4. 기본 프롬프트가 여러분이 정의한 기준과 맞지 않으면 **평가 템플릿을 사용자 지정하세요**. 모든 지표가 `evaluation_template` 매개변수를 지원합니다.
5. **더 강력한 심사자 모델을 사용하세요.** 약한 모델일수록 점수에 노이즈가 많습니다.

### 정답 레이블 없이 운영 환경에서 지표를 실행하려면 어떻게 하나요?

**참조가 필요 없는 지표**를 선택하세요. 이런 지표에는 `expected_output`, `context`, `expected_tools`가 필요하지 않습니다. 예를 들면 다음과 같습니다.

- `TaskCompletionMetric`(AI 에이전트의 추적만 필요)
- `AnswerRelevancyMetric`(`input` + `actual_output`만 필요)
- `FaithfulnessMetric`(`actual_output` + `retrieval_context`가 필요하며, 이는 RAG 파이프라인이 이미 만들어 냄)
- `BiasMetric`, `ToxicityMetric`(`actual_output`만 필요)

각 지표에 정확히 어떤 `LLMTestCase` 매개변수가 필요한지는 해당 지표의 문서 페이지에서 확인하세요.

---

## 테스트 케이스와 데이터셋

### 골든과 테스트 케이스는 무엇이 다른가요?

**골든**은 템플릿입니다. `input`과 선택적으로 `expected_output`이나 `context`를 담지만, 일반적으로 `actual_output`은 담지 **않습니다**. "무엇을 테스트하고 싶은지"라고 생각하면 됩니다.

**테스트 케이스**(`LLMTestCase`)는 완전히 채워진 평가 단위입니다. LLM 앱의 `actual_output`과 `retrieval_context`나 `tools_called` 같은 런타임 데이터를 포함합니다.

평가 시점에는 골든을 순회하며 LLM 앱을 호출해 `actual_output`을 생성하고 테스트 케이스를 구성합니다.

### `context`와 `retrieval_context`는 무엇이 다른가요?

- **`context`**는 **정답 기준**입니다. 주어진 입력에 관련이 *있어야 하는* 이상적인 정보입니다. 정적이며 일반적으로 평가 데이터셋에서 가져옵니다.
- **`retrieval_context`**는 런타임에 **RAG 파이프라인이 실제로 검색한 것**입니다.

`ContextualRecallMetric` 같은 지표는 `retrieval_context`를 `context`와 비교해 검색기가 얼마나 잘 작동하는지 측정합니다. `FaithfulnessMetric` 같은 지표는 `retrieval_context`만 사용해 출력이 실제로 검색된 내용에 근거하는지 확인합니다.

### `input`에 시스템 프롬프트를 넣어야 하나요?

아니요. `input`은 전체 프롬프트 템플릿이 아니라 **사용자의 메시지**만 나타내야 합니다. 어떤 프롬프트 템플릿을 사용했는지 추적하려면 대신 하이퍼파라미터로 기록하세요.

```python
evaluate(
    test_cases=[...],
    metrics=[...],
    hyperparameters={"prompt_template": "v2.1", "model": "gpt-4.1"}
)
```

### 아직 평가 데이터셋이 없습니다. 어디에서 시작해야 하나요?

두 가지 방법이 있습니다.

1. LLM 출력을 눈으로 직접 확인할 때 **이미 사용하는 프롬프트를 적어 두세요**. 입력 10~20개만으로도 훌륭한 시작입니다.
2. **`deepeval`의 `Synthesizer`를 사용해** 기존 문서에서 골든을 생성하세요.
   ```python
   from deepeval.synthesizer import Synthesizer
   goldens = Synthesizer().generate_goldens_from_docs(
       document_paths=['knowledge_base.pdf']
   )
   ```

`Synthesizer`는 문서, 컨텍스트, 처음부터 생성, 기존 골든에서의 생성을 지원합니다. [골든 합성기 문서](golden-synthesizer.md)를 참고하세요.

---

## 추적 및 관찰 가능성

### 운영 환경에서 LLM 앱을 지속적으로 평가하려면 어떻게 하나요?

`deepeval`의 `@observe` 데코레이터(또는 한 줄 통합)로 [LLM 추적](evaluation-llm-tracing.md)을 설정하고 [Confident AI](https://www.confident-ai.com/docs/llm-tracing/introduction)에 연결하세요. 계측하고 나면 앱을 거치는 모든 추적, 스팬, 스레드를 **선택한 지표로 실시간 자동 평가**할 수 있으며, 수동 테스트 실행은 필요 없습니다.

즉, 실패한 추적이 사후가 아니라 운영 환경에서 발생하는 즉시 드러납니다. Confident AI는 세 가지 수준에서 평가합니다.

- **추적** - 단일 요청의 종단 간 평가
- **스팬** - 개별 단계(LLM 호출, 검색기 결과, 도구 실행)의 구성 요소 수준 평가
- **스레드** - 멀티턴 상호작용 전체의 대화 수준 평가

그런 다음 실패한 추적을 알맞은 주석자에게 전달하고 **다음 평가 데이터셋의 골든으로 바꿀** 수 있으므로, 운영 환경의 모든 문제가 다음 릴리스 전에 실행하는 평가가 됩니다.

### 이미 LangSmith / Langfuse / 다른 추적 도구를 사용하고 있습니다. 그래도 `@observe`가 필요한가요?

`deepeval`의 `@observe` 데코레이터는 기존 추적 도구와 **함께** 사용할 수 있으며, 서로 독립적으로 작동합니다.

추적 도구는 일어난 일을 기록합니다. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 무엇이 잘못되었는지 알려 줍니다. **누군가 평가를 작성하기도 전에 실패한 운영 추적을 드러내고**, 실패 모드로 묶으며, 추적 전체의 사용자 감정과 행동을 보여 줍니다. 그러면 실패한 각 추적은 다음 평가 데이터셋의 골든이 될 수 있습니다.

Confident AI는 OpenAI, LangChain, LangGraph, Pydantic AI, Vercel AI SDK 등 이미 사용하고 있는 프레임워크를 위한 **한 줄 통합**과 모든 언어(Python, TypeScript, Go, Ruby, C#)를 위한 완전한 **OpenTelemetry(OTEL) 지원**을 제공합니다. 아무것도 다시 작성할 필요가 없습니다.

| 방식 | 가장 적합한 용도 |
| --- | --- |
| **`@observe` 데코레이터** | 스팬, 속성, 추적 구조에 대한 완전한 제어 |
| **한 줄 통합** | OpenAI, LangChain, LangGraph, Pydantic AI, Vercel AI SDK 등의 자동 계측 |
| **OpenTelemetry(OTEL)** | 언어에 구애받지 않는 표준 기반 계측 |

`deepeval`을 오프라인 평가에만 사용하고 운영 추적에는 사용하지 않는다면 `@observe`가 전혀 필요 없습니다. `LLMTestCase`로 `evaluate()`를 직접 사용하면 됩니다.

### 종단 간 평가와 구성 요소 수준 평가는 각각 언제 사용해야 하나요?

- **종단 간**은 LLM 앱을 블랙박스로 취급합니다. 더 단순한 아키텍처(단일 단계 AI 에이전트, 기본 RAG, 요약, 글쓰기 도우미)이거나 구성 요소 수준의 노이즈가 방해될 때 가장 적합합니다.
- **구성 요소 수준**은 `@observe`를 통해 서로 다른 내부 구성 요소에 서로 다른 지표를 배치합니다. 복잡한 에이전트 워크플로, 여러 단계의 파이프라인, 또는 *어느* 구성 요소가 실패하는지 정확히 찾아야 할 때 가장 적합합니다.

언제든지 종단 간으로 시작하고, 필요할 때 나중에 구성 요소 수준 추적을 추가할 수 있습니다.

### `@observe`가 운영 환경에서 애플리케이션의 성능에 영향을 주나요?

아니요. `deepeval`의 추적은 **비침투적**입니다. `@observe` 데코레이터는 평가 중에(`evaluate()`나 `assert_test()` 안에서) 명시적으로 호출될 때만 데이터를 수집하고 지표를 실행합니다. 일반적인 운영 실행에서는 애플리케이션의 동작이나 지연 시간에 영향을 주지 않습니다.

---

## 평가 워크플로

### 평가가 "멈추거나" 매우 느리게 실행됩니다. 무슨 일인가요?

거의 항상 LLM 심사자의 **속도 제한이나 부족한 API 할당량** 때문입니다. 기본적으로 `deepeval`은 일시적인 오류를 지수 백오프로 한 번 재시도합니다(총 2회 시도). 해결하려면 다음과 같이 하세요.

1. **동시성을 줄이세요.**
   ```python
   from deepeval.evaluate import AsyncConfig
   evaluate(async_config=AsyncConfig(max_concurrent=5), ...)
   ```
2. **스로틀링을 추가하세요.**
   ```python
   evaluate(async_config=AsyncConfig(throttle_value=2), ...)
   ```
3. `DEEPEVAL_RETRY_MAX_ATTEMPTS`와 `DEEPEVAL_RETRY_CAP_SECONDS` 같은 [환경 변수](environment-variables.md#retry--backoff-tuning)로 **재시도 동작을 조정하세요**.

### CI/CD에서 평가를 실행할 수 있나요?

네. 이는 `deepeval`의 핵심 설계 목표 중 하나입니다. Pytest와 함께 `deepeval test run`을 사용하세요.

```python title="test_llm_app.py"
from deepeval.metrics import AnswerRelevancyMetric
from deepeval.test_case import LLMTestCase
from deepeval import assert_test

def test_my_app():
    test_case = LLMTestCase(input="...", actual_output="...")
    assert_test(test_case, [AnswerRelevancyMetric()])
```

```bash
deepeval test run test_llm_app.py
```

이 명령은 실패하면 0이 아닌 종료 코드를 반환하므로 모든 CI/CD `.yaml` 워크플로에 바로 통합됩니다.

### 멀티턴 대화는 어떻게 평가하나요?

대화형 지표와 함께 `ConversationalTestCase`를 사용하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase
    from deepeval.metrics import ConversationCompletenessMetric

    test_case = ConversationalTestCase(
        turns=[
            Turn(role="user", content="I need to return my shoes."),
            Turn(role="assistant", content="Sure! What's your order number?"),
            Turn(role="user", content="Order #12345"),
            Turn(role="assistant", content="Got it. I've initiated the return for you."),
        ]
    )
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";

    const testCase = new ConversationalTestCase({
      turns: [
        new Turn({ role: "user", content: "I need to return my shoes." }),
        new Turn({ role: "assistant", content: "Sure! What's your order number?" }),
        new Turn({ role: "user", content: "Order #12345" }),
        new Turn({ role: "assistant", content: "Got it. I've initiated the return for you." }),
      ],
    });
    ```

<!-- -->

`deepeval`의 `ConversationSimulator`를 사용해 `ConversationalGolden`에서 현실적인 멀티턴 대화를 자동으로 생성할 수도 있습니다. [대화 시뮬레이터 문서](conversation-simulator.md)를 참고하세요.

### 오프라인 평가에서 운영 모니터링으로 어떻게 넘어가나요?

일반적인 워크플로는 다음과 같습니다.

1. **오프라인 평가로 시작** - 선별한 데이터셋으로 `evaluate()`나 `deepeval test run`을 사용해 개발 중에 LLM 앱을 검증합니다.
2. **추적 추가** - `@observe`나 OpenAI, LangChain, Pydantic AI 등을 위한 [한 줄 통합](https://www.confident-ai.com/docs/llm-tracing/introduction)으로 앱을 계측합니다.
3. **온라인 평가 활성화** - [Confident AI](https://confident-ai.com)에 연결해 모든 운영 추적이 지표로 자동 평가되게 합니다.
4. **순환 고리 완성** - 실패한 운영 추적을 다음 평가 데이터셋의 골든으로 바꾼 다음, 배포하기 전에 오프라인 평가를 다시 실행해 변경 사항을 검증합니다.

이렇게 하면 지속적인 순환이 만들어집니다. 오프라인 평가는 배포 전에, 운영 모니터링은 배포 후에 문제를 잡아내고, 운영 데이터는 다음 오프라인 평가를 개선합니다.

### 사용자 지정 LLM 심사자가 계속 잘못된 JSON을 만듭니다. 어떻게 해야 하나요?

약한 모델에서 흔한 일입니다. 몇 가지 전략이 있습니다.

1. **JSON 제한을 활성화하세요.** 출력을 제약하는 자세한 방법은 [사용자 지정 LLM 가이드](../guides/guides-using-custom-llms.md#json-confinement-for-custom-llms)를 참고하세요.
2. **`ignore_errors=True`를 사용해** JSON 오류로 실패하는 테스트 케이스를 건너뛰세요.
   ```python
   from deepeval.evaluate import ErrorConfig
   evaluate(error_config=ErrorConfig(ignore_errors=True), ...)
   ```
3. **캐싱을 활성화해** 성공한 테스트 케이스를 다시 실행하지 않게 하세요.
   ```bash
   deepeval test run test_example.py -i -c
   ```
4. **평가 템플릿을 사용자 지정해** 모델에 맞는 더 명확한 형식 지시와 예시를 포함하세요. 모든 지표가 `evaluation_template` 매개변수로 이를 지원합니다.

---

## LLM 심사자 구성

### 지표마다 다른 LLM 심사자를 사용할 수 있나요?

네. 각 지표는 `model` 매개변수를 받으므로 자유롭게 조합할 수 있습니다.

```python
from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric

relevancy = AnswerRelevancyMetric(model="gpt-4.1")
faithfulness = FaithfulnessMetric(model=my_custom_claude_model)

evaluate(test_cases=[...], metrics=[relevancy, faithfulness])
```

중요한 지표에는 더 강력한(하지만 더 비싼) 모델을, 더 단순한 확인에는 더 저렴한 모델을 사용하고 싶을 때 유용합니다.

### 지표가 내부적으로 사용하는 프롬프트를 사용자 지정할 수 있나요?

네. `deepeval`의 모든 지표는 `evaluation_template` 매개변수를 지원합니다. 지표의 기본 템플릿 클래스를 상속해 특정 프롬프트 메서드를 재정의할 수 있습니다.

```python
from deepeval.metrics.answer_relevancy import AnswerRelevancyTemplate
from deepeval.metrics import AnswerRelevancyMetric

class MyTemplate(AnswerRelevancyTemplate):
    @staticmethod
    def generate_statements(actual_output: str):
        return f"""..."""

metric = AnswerRelevancyMetric(evaluation_template=MyTemplate)
```

이는 인컨텍스트 학습에 더 명시적인 지시나 다른 예시가 필요한 사용자 지정 LLM을 사용할 때 특히 유용합니다. 각 지표의 문서 페이지에 있는 **템플릿 사용자 지정하기** 섹션을 참고하세요.

---

## 생태계

### Confident AI는 무엇이며 `deepeval`과 어떤 관계인가요?

[Confident AI](https://www.confident-ai.com/products/llm-observability)는 운영 환경의 앱을 위한 AI 모니터링입니다. `deepeval`은 출시하기 전에 테스트해야 한다고 알고 있는 것을 테스트하고, Confident AI는 미처 알지 못했던 것을 찾아냅니다.

- **누군가 평가를 작성하기도 전에 실패한 추적이 드러나며**, 실패 모드로 묶이고 추적 전체의 사용자 감정과 행동이 함께 표시됩니다.
- **실패한 추적은 알맞은 주석자**(엔지니어, QA, 도메인 전문가, PM)**에게 전달되어** 다음 평가의 골든이 됩니다.
- **모든 운영 추적, 스팬, 스레드에서 평가가 실행되므로** 한번 고친 실패는 고쳐진 상태로 유지됩니다.

`deepeval`은 추적과 결과를 Confident AI로 보낼 수 있는 독립적인 오픈 소스 프레임워크이지만, 플랫폼은 **이에 한정되지 않습니다**. 자체 TypeScript SDK, OpenTelemetry 지원, 서드파티 통합, API를 갖추고 있습니다. `deepeval` 없이 Confident AI를 사용할 수도 있고, Confident AI 없이 `deepeval`을 사용할 수도 있습니다.

무료로 시작할 수 있습니다.

<!-- -->

=== "Python"

    ```bash
    deepeval login
    ```

=== "TypeScript"

    ```bash
    export CONFIDENT_API_KEY="confident_us_..."
    ```

<!-- -->

자세한 내용은 [Confident AI 문서](https://www.confident-ai.com/docs)를 참고하세요.

### `deepeval`은 레드 팀 테스트도 하나요?

네. 평가(정확성, 관련성, 충실성 등)와 함께 `deepeval`은 AI 에이전트와 LLM 앱의 **보안 및 안전 테스트**를 위한 [레드 팀](https://deepeval.com/docs/red-teaming-introduction) 모듈을 제공합니다.

레드 팀 테스트로 다음을 할 수 있습니다.

- 편향, PII 유출, 프롬프트 인젝션, 잘못된 정보, 과도한 자율성 등을 포함한 **40가지 이상의 취약점** 탐지
- 탈옥, 프롬프트 인젝션, ROT13, 자동화된 회피를 포함한 **10가지 이상의 적대적 공격 방법** 시뮬레이션
- **OWASP Top 10 for LLMs**, **NIST AI RMF**, **MITRE ATLAS** 같은 보안 프레임워크에 맞춤
- Python 또는 CI/CD의 **YAML 구성**으로 레드 팀 테스트 실행

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import Bias, PIILeakage
from deepeval.red_team.attacks.single_turn import PromptInjection

red_team(
    model_callback="openai/gpt-3.5-turbo",
    vulnerabilities=[Bias(types=["race"]), PIILeakage(types=["api_and_database_access"])],
    attacks=[PromptInjection()]
)
```

품질에는 평가를, 보안에는 레드 팀 테스트를 사용하는 식으로 **둘을 함께 사용하는 경우가 매우 흔합니다**. 시작하려면 [레드 팀 빠른 시작](https://deepeval.com/docs/red-teaming-quickstart)을 참고하세요.

### 두 제품은 어떻게 맞물리나요?

다음과 같이 생각하면 됩니다.

- **[`deepeval`](https://github.com/confident-ai/deepeval)**은 출시하기 전에 LLM 앱을 평가하기 위한 독립적인 오픈 소스 프레임워크입니다.
- **[Confident AI](https://www.confident-ai.com/products/llm-observability)**는 출시된 뒤의 AI 모니터링입니다. 실패한 운영 추적을 드러내고 이를 다음 평가로 바꿔 줍니다.

둘은 각각 독립적으로 작동합니다. Confident AI를 전혀 건드리지 않고 `deepeval`을 순수하게 로컬에서만 사용할 수도 있고, TypeScript SDK, OpenTelemetry, 직접 API 통합으로 Confident AI만 사용할 수도 있습니다.

### 엔터프라이즈 제품에 대해 더 알고 싶습니다. 어디에서 시작할 수 있나요?

Confident AI는 전담 지원, SSO, 사용자 지정 배포 옵션, 규정 준수 인증(SOC 2 Type II, HIPAA, GDPR)을 갖춘 엔터프라이즈 요금제를 제공합니다. 조직 전체에 LLM 평가와 모니터링을 도입하려 한다면 [**데모를 예약하세요**](http://confident-ai.com/book-a-demo). 팀이 모든 것을 안내해 드립니다.
