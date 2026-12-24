<!-- 원문: https://deepeval.com/docs/getting-started-llm-arena | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 아레나 평가 빠른 시작

비교 기반 LLM 평가인 `deepeval`의 LLM Arena-as-a-Judge를 사용해 LLM 앱의 여러 버전을 평가하는 방법을 알아봅니다.

## 개요

앞 섹션에서 본 단일 출력 LLM-as-a-Judge 방법으로 LLM 출력을 비교하는 대신, 여러 테스트 케이스를 서로 견주어 LLM 앱의 가장 좋은 버전을 찾을 수도 있습니다. 이 방법은 숫자 점수를 제공하지는 않지만, 주어진 입력과 출력의 집합에 대해 "이긴" LLM 출력을 더 신뢰할 수 있게 선택하도록 해 줍니다.

**이 5분 빠른 시작에서는 다음 방법을 배웁니다.**

- LLM 아레나 설정하기
- Arena G-Eval로 성능이 가장 좋은 LLM 앱 고르기

## 사전 요구 사항

- `deepeval`을 설치합니다
- 선택적으로 Confident AI API 키를 준비합니다

!!! info "Info"
    Confident AI API 키가 있다면 CLI에 설정하세요. 그러면 아레나 실행이 그곳으로도 전송됩니다.

    ```bash
    CONFIDENT_API_KEY="confident_us..."
    ```

## LLM 아레나 설정하기

`deepeval`에서 아레나 테스트 케이스는 LLM 앱의 여러 버전을 비교해 어느 것이 더 나은 성능을 내는지 확인하는 데 사용합니다. 각 테스트 케이스는 LLM 앱의 서로 다른 버전인 여러 참가자가 들어 있는 아레나이며, 참가자는 대응하는 `LLMTestCase`를 바탕으로 평가됩니다

`ArenaGEval`은 LLM 심사자로 승자를 고르며 기본값은 OpenAI입니다. 대신 `deepeval`이 지원하는 어떤 모델로든 심사할 수 있습니다.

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

### 아레나 테스트 케이스 만들기

참가자의 리스트를 전달해 `ArenaTestCase`를 만듭니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case import ArenaTestCase, LLMTestCase, Contestant

    contestant_1 = Contestant(
        name="Version 1",
        hyperparameters={"model": "gpt-3.5-turbo"},
        test_case=LLMTestCase(
            input="What is the capital of France?",
            actual_output="Paris",
        ),
    )

    contestant_2 = Contestant(
        name="Version 2",
        hyperparameters={"model": "gpt-4o"},
        test_case=LLMTestCase(
            input="What is the capital of France?",
            actual_output="Paris is the capital of France.",
        ),
    )

    contestant_3 = Contestant(
        name="Version 3",
        hyperparameters={"model": "gpt-4.1"},
        test_case=LLMTestCase(
            input="What is the capital of France?",
            actual_output="Absolutely! The capital of France is Paris 😊",
        ),
    )

    test_case = ArenaTestCase(contestants=[contestant_1, contestant_2, contestant_3])
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { ArenaTestCase, Contestant, LLMTestCase } from "deepeval/test-case";

    const contestant1 = new Contestant({
      name: "Version 1",
      hyperparameters: { model: "gpt-3.5-turbo" },
      testCase: new LLMTestCase({
        input: "What is the capital of France?",
        actualOutput: "Paris",
      }),
    });

    const contestant2 = new Contestant({
      name: "Version 2",
      hyperparameters: { model: "gpt-4o" },
      testCase: new LLMTestCase({
        input: "What is the capital of France?",
        actualOutput: "Paris is the capital of France.",
      }),
    });

    const contestant3 = new Contestant({
      name: "Version 3",
      hyperparameters: { model: "gpt-4.1" },
      testCase: new LLMTestCase({
        input: "What is the capital of France?",
        actualOutput: "Absolutely! The capital of France is Paris 😊",
      }),
    });

    const testCase = new ArenaTestCase({
      contestants: [contestant1, contestant2, contestant3],
    });
    ```

<!-- -->

`ArenaTestCase`에 대해서는 [여기](evaluation-arena-test-cases.md)에서 더 알아볼 수 있습니다.

### 아레나 지표 정의하기

[`ArenaGEval`](metrics-arena-g-eval.md) 지표는 `ArenaTestCase`와 호환되는 유일한 지표입니다. 정의된 기준에 따라 참가자 중에서 승자를 고릅니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import ArenaGEval
    from deepeval.test_case import SingleTurnParams

    arena_geval = ArenaGEval(
        name="Friendly",
        criteria="Choose the winner of the more friendly contestant based on the input and actual output",
        evaluation_params=[
            SingleTurnParams.INPUT,
            SingleTurnParams.ACTUAL_OUTPUT,
        ]
    )
    ```

