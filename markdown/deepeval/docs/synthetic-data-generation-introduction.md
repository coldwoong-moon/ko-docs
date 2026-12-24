<!-- 원문: https://deepeval.com/docs/synthetic-data-generation-introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 합성 데이터 생성 소개

합성 데이터 생성은 대표적인 예시가 아직 충분하지 않을 때 평가 데이터셋을 마련하는 데 도움이 됩니다. 그러나 실제 데이터를 대체하는 것이 아니라 보완해야 합니다.

!!! caution "Caution"
    합성 데이터는 매우 쉽게 구할 수 있어 남용하기도 쉽습니다. 다시 들여다보지도 않을 골든을 생성하는 대신 절제해서 사용하는 것이 중요합니다.

## 권장 우선순위

가장 좋은 평가 데이터셋은 실제 제품의 동작에 근거합니다. 데이터 출처는 다음 순서로 선택하는 것이 좋습니다.

1. **적절히 선별된 데이터셋을 사용합니다.** 사람이 검토한 예시가 있다면 그것부터 시작하세요. 특히 중요한 사용자 여정, 실패, 엣지 케이스를 반영하는 예시가 좋습니다.
2. **운영 트래픽을 사용합니다.** 선별된 데이터셋이 없다면 운영 환경에서 실제 대화나 요청을 샘플링한 다음, 평가에 사용하기 전에 검토하고 정리하세요.
3. **합성 데이터를 사용합니다.** 선별된 데이터나 운영 데이터가 충분하지 않다면 합성 예시를 생성해 초기 커버리지를 만들고 명백한 회귀를 찾아내세요.

!!! tip "운영 환경에서 얻는 골든"
    합성 데이터는 시작하는 데 도움이 되지만, 앱을 출시한 뒤에는 실패한 추적에서 가장 좋은 골든이 나옵니다. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 누군가 평가를 작성하기도 전에 실패한 운영 추적을 드러내고, 적절한 주석자에게 전달하고, 다음 데이터셋에 쓸 골든으로 바꿉니다.

합성 데이터는 출발점을 더 빨리 마련해 줄 때 가장 유용합니다. 중요도가 높은 워크플로라면 생성된 예시를 정답으로 취급하기 전에 여전히 검토하고, 편집하고, 보강해야 합니다.

## 합성 데이터 품질에 관한 모범 사례

모든 합성 데이터의 신뢰도가 같은 것은 아닙니다. 완전히 개방형인 생성보다 근거가 있고 검토된 출처를 우선하세요.

1. **문서에서 생성합니다.** 생성된 골든이 지식 베이스에 근거하므로 가장 강력한 기본 선택입니다.
2. **기존 골든에서 생성합니다.** 시드 골든이 이미 적절히 선별되고 사람의 검토를 거친 경우에 잘 작동합니다.
3. **처음부터 생성합니다.** 근거가 가장 약한 옵션이며, 사용 사례가 단순하거나 대략적인 초기 커버리지만 필요한 경우가 아니면 권장하지 않습니다.

## 합성할 수 있는 것

`deepeval`은 서로 관련된 두 가지 합성 데이터 워크플로를 지원합니다.

- **골든 생성:** [골든 합성기](golden-synthesizer.md)를 사용해 평가 데이터셋에 쓸 단일 턴 또는 대화형 골든을 만듭니다.
- **턴 시뮬레이션:** [대화 시뮬레이터](conversation-simulator.md)를 사용해 시뮬레이션한 사용자와 챗봇이 현실적으로 주고받는 턴을 생성합니다.

### 골든 생성하기

골든은 테스트하려는 내용을 정의합니다. 일반적인 LLM 상호작용을 위한 단일 턴 예시일 수도 있고, 멀티턴 시나리오와 예상 결과를 정의하는 대화형 골든일 수도 있습니다.

```python
from deepeval.synthesizer import Synthesizer

synthesizer = Synthesizer()
goldens = synthesizer.generate_goldens_from_docs(
    document_paths=["support_docs.md"],
    include_expected_output=True,
)
```

멀티턴 사용 사례에서는 대신 대화형 골든을 생성합니다.

