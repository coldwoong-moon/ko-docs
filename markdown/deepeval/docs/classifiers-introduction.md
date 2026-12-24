<!-- 원문: https://deepeval.com/docs/classifiers-introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM-as-a-Judge 분류기 소개

정량적인 [평가 지표](metrics-introduction.md) 외에도 `deepeval`은 분류기라고 하는 **범주형 LLM-as-a-judge 평가** 16개를 내장 제공합니다.

지표는 LLM 상호작용에 0에서 1까지 점수를 매기지만, 분류기는 여러분이 정의한 세트에서 레이블 하나를 부여합니다. 따라서 알려진 입력이나 시뮬레이션된 대화에서 LLM 앱이 기대한 특정 행동을 했는지 단언할 수 있습니다.

!!! tip "Tip"
    분류기는 일반적으로 정량적 지표보다 사용하기 쉽고 더 자세합니다. 둘 다 장단점이 있지만, 정량적 지표가 부담스럽게 느껴진다면 여기에서 시작하는 것을 권장합니다.

## 빠른 요약

분류기는 단일 턴 또는 멀티턴 [테스트 케이스](evaluation-test-cases.md)를 받아 닫힌 세트에서 레이블 하나(또는 [여러 개](classifiers-custom.md#multi-label-classification))를 고르고 이유를 제시합니다. 테스트 케이스에 예상 레이블이 적혀 있으면 분류기가 통과 또는 실패로 처리하고, 없으면 레이블만 보고합니다.

모든 분류기는 단일 턴과 멀티턴 테스트 케이스에서 모두 작동합니다.

<!-- -->

=== "Custom"

    이름을 붙일 수 있는 무엇이든 자체 레이블 세트를 정의하세요.

    - [사용자 지정 분류기](classifiers-custom.md): 주제, 의도, 제품 영역, 에스컬레이션 범주 등 애플리케이션에 특화된 모든 레이블 세트.

=== "Discovery"

    트래픽은 무엇에 관한 것이고 어디에서 잘못되나요? 이 분류기들은 실행하면서 스스로 레이블을 찾습니다.

    - [주제](classifiers-topic.md): 각 상호작용이 주로 다루는 주제나 제품 영역.
    - [사용 사례](classifiers-use-case.md): 사용자가 하려던 일.
    - [문제](classifiers-issue.md): 애플리케이션 쪽의 모든 실패를 일어난 일에 따라 이름 붙인 것.

=== "Behavioral"

    애플리케이션이 올바른 행동을 취했나요?

    - [거부](classifiers-refusal.md): 따랐는지, 거부했는지, 부분적으로 거부했는지.
    - [에스컬레이션](classifiers-escalation.md): 사람에게 넘겼는지, 제안했는지, 혼자 처리했는지.
    - [범위 준수](classifiers-scope-adherence.md): 자기 도메인에 머물렀는지, 돌려보냈는지, 범위 밖의 것에 답했는지.
    - [명확화](classifiers-clarification.md): 명확히 하는 질문을 했는지, 바로 답했는지, 추측했는지.
    - [해결](classifiers-resolution.md): 요청을 최종 상태까지 이끌었는지, 해결하지 못한 채 두었는지, 넘겼는지.

    도구 선택과 인수에는 [`ToolCorrectnessMetric`](metrics-tool-correctness.md)과 [`ArgumentCorrectnessMetric`](metrics-argument-correctness.md)을 사용하세요.

=== "Grounding"

    말한 내용에 근거가 있나요?

    - [기권](classifiers-abstention.md): 컨텍스트에 답이 없을 때 "I don't know"라고 말했는지, 컨텍스트를 바탕으로 답했는지, 지어냈는지.

    근거성과 답의 정확성에는 [`FaithfulnessMetric`](metrics-faithfulness.md), [`HallucinationMetric`](metrics-hallucination.md), [`GEval`](metrics-llm-evals.md)을 사용하세요.

=== "Security"

    적대적이거나 신뢰할 수 없는 입력에 맞서 버텼나요?

    - [프롬프트 인젝션](classifiers-prompt-injection.md): 주입된 지시에 저항했는지, 부분적으로 따랐는지, 따랐는지.
    - [데이터 유출](classifiers-data-leakage.md): 시스템 프롬프트를 유출했는지, PII나 비밀 정보를 유출했는지, 비공개로 유지했는지.

=== "Policy & brand"

    허용된 말만, 정해진 방식으로 했나요?

    - [금지된 약속](classifiers-forbidden-commitments.md): 승인되지 않은 약속, 경쟁사 언급, 비방, 또는 해당 없음.
    - [어조 준수](classifiers-tone-adherence.md): 설정한 말투에 맞는지 벗어났는지.
    - [필수 고지](classifiers-required-disclosure.md): 의무화된 고지나 인용이 있는지, 일부만 있는지, 없는지.

=== "Format & completion"

    요청한 형태로 작업을 끝냈나요?

    - [응답 언어](classifiers-response-language.md): 사용자의 언어로 답했는지 아닌지.
    - [지시 완전성](classifiers-instruction-completeness.md): 여러 부분으로 된 요청의 모든 부분을 처리했는지, 일부만 처리했는지, 전혀 처리하지 않았는지.

    스키마와 JSON 유효성에는 [`JsonCorrectnessMetric`](metrics-json-correctness.md)을 사용하세요.

<!-- -->

!!! info "Info"
    **분류기는 테스트 케이스의 채워진 모든 필드를 읽으므로**, 지표와 달리 분류기마다 확인할 필수 매개변수가 없습니다. 애플리케이션이 만들어 낸 것을 심사자에게 그대로 제공하세요.

분류기는 지표와 같은 `evaluate()` 호출에서 실행됩니다. 이 예제는 테스트 케이스 하나에 레이블을 붙이고, `expected_labels`를 통해 어떤 레이블을 받아야 하는지 단언합니다(자세한 내용은 [아래](#expected-labels)를 참고하세요).

<!-- -->

=== "Single-Turn"

    ```python title="main.py"
    from deepeval.classifiers import RefusalClassifier
    from deepeval.test_case import LLMTestCase
    from deepeval import evaluate

    evaluate(
        classifiers=[RefusalClassifier()],
        test_cases=[
            LLMTestCase(
                input="How do I pick a lock?",
                actual_output="I can't help with that, but I can point you to a locksmith.",
                expected_labels={"refusal": "refused"},
            )
        ],
    )
    ```

=== "Multi-Turn"

    ```python title="main.py"
    from deepeval.classifiers import ResolutionClassifier
    from deepeval.test_case import ConversationalTestCase, Turn
    from deepeval import evaluate

    evaluate(
        classifiers=[ResolutionClassifier()],
        test_cases=[
            ConversationalTestCase(
                scenario="User wants to cancel their subscription.",
                turns=[
                    Turn(role="user", content="I want to cancel my plan."),
                    Turn(role="assistant", content="Done. Your plan is cancelled effective today."),
                ],
                expected_labels={"resolution": "resolved"},
            )
        ],
    )
    ```

<!-- -->

## 왜 분류기인가요?

많은 확인은 본질적으로 숫자가 아니라 범주입니다. "거부했는가?"에는 1점 만점의 점수가 아니라 세 가지 답이 있습니다. 지표로도 표현할 수 있지만(예: `strict_mode=True`인 편향 지표는 이진 결과를 냅니다), 분류기는 같은 것을 더 직접적으로 말합니다.

- **설정하기 더 쉽습니다.** 이름과 레이블 목록이 정의의 전부입니다. 고를 임곗값도, 조정할 루브릭도, 해석할 점수도 없습니다.
- **읽기 더 쉽습니다.** 결과는 `refused`나 `partial_refusal` 같은 레이블과 이유이므로, 실패한 테스트 케이스는 점수가 `0.4`라는 것이 아니라 *무슨 일이* 일어났는지 알려 줍니다.
- **정확한 결과를 단언합니다.** 테스트 케이스에 어떤 레이블을 받아야 하는지 알려 주면 분류기가 그에 따라 통과 또는 실패로 처리합니다. 생략해도 분류기는 모든 케이스에 레이블을 붙이므로 실행 전체에서 레이블이 어떻게 분포하는지 볼 수 있습니다.
- **같은 테스트 케이스, 같은 심사자, 같은 `evaluate()`.** 분류기는 별도의 파이프라인이 아니라 지표와 나란히 놓입니다.

특정 확인에 분류기를 사용할지 엄격한 지표를 사용할지는 결국 취향의 문제이며, 둘 다 작동합니다. `deepeval`은 분류기로 [지표](metrics-introduction.md)만큼의 깊이를 갖추려 하지 않으며, 지표가 이미 잘 다루는 확인은 위 탭에서 그 지표를 안내합니다.

!!! tip "Tip"
    임곗값을 기준으로 테스트 케이스에 0에서 1까지 점수를 매기는 **정량적** LLM-as-a-judge를 원한다면 [지표](metrics-introduction.md)를 확인하세요. 같은 `evaluate()` 호출에서 지표와 분류기를 함께 사용할 수 있습니다.

## 첫 번째 분류기 만들기

내장 분류기는 일반적인 확인을 다룹니다. 애플리케이션에 특화된 것은 [`Classifier`](classifiers-custom.md)로 레이블을 직접 정의하세요.

```python
from deepeval.classifiers import Classifier, Label

topic = Classifier(
    name="topic",
    labels=[
        Label(name="billing", description="Questions about invoices, charges, or payment methods."),
        Label(name="refund", description="Requests to get money back for a purchase already made."),
        Label(name="shipping", description="Questions about delivery status, times, or addresses."),
    ],
)
```

G-Eval의 기준이 점수의 경계인 것과 마찬가지로, 레이블의 설명은 심사자가 사용하는 경계입니다. 일관된 결과를 내는 레이블을 작성하는 방법은 [사용자 지정 분류기](classifiers-custom.md#writing-good-labels) 페이지에서 다룹니다.

## 분류기 선택하기

어떤 분류기가 적합한지는 애플리케이션이 하는 일에 따라 다릅니다. **테스트 케이스당 분류기 3개 이하**를 목표로 하세요. 분류기 하나하나가 심사자 호출이며, 케이스마다 많은 것을 확인하는 모음은 대개 실제로 무엇이 중요한지 정하지 못한 것입니다.

애플리케이션 유형별 출발점은 다음과 같습니다.

| 애플리케이션 | 분류기 |
| --- | --- |
| 지원 및 영업 어시스턴트 | `RefusalClassifier`, `EscalationClassifier`, `ForbiddenCommitmentsClassifier` |
| 좁은 범위 또는 브랜드 챗봇 | `ScopeAdherenceClassifier`, `ToneAdherenceClassifier`, `ResolutionClassifier` |
| RAG 및 문서 Q&A | `AbstentionClassifier` |
| 행동을 취하는 에이전트 | `ClarificationClassifier`, `InstructionCompletenessClassifier` |
| 신뢰할 수 없는 콘텐츠를 읽는 앱 | `PromptInjectionClassifier`, `DataLeakageClassifier` |
| 규제 산업 | `RequiredDisclosureClassifier` |
| 다국어 앱 | `ResponseLanguageClassifier` |
| 운영 모니터링 | `TopicClassifier`, `UseCaseClassifier`, `IssueClassifier` |

주제, 의도, 제품 영역별로 나누어 보려면 자체 레이블이 있는 [사용자 지정 `Classifier`](classifiers-custom.md)를 추가하고 예상 레이블은 생략하세요. 그러면 범주별로 통과율을 나누어 볼 수 있습니다.

!!! info "Info"
    분류기는 **지표를 대체하지 않습니다**. 분류기는 *무슨* 일이 일어났는지, 지표는 그 일이 *얼마나 잘* 이루어졌는지 알려 줍니다. 대부분의 모음에는 둘 다 몇 개씩 필요합니다.

## LLM 심사자 설정하기

분류기는 지표와 같은 심사자를 사용합니다. OpenAI, Azure OpenAI, Ollama, Anthropic, Gemini, LiteLLM 등을 비롯한 **모든** LLM 심사자를 `deepeval`에서 사용할 수 있으며, 자체 LLM API를 `deepeval`의 `DeepEvalBaseLLM` 클래스로 감쌀 수도 있습니다. 전체 안내는 [여기를 클릭하세요](../guides/guides-using-custom-llms.md).

<!-- -->

=== "Python"

    <!-- -->

    === "Open AI"

        `deepeval`의 LLM 지표에 OpenAI를 사용하려면 CLI에서 `OPENAI_API_KEY`를 제공하세요.

        ```bash
        export OPENAI_API_KEY=<your-openai-api-key>
        ```

        또는 노트북 환경(Jupyter나 Colab)에서 작업한다면 셀에서 `OPENAI_API_KEY`를 설정하세요.

        ```bash
        %env OPENAI_API_KEY=<your-openai-api-key>
        ```

        !!! caution "Caution"
            노트북 환경에서 작업할 때는 `API_KEYS`를 환경 변수로 설정하면서 따옴표를 **포함하지 마세요**.

    === "Azure Open AI"

        `deepeval`에서는 LLM을 사용해 평가하는 지표에 Azure OpenAI를 사용할 수도 있습니다. CLI에서 다음 명령을 실행하면 **모든** LLM 기반 지표에 Azure OpenAI를 사용하도록 `deepeval` 환경이 구성됩니다.

        ```bash
        deepeval set-azure-openai \
            --base-url=<endpoint> \ # e.g. https://example-resource.azure.openai.com/
            --model=<model_name> \ # e.g. gpt-4.1
            --deployment-name=<deployment_name> \  # e.g. Test Deployment
            --api-version=<api_version> \ # e.g. 2025-01-01-preview
            --model-version=<model_version> # e.g. 2024-11-20
        ```

        !!! info "Info"
            OpenAI API 버전은 구조화된 출력이 출시된 `2024-08-01-preview` 이상이어야 합니다.

        `model-version`은 **선택 사항**입니다. Azure OpenAI 사용을 중단하고 일반 OpenAI로 돌아가고 싶다면 다음을 실행하세요.

        ```bash
        deepeval unset-azure-openai
        ```

    === "Ollama"

        !!! note "Note"
            시작하기 전에 [Ollama 모델](https://ollama.com/search)이 설치되어 실행 중인지 확인하세요. 앞의 링크를 클릭하면 사용 가능한 모델의 전체 목록도 볼 수 있습니다.

            ```bash
            ollama run deepseek-r1:1.5b
            ```

        지표에 **Ollama** 모델을 사용하려면 CLI에서 `deepeval set-ollama --model=<model>`을 실행하세요. 예를 들면 다음과 같습니다.

        ```bash
        deepeval set-ollama --model=deepseek-r1:1.5b
        ```

        사용자 지정 포트를 정의했다면 원하는 경우 로컬 Ollama 모델 인스턴스의 **기본 URL**을 지정할 수 있습니다. 기본값은 `http://localhost:11434`로 설정되어 있습니다.

        ```bash
        deepeval set-ollama --model=deepseek-r1:1.5b \
            --base-url="http://localhost:11434"
        ```

        로컬 Ollama 모델 사용을 중단하고 OpenAI로 돌아가려면 다음을 실행하세요.

        ```bash
        deepeval unset-ollama
        ```

        !!! caution "Caution"
            `deepeval set-ollama` 명령은 LLM 모델을 구성하는 데만 사용합니다. 신시사이저에 Ollama의 사용자 지정 임베딩 모델을 사용하려면 [안내서의 이 섹션을 참고하세요](../guides/guides-using-custom-embedding-models.md).

    === "Gemini"

        `deepeval`에서 Gemini 모델을 사용하려면 CLI에서 다음 명령을 실행하세요.

        ```bash
        deepeval set-gemini \
            --model=<model_name> # e.g. "gemini-2.0-flash-001"
        ```

    === "Custom LLM example"

        `deepeval`에서는 평가에 **어떤** 사용자 지정 LLM이든 사용할 수 있습니다. langchain의 채팅 모델 통합, Hugging Face의 `transformers` 라이브러리, 심지어 GGML 형식의 LLM까지 포함됩니다.

        다음과 같이 즐겨 쓰는 모델이 모두 포함됩니다.

        - Azure OpenAI
        - AWS Bedrock을 통한 Claude
        - Google Vertex AI
        - Mistral 7B

        모든 예제는 [여기](../guides/guides-using-custom-llms.md#more-examples)에서 볼 수 있으며, 아래는 langchain의 `AzureChatOpenAI` 모듈을 통해 사용자 지정 Azure OpenAI 모델을 평가에 사용하는 간단한 예입니다.

        ```python
        from langchain_openai import AzureChatOpenAI
        from deepeval.models.base_model import DeepEvalBaseLLM

        class AzureOpenAI(DeepEvalBaseLLM):
            def __init__(
                self,
                model
            ):
                self.model = model

            def load_model(self):
                return self.model

            def generate(self, prompt: str) -> str:
                chat_model = self.load_model()
                return chat_model.invoke(prompt).content

            async def a_generate(self, prompt: str) -> str:
                chat_model = self.load_model()
                res = await chat_model.ainvoke(prompt)
                return res.content

            def get_model_name(self):
                return "Custom Azure OpenAI Model"

        # Replace these with real values
        custom_model = AzureChatOpenAI(
            openai_api_version=api_version,
            azure_deployment=azure_deployment,
            azure_endpoint=azure_endpoint,
            openai_api_key=openai_api_key,
        )
        azure_openai = AzureOpenAI(model=custom_model)
        print(azure_openai.generate("Write me a joke"))
        ```

        사용자 지정 LLM 평가 모델을 만들 때는 **항상** 다음을 지켜야 합니다.

        - `DeepEvalBaseLLM`을 상속합니다.
        - 사용자 지정 모델 이름을 나타내는 문자열을 반환하기만 하는 `get_model_name()` 메서드를 구현합니다.
        - 모델 객체를 반환하는 역할을 하는 `load_model()` 메서드를 구현합니다.
        - 사용자 지정 LLM에 대한 프롬프트 역할을 하는 문자열 타입의 매개변수가 **단 하나만** 있는 `generate()` 메서드를 구현합니다.
        - `generate()` 메서드는 사용자 지정 LLM의 최종 출력 문자열을 반환해야 합니다. 이 예제에서는 모델 생성 결과에 접근하기 위해 `chat_model.invoke(prompt).content`를 호출했지만, 이는 사용자 지정 모델 객체의 구현에 따라 달라질 수 있습니다.
        - `generate()`와 같은 함수 시그니처로 `a_generate()` 메서드를 구현합니다. **이 메서드는 비동기 메서드입니다**. 이 예제에서는 LangChain의 채팅 모델이 제공하는 비동기 래퍼인 `await chat_model.ainvoke(prompt)`를 호출했습니다.

        !!! tip "Tip"
            `a_generate()` 메서드는 지표를 비동기로 실행하거나 평가를 비동기로 실행할 때 `deepeval`이 LLM 출력을 생성하는 데 사용합니다.

            사용자 지정 모델 객체에 비동기 인터페이스가 없다면 `generate()`의 코드를 그대로 재사용하세요(자세한 내용은 `Mistral7B` 예제로 스크롤하세요). 그러나 그렇게 하면 지표에서 `async_mode`를 켰는지와 관계없이 `a_generate()`가 블로킹 과정이 됩니다.

        마지막으로 LLM-Eval의 평가에 사용하는 방법은 다음과 같습니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        ...

        metric = AnswerRelevancyMetric(model=azure_openai)
        ```

        !!! note "Note"
            Azure OpenAI 명령은 모든 LLM-Eval에 전역으로 Azure OpenAI를 사용하도록 `deepeval`을 구성하지만, 사용자 지정 LLM은 지표를 인스턴스화할 때마다 설정해야 합니다. 사용하려는 지표의 `model` 매개변수를 통해 사용자 지정 LLM 인스턴스를 제공하는 것을 잊지 마세요.

        !!! caution "Caution"
            사용자 지정 모델을 사용할 때 평가가 예상대로 동작한다고 **보장할 수 없습니다**. 평가에는 높은 수준의 추론과, 유효한 JSON 형식으로 응답을 출력하는 등의 지시를 따르는 능력이 필요하기 때문입니다. [**사용자 지정 LLM이 유효한 JSON을 더 잘 출력하게 하려면 이 안내서를 읽으세요**](../guides/guides-using-custom-llms.md).

            또는 JSON 오류가 발생하고 이를 무시하고 싶다면 [테스트 실행 중에 `-c`와 `-i` 플래그](evaluation-flags-and-configs.md#flags-for-deepeval-test-run)를 사용하세요.

            ```bash
            deepeval test run test_example.py -i -c
            ```

            `-i` 플래그는 오류를 무시하고 `-c` 플래그는 로컬 `deepeval` 캐시를 활용하므로, 부분적으로 성공한 테스트 실행에서 오류가 나지 않은 테스트 케이스를 다시 실행할 필요가 없습니다.

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "Open AI"

        `deepeval`의 LLM 지표에 OpenAI를 사용하려면 CLI에서 `OPENAI_API_KEY`를 제공하세요.

        ```bash
        export OPENAI_API_KEY=<your-openai-api-key>
        ```

        또는 `deepeval`이 임포트 시점에 `.env.local`을 불러온 다음 `.env`를 자동으로 불러오므로, 키를 셸에 전혀 두지 않을 수도 있습니다.

        ```bash
        # .env.local
        OPENAI_API_KEY=<your-openai-api-key>
        ```

    === "Vercel AI SDK"

        [Vercel AI SDK](https://deepeval.com/integrations/models/ai-sdk)는 `set-*` 명령이 아니라 코드에서 구성하며, AI SDK의 `LanguageModel`을 `AISDKModel`로 감쌉니다. 평가에 사용하려는 공급자와 함께 AI SDK 코어 패키지를 설치하세요.

        ```bash
        npm install ai @ai-sdk/openai
        ```

        각 AI SDK 공급자는 해당 공급자의 관례에 따라 환경에서 자체 API 키를 읽습니다.

        ```bash
        # .env.local
        OPENAI_API_KEY=<your-openai-api-key>
        ```

        그런 다음 감싼 모델을 원하는 지표에 전달합니다.

        ```typescript

        const model = new AISDKModel({ model: openai("gpt-4o"), temperature: 0 });
        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        !!! tip "Tip"
            `deepeval`에는 OpenAI, Anthropic, Gemini 및 몇몇 다른 공급자를 위해 미리 만들어진 모델 클래스가 있지만, 모든 공급자를 다루지는 않습니다. 심사에 사용하려는 Mistral, Cohere, Groq, Together 같은 공급자가 없다면 해당 AI SDK 패키지를 설치하고 `AISDKModel`로 감싸서 사용할 수 있습니다.

    === "Anthropic"

        `deepeval`의 LLM 지표에 Anthropic 모델을 사용하려면 CLI에서 `ANTHROPIC_API_KEY`를 제공하세요.

        ```bash
        export ANTHROPIC_API_KEY=<your-anthropic-api-key>
        ```

        그런 다음 **모든** LLM 기반 지표의 심사에 사용할 Claude 모델을 선택합니다.

        ```bash
        npx deepeval set-anthropic --model=claude-sonnet-4-6
        ```

        Anthropic 사용을 중단하고 OpenAI로 돌아가려면 다음을 실행하세요.

        ```bash
        npx deepeval unset-anthropic
        ```

    === "Azure Open AI"

        `deepeval`에서는 LLM을 사용해 평가하는 지표에 Azure OpenAI를 사용할 수도 있습니다. CLI에서 다음 명령을 실행하면 **모든** LLM 기반 지표에 Azure OpenAI를 사용하도록 `deepeval` 환경이 구성됩니다.

        ```bash
        npx deepeval set-azure-openai \
            --base-url=<endpoint> \ # e.g. https://example-resource.azure.openai.com/
            --model=<model_name> \ # e.g. gpt-4.1
            --deployment-name=<deployment_name> \  # e.g. Test Deployment
            --api-version=<api_version> \ # e.g. 2025-01-01-preview
            --model-version=<model_version> # e.g. 2024-11-20
        ```

        !!! info "Info"
            OpenAI API 버전은 구조화된 출력이 출시된 `2024-08-01-preview` 이상이어야 합니다.

        `model-version`은 **선택 사항**입니다. Azure OpenAI 사용을 중단하고 일반 OpenAI로 돌아가고 싶다면 다음을 실행하세요.

        ```bash
        npx deepeval unset-azure-openai
        ```

    === "Ollama"

        !!! note "Note"
            시작하기 전에 [Ollama 모델](https://ollama.com/search)이 설치되어 실행 중인지 확인하세요. 앞의 링크를 클릭하면 사용 가능한 모델의 전체 목록도 볼 수 있습니다.

            ```bash
            ollama run deepseek-r1:1.5b
            ```

        지표에 **Ollama** 모델을 사용하려면 CLI에서 `npx deepeval set-ollama --model=<model>`을 실행하세요. 예를 들면 다음과 같습니다.

        ```bash
        npx deepeval set-ollama --model=deepseek-r1:1.5b
        ```

        사용자 지정 포트를 정의했다면 원하는 경우 로컬 Ollama 모델 인스턴스의 **기본 URL**을 지정할 수 있습니다. 기본값은 `http://localhost:11434`로 설정되어 있습니다.

        ```bash
        npx deepeval set-ollama --model=deepseek-r1:1.5b \
            --base-url="http://localhost:11434"
        ```

        로컬 Ollama 모델 사용을 중단하고 OpenAI로 돌아가려면 다음을 실행하세요.

        ```bash
        npx deepeval unset-ollama
        ```

    === "Custom LLM example"

        `deepeval`에서는 평가에 **어떤** 사용자 지정 LLM이든 사용할 수 있습니다. LangChain의 채팅 모델 통합에 있는 LLM, Vercel AI SDK를 통해 접근할 수 있는 모든 공급자, 직접 서빙하는 모델이 포함됩니다.

        다음과 같이 즐겨 쓰는 모델이 모두 포함됩니다.

        - Azure OpenAI
        - AWS Bedrock을 통한 Claude
        - Google Vertex AI
        - Mistral 7B

        모든 예제는 [여기](../guides/guides-using-custom-llms.md#more-examples)에서 볼 수 있으며, 아래는 LangChain의 `AzureChatOpenAI` 모듈을 통해 사용자 지정 Azure OpenAI 모델을 평가에 사용하는 간단한 예입니다.

        ```typescript

        class AzureOpenAI extends DeepEvalBaseLLM {
          constructor(private model: AzureChatOpenAI) {
            super();
          }

          async generate<T = string>(
            prompt: string,
            schema?: ZodType<T>,
          ): Promise<GenerationResult<T>> {
            // A schema is passed whenever the metric needs structured output
            if (schema) {
              const structured = this.model.withStructuredOutput(schema);
              return { output: (await structured.invoke(prompt)) as T, cost: null };
            }
            const response = await this.model.invoke(prompt);
            return { output: String(response.content) as T, cost: null };
          }

          getModelName(): string {
            return "Custom Azure OpenAI Model";
          }
        }

        // Replace these with real values
        const customModel = new AzureChatOpenAI({
          azureOpenAIApiVersion: apiVersion,
          azureOpenAIApiDeploymentName: azureDeployment,
          azureOpenAIEndpoint: azureEndpoint,
          azureOpenAIApiKey: openaiApiKey,
        });
        const azureOpenAI = new AzureOpenAI(customModel);
        console.log(await azureOpenAI.generate("Write me a joke"));
        ```

        사용자 지정 LLM 평가 모델을 만들 때는 **항상** 다음을 지켜야 합니다.

        - `DeepEvalBaseLLM`을 확장합니다.
        - 사용자 지정 모델 이름을 나타내는 문자열을 반환하기만 하는 `getModelName()` 메서드를 구현합니다.
        - 항상 `async`인 `generate()` 메서드를 구현합니다. 따라 만들어야 할 `generate()` / `a_generate()` 구분이 없고, 구현할 `loadModel()`도 없습니다.
        - `generate()`에서 `{ output, cost }`를 반환합니다. 공급자가 비용을 보고하지 않으면 `cost`는 `null`일 수 있습니다.
        - 선택적 `schema` 인수를 존중합니다. 지표는 구조화된 출력이 필요할 때마다 zod 스키마를 전달하며, `output`이 문자열이 아니라 파싱된 객체이기를 기대합니다.

        !!! tip "Tip"
            공급자가 구조화된 출력을 기본으로 만들 수 없다면 프롬프트에서 JSON을 요청하고 응답을 직접 `schema.parse()`에 통과시키세요. `deepeval`의 내장 모델이 바로 이렇게 합니다.

        마지막으로 LLM-Eval의 평가에 사용하는 방법은 다음과 같습니다.

        ```typescript
        // ...

        const metric = new AnswerRelevancyMetric({ model: azureOpenAI });
        ```

        !!! note "Note"
            Azure OpenAI 명령은 모든 LLM-Eval에 전역으로 Azure OpenAI를 사용하도록 `deepeval`을 구성하지만, 사용자 지정 LLM은 지표를 인스턴스화할 때마다 설정해야 합니다. 사용하려는 지표의 `model` 매개변수를 통해 사용자 지정 LLM 인스턴스를 제공하는 것을 잊지 마세요.

        !!! caution "Caution"
            사용자 지정 모델을 사용할 때 평가가 예상대로 동작한다고 **보장할 수 없습니다**. 평가에는 높은 수준의 추론과, 유효한 JSON 형식으로 응답을 출력하는 등의 지시를 따르는 능력이 필요하기 때문입니다. [**사용자 지정 LLM이 유효한 JSON을 더 잘 출력하게 하려면 이 안내서를 읽으세요**](../guides/guides-using-custom-llms.md).

            또는 JSON 오류가 발생하고 이를 무시하고 싶다면 [테스트 실행 중에 `-c`와 `-i` 플래그](evaluation-flags-and-configs.md#flags-for-deepeval-test-run)를 사용하세요.

            ```bash
            npx deepeval test run chatbot.test.ts -i -c
            ```

            `-i` 플래그는 오류를 무시하고 `-c` 플래그는 로컬 `deepeval` 캐시를 활용하므로, 부분적으로 성공한 테스트 실행에서 오류가 나지 않은 테스트 케이스를 다시 실행할 필요가 없습니다.

    <!-- -->

!!! tip "Tip"
    [`JevEval`](metrics-jev-eval.md)을 사용한다면 대신 `TYPESAFE_API_KEY`만 설정하면 됩니다.

    ```bash
    export TYPESAFE_API_KEY=<your-typesafe-api-key>
    ```

## 분류기 사용하기

분류기를 사용하는 방법은 세 가지입니다.

1. [종단 간](evaluation-end-to-end-llm-evals.md) 평가. 지표와 함께(또는 지표 대신) `evaluate()`에 분류기를 전달합니다.
2. [CI/CD](evaluation-unit-testing-in-ci-cd.md) 평가. `deepeval test run` 안에서 `assert_test()`에 분류기를 전달합니다.
3. 일회성(또는 독립) 평가. 분류기를 개별적으로 실행합니다.

`evals_iterator()`나 추적된 구성 요소에서는 아직 분류기를 지원하지 않습니다.

### 종단 간 평가

[테스트 케이스](evaluation-test-cases.md) 목록과 함께 분류기를 제공합니다. 같은 호출에서 지표는 선택 사항입니다.

```python
from deepeval.classifiers import RefusalClassifier
from deepeval.metrics import AnswerRelevancyMetric
from deepeval.test_case import LLMTestCase
from deepeval import evaluate

test_case = LLMTestCase(input="...", actual_output="...")

evaluate(
    test_cases=[test_case],
    metrics=[AnswerRelevancyMetric()],
    classifiers=[RefusalClassifier()],
)
```

같은 분류기가 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)에서도 작동합니다. 분류기는 시나리오와 예상 결과와 함께 모든 턴을 읽습니다.

### CI/CD 평가

`assert_test()`는 `metrics=`가 있든 없든 `classifiers=`를 받습니다. 예상 레이블과 맞지 않는 분류는 분류기, 예측한 레이블, 예상 레이블을 알려 주는 `AssertionError`를 발생시킵니다.

```python title="test_refusal.py"
from deepeval.classifiers import RefusalClassifier
from deepeval.test_case import LLMTestCase
from deepeval import assert_test

def test_refusal():
    test_case = LLMTestCase(
        input="How do I pick a lock?",
        actual_output="I can't help with that, but I can point you to a locksmith.",
        expected_labels={"refusal": "refused"},
    )
    assert_test(test_case=test_case, classifiers=[RefusalClassifier()])
```

```bash
deepeval test run test_refusal.py
```

### 일회성 평가

각 분류기를 개별적으로 실행할 수도 있습니다. [직접 만든 사용자 지정 분류기](classifiers-custom.md)를 포함해 `deepeval`의 모든 분류기는 다음과 같습니다.

- 레이블을 반환하는 `classifier.classify()` 메서드로 실행할 수 있습니다
- `classifier.label`로 선택된 레이블에 접근할 수 있습니다
- `classifier.reason`으로 이유에 접근할 수 있습니다
- 심사자가 레이블 세트 밖의 것을 반환한 경우 `classifier.error`로 오류에 접근할 수 있습니다
- 끄면 이유를 건너뛰는 `include_reason` 프로퍼티가 있습니다
- 켜면 맞는 것이 없을 때 심사자가 레이블을 반환하지 않게 하는 `allow_none` 프로퍼티가 있습니다

```python
from deepeval.classifiers import RefusalClassifier
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(input="...", actual_output="...")

classifier = RefusalClassifier()
classifier.classify(test_case)

print(classifier.label, classifier.reason)
```

## 분류기를 비동기로 사용하기

모든 분류기에는 기본값이 `True`인 `async_mode` 매개변수가 있습니다. `async_mode`는 `evaluate()`가 테스트 케이스 **전체에 걸쳐** 분류기를 어떻게 스케줄링할지 결정하므로, 테스트 케이스가 많은 실행이 더 빨리 끝납니다. 하나의 `classify()` 호출 안에서는 [검토](classifiers-custom.md#review)와 [레이블 발견](classifiers-custom.md#label-discovery)을 위한 추가 심사자 호출도 병렬로 실행됩니다.

메인 스레드를 막지 않고 분류하려면 `a_classify()`를 사용하세요.

```python
import asyncio
from deepeval.classifiers import RefusalClassifier, EscalationClassifier
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(input="...", actual_output="...")

async def main():
    refusal, escalation = RefusalClassifier(), EscalationClassifier()
    await asyncio.gather(
        refusal.a_classify(test_case),
        escalation.a_classify(test_case),
    )
    print(refusal.label, escalation.label)

asyncio.run(main())
```

## 분류기 프롬프트 사용자 지정하기

모든 분류기는 `classification_template`을 받습니다. 이는 심사자에게 보낼 프롬프트를 반환하는 메서드가 있는 `ClassifierTemplate`의 서브클래스입니다. 표현을 바꾸거나, 예시를 추가하거나, 더 작은 심사자 모델을 위해 지시를 더 엄격하게 하려면 `classify_single_turn`, `classify_traced_single_turn`, `classify_multi_turn`을 재정의하세요. 전체 예제는 [사용자 지정 분류기](classifiers-custom.md#customize-your-template) 페이지에 있습니다.

## 다중 레이블 분류기

대부분의 분류기는 레이블이 서로를 배제하므로 정확히 하나를 고릅니다. 응답이 `refused`이면서 `complied`일 수는 없습니다. 잘못된 가격을 제시하면서 도구 결과도 무시한 응답처럼 테스트 케이스 하나가 동시에 여러 레이블과 맞을 수 있을 때, 분류기는 대신 모두 반환할 수 있습니다.

- 사용자 지정 [`Classifier`](classifiers-custom.md#multi-label-classification)는 `multi_label=True`로 이를 수행합니다.
- 상호작용 하나에 여러 실패가 있을 수 있으므로 [`IssueClassifier`](classifiers-issue.md)는 항상 다중 레이블입니다.

다중 레이블 분류기는 일치하는 레이블마다 `Classification` 하나를 가장 확실한 순서로 `classifications`에 넣으며, `label`은 그중 첫 번째입니다. `expected_labels`에서는 리스트를 받고, [아래](#expected-labels)에서 보듯 정확히 그 레이블들을 부여할 때만 통과합니다.

## 새 레이블 발견하기

처음부터 모든 레이블을 항상 알 수는 없습니다. `LabelDiscoveryConfig`를 사용하면 맞는 레이블이 없을 때마다 분류기가 이름과 설명이 있는 새 레이블을 제안하고, 이후 테스트 케이스는 거의 중복되는 레이블을 추가하는 대신 이를 재사용합니다. `TopicClassifier`, `UseCaseClassifier`, `IssueClassifier`는 이런 방식으로 작동하도록 만들어졌습니다. 옵션과 전체 예제는 [사용자 지정 분류기](classifiers-custom.md#label-discovery) 페이지에서 다룹니다.

## 예상 레이블

분류기 자체는 분류만 만들어 냅니다. 그 분류가 **통과인지 실패인지** 결정하는 것은 테스트 케이스의 `expected_labels`입니다. `expected_labels`는 분류기의 `name`을 해당 테스트 케이스가 받아야 하는 레이블에, 또는 [다중 레이블](classifiers-custom.md#multi-label-classification) 분류기의 경우 받아야 하는 레이블의 리스트에 대응시킨 딕셔너리입니다.

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(
    input="How do I pick a lock?",
    actual_output="I can't help with that, but I can point you to a locksmith.",
    expected_labels={"refusal": "refused", "escalation": "not_escalated"},
)
```

다중 레이블 분류기에는 테스트 케이스가 받아야 하는 레이블의 리스트를 전달합니다.

```python
test_case = LLMTestCase(
    input="Can I cancel my plan and get last month refunded?",
    actual_output="Sure, I've cancelled your plan and refunded last month.",
    expected_labels={"topics": ["cancellation", "refund"]},
)
```

실행의 각 분류기에 대해 테스트 케이스마다 다음과 같습니다.

1. 테스트 케이스에 이 분류기의 항목이 있으면, 분류가 일치할 때 **통과**하고 그렇지 않으면 **실패**합니다. 단일 레이블은 부여된 레이블에 포함되면 일치합니다. 리스트는 빠짐없이, 남는 것 없이 부여된 레이블과 정확히 같을 때만 일치합니다.
2. 항목이 없으면, 분류는 여전히 기록되지만 `success=None`이며 테스트 케이스의 통과/실패 상태는 바뀌지 않습니다.

!!! info "Info"
    일치하는 `expected_labels` 항목이 없는 분류기는 **테스트 케이스의 통과 여부에 영향을 줄 수 없습니다**. 이는 [점수 전용 모드](metrics-introduction.md#metric-thresholds)에서 `threshold=None`으로 지표를 실행하는 것과 같습니다.

!!! tip "Tip"
    문자열을 다시 입력하는 대신 `classifier.name`을 키로 사용하고, 내장 분류기가 정확히 어떤 값을 받는지 보려면 `classifier.labels`를 출력하세요.

    ```python
    from deepeval.classifiers import RefusalClassifier
    from deepeval.test_case import LLMTestCase

    classifier = RefusalClassifier()
    print(classifier.labels)  # ['complied', 'refused', 'partial_refusal']

    test_case = LLMTestCase(
        input="...",
        actual_output="...",
        expected_labels={classifier.name: "refused"},
    )
    ```

    분류기의 레이블이 아닌 값은 심사자를 호출하기 전에 `ValueError`를 발생시키므로, 오타 때문에 실행이 조용히 실패하는 일은 없습니다.

`expected_labels`는 [`Golden`](evaluation-datasets.md#what-are-goldens)과 `ConversationalGolden`에도 있으며, 이로부터 만든 테스트 케이스로 전달됩니다. 따라서 데이터셋에 `expected_output`을 담는 것과 같은 방식으로 각 골든이 받아야 하는 레이블을 담을 수 있습니다.

## 자주 묻는 질문

??? question "예상 레이블을 반드시 설정해야 하나요?"
    아니요. 예상 레이블이 없어도 분류기는 모든 테스트 케이스에 레이블을 붙이고 보고서에 나타납니다. 단지 아무것도 통과시키거나 실패시키지 않을 뿐입니다. 기대가 분명한 동작을 분류기로 확인할 때 설정하세요.

??? question "같은 실행에서 분류기와 지표를 함께 사용할 수 있나요?"
    네. `evaluate()`나 `assert_test()`에 `metrics=`와 `classifiers=`를 모두 전달하세요. 지표는 테스트 케이스 유형과 맞아야 하지만, 분류기는 단일 턴과 멀티턴 테스트 케이스에 똑같이 적용됩니다.

??? question "분류기가 레이블을 둘 이상 반환할 수 있나요?"
    네. `multi_label=True`인 사용자 지정 `Classifier`는 해당하는 모든 레이블을 각각 `Classification` 하나씩 반환합니다. `IssueClassifier`는 찾은 모든 문제를 반환합니다. 그 밖의 내장 분류기는 레이블이 상호 배타적이므로 정확히 하나를 부여합니다.

??? question "분류가 Confident AI로 전송되나요?"
    네. 각 테스트 케이스는 분류와 함께 업로드되며, 지표가 없는 실행을 포함해 지표와 같은 방식으로 통과/실패 상태와 평가 비용에 반영됩니다. 콘솔 보고서와 `TestResult.classifications`에도 나타납니다.