=== "TypeScript"

    ```typescript
    import { SingleTurnParams } from "deepeval/test-case";
    import { ArenaGEval } from "deepeval/metrics";

    const arenaGEval = new ArenaGEval({
      name: "Friendly",
      criteria:
        "Choose the winner of the more friendly contestant based on the input and actual output",
      evaluationParams: [
        SingleTurnParams.INPUT,
        SingleTurnParams.ACTUAL_OUTPUT,
      ],
    });
    ```

<!-- -->

## 첫 아레나 평가 실행하기

참가자가 있는 아레나를 만들고 지표를 정의했으니, 이제 아레나 평가를 실행해 이긴 참가자를 결정할 수 있습니다.

### 평가 실행하기

`compare()` 함수를 사용해 아레나 평가를 실행할 수 있습니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case import ArenaTestCase, LLMTestCase, SingleTurnParams
    from deepeval.metrics import ArenaGEval
    from deepeval import compare

    test_case = ArenaTestCase(
        contestants=[...], # Use the same contestants you've created before
    )

    arena_geval = ArenaGEval(...) # Use the same metric you've created before

    compare(test_cases=[test_case], metric=arena_geval)
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { ArenaTestCase } from "deepeval/test-case";
    import { ArenaGEval } from "deepeval/metrics";
    import { compare } from "deepeval";

    const testCase = new ArenaTestCase({
      contestants: [contestant1, contestant2, contestant3], // Use the same contestants you've created before
    });

    const arenaGEval = new ArenaGEval({ /* ... */ }); // Use the same metric you've created before

    await compare([testCase], arenaGEval);
    ```

<!-- -->

??? note "프롬프트와 모델 기록하기"

    각 참가자는 자체 `hyperparameters`를 지니며, 이를 통해 이긴 참가자를 만들어 낸 프롬프트와 모델이 무엇인지 알 수 있습니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.prompt import Prompt, PromptMessage
        from deepeval.test_case import Contestant, LLMTestCase

        prompt_1 = Prompt(
            alias="First Prompt",
            messages_template=[PromptMessage(role="system", content="You are a helpful assistant.")]
        )
        prompt_2 = Prompt(
            alias="Second Prompt",
            messages_template=[PromptMessage(role="system", content="You are a helpful assistant.")]
        )

        contestant_1 = Contestant(
            name="Version 1",
            hyperparameters={"model": "gpt-3.5-turbo", "prompt": prompt_1},
            test_case=LLMTestCase(...),
        )
        contestant_2 = Contestant(
            name="Version 2",
            hyperparameters={"model": "gpt-4o", "prompt": prompt_2},
            test_case=LLMTestCase(...),
        )
        ```

    === "TypeScript"

        ```typescript
        import { Contestant, LLMTestCase } from "deepeval/test-case";
        import { Prompt } from "deepeval";

        const prompt1 = new Prompt({ alias: "First Prompt" });
        const prompt2 = new Prompt({ alias: "Second Prompt" });
        await Promise.all([prompt1.pull(), prompt2.pull()]);

        const contestant1 = new Contestant({
          name: "Version 1",
          hyperparameters: { model: "gpt-3.5-turbo", prompt: prompt1 },
          testCase: new LLMTestCase({ /* ... */ }),
        });
        const contestant2 = new Contestant({
          name: "Version 2",
          hyperparameters: { model: "gpt-4o", prompt: prompt2 },
          testCase: new LLMTestCase({ /* ... */ }),
        });
        ```

        !!! note "Note"
            `Prompt`를 기록하려면 먼저 가져와야 합니다. 그래야 Confident AI가 승리를 귀속시킬 버전이 생깁니다.

    <!-- -->

이제 이 파일을 실행해 결과를 얻을 수 있습니다.

<!-- -->

=== "Python"

    ```bash title="bash"
    python main.py
    ```

=== "TypeScript"

    ```bash title="bash"
    npx tsx main.ts
    ```

<!-- -->

그러면 아래와 같이 아레나의 결과를 볼 수 있습니다.

<!-- -->

=== "Python"

    ```text
    Counter({'Version 3': 1})
    ```

=== "TypeScript"

    ```text
    { 'Version 3': 1 }
    ```

<!-- -->