```python
from deepeval.synthesizer import Synthesizer

synthesizer = Synthesizer()
conversational_goldens = synthesizer.generate_conversational_goldens_from_docs(
    document_paths=["support_docs.md"],
    include_expected_outcome=True,
)
```

[골든 합성기](golden-synthesizer.md) 문서에서 더 알아보세요.

### 턴 시뮬레이션하기

턴 시뮬레이션은 멀티턴 사용 사례에만 해당합니다. 골든 생성 다음에 이루어지며, 먼저 시나리오와 예상 결과가 있는 대화형 골든을 만든 다음 대화 시뮬레이터를 사용해 실제로 주고받는 턴을 만들어 냅니다.

```python
from deepeval.simulator import ConversationSimulator

simulator = ConversationSimulator(model_callback=model_callback)
test_cases = simulator.simulate(
    conversational_goldens=conversational_goldens,
    max_user_simulations=10,
)
```

[대화 시뮬레이터](conversation-simulator.md) 문서에서 더 알아보세요.

단일 턴 사용 사례에서는 생성된 골든만으로 충분할 수 있습니다. 멀티턴 사용 사례에서는 대개 둘 다 필요합니다. 골든 합성기로 시나리오와 예상 결과를 정의한 다음, 대화 시뮬레이터로 평가할 실제 턴을 생성합니다.

## 다음 단계

골든으로 무엇을 테스트할지 정의하는 것부터 시작한 다음, 현실적인 멀티턴 대화가 필요할 때 턴 시뮬레이션을 추가하세요.

  - [**골든 합성기**](golden-synthesizer.md): 문서, 컨텍스트, 기존 골든에서 또는 처음부터 단일 턴 또는 대화형 골든을 생성합니다.

  - [**대화 시뮬레이터**](conversation-simulator.md): 대화형 골든과 챗봇 콜백으로 멀티턴 대화를 시뮬레이션합니다.

## 자주 묻는 질문

??? question "언제 합성 데이터를 사용해야 하나요?"
    실제 예시가 부족할 때 출발점으로 절제해서 사용하세요. 실제 데이터를 대체하는 것이 아니라 보완해야 합니다. 선별된 데이터셋을 먼저, 그다음 운영 트래픽을 우선하고, 그다음에야 합성 생성을 사용하세요.

??? question "골든을 생성하기에 가장 좋은 출처는 무엇인가요?"
    골든이 지식 베이스에 근거하므로 [문서](synthesizer-generate-from-docs.md)가 가장 강력한 기본 선택이고, 그다음은 [기존 골든](synthesizer-generate-from-goldens.md)입니다. [처음부터](synthesizer-generate-from-scratch.md) 생성하는 방식은 근거가 가장 약하므로 단순한 사례나 대략적인 커버리지에만 사용하세요.

??? question "멀티턴 챗봇용 데이터는 어떻게 생성하나요?"
    대화형 골든을 생성해(예: `generate_conversational_goldens_from_docs`) 시나리오와 예상 결과를 정의한 다음, 이를 [대화 시뮬레이터](conversation-simulator.md)에 전달해 실제 턴을 만들어 냅니다.

??? question "생성된 골든을 검토해야 하나요?"
    네. 중요도가 높은 경우에는 생성된 골든을 정답으로 취급하기 전에 검토하고, 편집하고, 보강하세요. 다시는 보지 않을 골든을 생성하지 마세요.

??? question "합성 데이터를 생성할 때 어떤 모델이든 사용할 수 있나요?"
    네. `model` 매개변수는 OpenAI의 모든 GPT 모델을 이름으로 받거나, `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM](metrics-introduction.md#configure-llm-judges)(Anthropic, Gemini, Ollama, 로컬 모델 등)을 받습니다. 명시적으로 설정하지 않으면 필터링의 `critic_model`로도 재사용됩니다.

??? question "운영 추적을 평가 데이터셋으로 어떻게 바꾸나요?"
    실패한 추적을 잡아내 데이터셋으로 바꾸세요. [Confident AI](https://www.confident-ai.com/products/llm-observability)에서는 실패한 운영 추적이 실패 모드로 묶여 적절한 주석자(엔지니어, QA, 도메인 전문가, PM)에게 전달되고, 주석자가 이를 다음 평가에 쓸 골든으로 바꿉니다.