🎉🥳 **축하합니다!** 첫 LLM 아레나 기반 평가를 실행했습니다. 일어난 일은 다음과 같습니다.

- `compare()`를 호출하면 `deepeval`이 각 `ArenaTestCase`를 순회합니다
- 각 테스트 케이스에 대해 `deepeval`은 `ArenaGEval` 지표를 사용해 "승자"를 고릅니다
- 아레나를 편향 없이 만들기 위해 `deepeval`은 각 참가자의 이름을 가리고 위치를 무작위로 바꿉니다
- 마지막에는 각 참가자가 얻은 "승리"의 수가 최종 출력으로 나옵니다.

단일 출력 LLM-as-a-Judge(LLM 아레나 평가를 제외한 모든 것)와 달리, 아레나 평가에는 "통과하는" 테스트 케이스라는 개념이 없습니다.

### Confident AI에서 실행 보기(선택 사항)

`CONFIDENT_API_KEY`를 설정했다면 아레나 비교가 Confident AI에도 실험으로 나타납니다.

[Confident AI의 실험](https://www.confident-ai.com/docs/llm-evaluation/experiments): deepeval의 아레나 비교를 실험으로 보여 줍니다.

## 다음 단계

아레나 비교는 Confident AI의 다음 뷰에도 나타납니다.

<!-- -->

=== "Quick Comparisons"

    아레나 평가를 사용해 모델 출력을 직접 비교합니다.

    [Confident AI의 빠른 비교](https://www.confident-ai.com/docs/llm-evaluation/no-code-evals/arena): 같은 입력을 여러 참가자에게 나란히 실행합니다.

=== "Experiments"

    실험을 만들어 평가 데이터셋과 지표 집합에 대해 포괄적인 비교를 실행합니다.

    [Confident AI의 실험](https://www.confident-ai.com/docs/llm-evaluation/experiments): 통계적 엄밀함을 갖추고 전체 데이터셋에서 AI 앱의 버전을 비교합니다.

=== "Traced Comparisons"

    모델을 비교하는 동안 LLM 및 도구 호출의 상세한 추적을 봅니다.

    [Confident AI의 추적된 비교](https://www.confident-ai.com/docs/llm-evaluation/experiments): 모든 비교 출력 뒤에 있는 LLM 및 도구 호출을 확인합니다.

=== "Metric Comparisons"

    사용자 지정 평가 지표를 적용해 일대일 비교에서 이긴 모델을 결정합니다.

    [Confident AI의 지표 비교](https://www.confident-ai.com/docs/llm-evaluation/experiments): ArenaGEval뿐 아니라 모든 deepeval 지표를 사용해 승자를 정합니다.

=== "Log Prompts and Models"

    프롬프트와 모델 구성을 추적해 어떤 하이퍼파라미터가 더 나은 성능으로 이어지는지 이해합니다.

    [Confident AI에 프롬프트와 모델 기록하기](https://www.confident-ai.com/docs/llm-evaluation/dashboards/model-and-prompt-insights): 어떤 프롬프트와 모델 구성이 더 나은 성능으로 이어지는지 추적합니다.

<!-- -->

첫 아레나 평가를 실행했으니 이제 다음을 해야 합니다.

1. **지표 사용자 지정하기**: 사용 사례에 더 구체적이도록 지표의 기준을 바꿀 수 있습니다.
2. **데이터셋 준비하기**: 데이터셋이 없다면 입력을 골든으로 저장하기 위한 시작점으로 [하나를 생성](golden-synthesizer.md)합니다. 이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 운영 추적을 드러내고 골든으로 바꾸므로, 참가자는 앱이 실제로 틀리는 입력으로 경쟁하게 됩니다.

아레나 지표는 참가자 중에서 승자를 고르는 데만 사용하며, 답변 자체를 평가하는 데는 사용하지 않습니다. 특정 사용 사례에 대해 LLM 애플리케이션을 평가하려면 다음 빠른 시작을 읽어 보세요.

  - [**AI 에이전트**](getting-started-agents.md): LLM 추적 설정하기, 종단 간 작업 완료 테스트하기, 개별 구성 요소 평가하기

  - [**RAG**](getting-started-rag.md): RAG를 종단 간으로 평가하기, 검색기와 생성기를 따로 테스트하기, 멀티턴 RAG 평가

  - [**챗봇**](getting-started-chatbots.md): 멀티턴 테스트 케이스 설정하기, 대화의 턴 평가하기, 사용자 상호 작용 시뮬레이션하기
