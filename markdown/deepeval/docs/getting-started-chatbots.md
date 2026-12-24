<!-- 원문: https://deepeval.com/docs/getting-started-chatbots | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 챗봇 평가 빠른 시작

QA 에이전트, 고객 지원 챗봇, 심지어 채팅방까지 모든 멀티턴 챗봇을 `deepeval`로 평가하는 방법을 배웁니다.

## 개요

챗봇 평가는 단일 턴 작업과 달리 대화가 여러 "턴"에 걸쳐 일어나므로 다른 유형의 평가와 다릅니다. 즉, 챗봇은 개별 응답이 정확할 뿐만 아니라 대화 전반에서 컨텍스트를 계속 인식해야 합니다.

**이 10분 빠른 시작에서는 다음 방법을 배웁니다.**

- 대화형 테스트 케이스 준비하기
- 챗봇 대화 평가하기
- 사용자 상호 작용 시뮬레이션하기

## 사전 요구 사항

`deepeval`을 설치합니다.

<!-- -->

=== "Python"

    ```bash
    pip install deepeval
    ```

=== "TypeScript"

    ```bash
    npm install deepeval
    ```

<!-- -->

!!! info "Info"
    Confident AI 로그인은 선택 사항입니다. API 키가 있다면 CLI에 설정하세요. 그러면 테스트 실행이 그곳으로도 전송됩니다.

    ```bash
    CONFIDENT_API_KEY="confident_us..."
    ```

## 멀티턴 평가 이해하기

멀티턴 평가는 대화의 즉흥적인 성격 때문에 까다롭습니다. n번째 AI 출력은 (n-1)번째 사용자 입력에 의존하고, 이는 첫 메시지까지 거슬러 올라가는 모든 이전 턴에 의존합니다.

따라서 벤치마킹을 목적으로 평가를 실행할 때는 턴을 보고 서로 다른 대화를 비교할 수 없습니다. `deepeval`에서는 대신 멀티턴 상호 작용을 **시나리오**로 묶습니다. 두 대화가 같은 시나리오에서 일어난다면 같은 것으로 간주합니다.

![사용자 입력 턴과 LLM 출력 턴이 번갈아 나오고 선택적인 시나리오, 기대 결과, 사용자 설명이 있는 멀티턴 LLM 상호 작용](../../../deepeval/media/diagrams/in-house/evaluation/conversational-test-case.webp)

!!! note "Note"
    모든 사용자가 시나리오 레이블이 붙은 대화로 시작하는 것은 아니므로, 다이어그램에서 시나리오는 선택 사항입니다.

## 멀티턴 평가 실행하기

`deepeval`에서 챗봇은 멀티턴 **상호 작용**으로 평가됩니다. 코드에서는 이를 OpenAI의 메시지 형식을 따르는 테스트 케이스로 만들어야 합니다.

!!! note "Note"
    `deepeval`은 쉽게 선택해 평가를 실행할 수 있는 다양한 LLM 모델을 제공합니다.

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

### 테스트 케이스 만들기

OpenAI의 메시지 형식과 비슷하게, 기존 대화의 `Turn` 리스트를 전달해 `ConversationalTestCase`를 만듭니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case import ConversationalTestCase, Turn

    test_case = ConversationalTestCase(
        turns=[
            Turn(role="user", content="Hello, how are you?"),
            Turn(role="assistant", content="I'm doing well, thank you!"),
            Turn(role="user", content="How can I help you today?"),
            Turn(role="assistant", content="I'd like to buy a ticket to a Coldplay concert."),
        ]
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { ConversationalTestCase, Turn } from "deepeval/test-case";

    const testCase = new ConversationalTestCase({
      turns: [
        new Turn({ role: "user", content: "Hello, how are you?" }),
        new Turn({ role: "assistant", content: "I'm doing well, thank you!" }),
        new Turn({ role: "user", content: "How can I help you today?" }),
        new Turn({
          role: "assistant",
          content: "I'd like to buy a ticket to a Coldplay concert.",
        }),
      ],
    });
    ```

<!-- -->

`Turn`의 데이터 모델은 [여기](evaluation-multiturn-test-cases.md#turns)에서 알아볼 수 있습니다.

### 평가 실행하기

`deepeval`의 멀티턴 지표를 사용해 테스트 케이스에 평가를 실행하거나, [Conversational G-Eval](metrics-llm-evals.md)로 자신만의 지표를 만드세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import TurnRelevancyMetric, KnowledgeRetentionMetric
    from deepeval import evaluate
    ...

    evaluate(test_cases=[test_case], metrics=[TurnRelevancyMetric(), KnowledgeRetentionMetric()])
    ```

=== "TypeScript"

    ```typescript
    import {
      KnowledgeRetentionMetric,
      TurnRelevancyMetric,
    } from "deepeval/metrics";
    import { evaluate } from "deepeval";
    ...

    await evaluate([testCase], [
      new TurnRelevancyMetric(),
      new KnowledgeRetentionMetric(),
    ]);
    ```

<!-- -->

마지막으로 파일을 실행합니다.

<!-- -->

=== "Python"

    ```bash
    python main.py
    ```

=== "TypeScript"

    ```bash
    npx tsx main.ts
    ```

<!-- -->

🎉🥳 **축하합니다!** 첫 멀티턴 평가를 실행했습니다. 일어난 일은 다음과 같습니다.

- `evaluate()`를 호출하면 `deepeval`이 모든 테스트 케이스에 모든 지표를 실행합니다
- 모든 지표는 `0-1` 사이의 점수를 출력하며, `threshold`의 기본값은 `0.5`입니다
- 테스트 케이스는 모든 지표가 통과해야만 통과합니다

이렇게 하면 테스트 실행이 만들어지며, 이는 특정 시점의 멀티턴 챗봇에 대한 "스냅샷"/벤치마크입니다.

### Confident AI에서 실행 보기(선택 사항)

`CONFIDENT_API_KEY`를 설정했다면 테스트 실행이 Confident AI에도 나타납니다.

[Confident AI의 대화 테스트 보고서](https://www.confident-ai.com/docs/llm-evaluation/dashboards/testing-reports): 지표 점수 및 이유와 함께 전체 대화를 검토합니다.

!!! tip "Tip"
    로그인하지 않았더라도 로컬 캐시에서 테스트 실행을 Confident AI에 업로드할 수 있습니다.

    <!-- -->

    === "Python"

        ```bash
        deepeval view
        ```

    === "TypeScript"

        ```bash
        npx deepeval view
        ```

    <!-- -->

## 데이터셋 다루기

앞 섹션에서 평가를 실행했지만, 표준화된 벤치마크와는 거리가 멀기 때문에 그다지 유용하지 않습니다. 평가를 위한 표준화된 벤치마크를 만들려면 `deepeval`의 데이터셋을 사용하세요.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.dataset import EvaluationDataset, ConversationalGolden

    dataset = EvaluationDataset(
      goldens=[
        ConversationalGolden(scenario="Angry user asking for a refund"),
        ConversationalGolden(scenario="Couple booking two VIP Coldplay tickets")
      ]
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { ConversationalGolden, EvaluationDataset } from "deepeval/dataset";

    const dataset = new EvaluationDataset({
      goldens: [
        new ConversationalGolden({ scenario: "Angry user asking for a refund" }),
        new ConversationalGolden({
          scenario: "Couple booking two VIP Coldplay tickets",
        }),
      ],
    });
    ```

<!-- -->

데이터셋은 `deepeval`에서 골든의 모음이며, 멀티턴 맥락에서는 `ConversationalGolden`으로 표현됩니다.

![골든이 평가 전에 LLM 앱을 거치고 평가 중에 테스트 케이스로 나오는 평가 데이터셋 다이어그램](../../../deepeval/media/diagrams/in-house/datasets/goldens-to-test-cases.webp)

아이디어는 간단합니다. 각 골든에 대한 표준화된 `scenario` 목록으로 시작해, 더 견고한 평가를 위해 평가 시점에 턴을 시뮬레이션합니다.

## 평가를 위해 턴 시뮬레이션하기

[시뮬레이션된 턴](#evaluate-chatbots-from-simulations)으로 챗봇을 평가하는 것은 다음과 같은 이유로 멀티턴 평가에 **가장 좋은** 방식입니다.

- 즉흥적인 평가와 달리 테스트 벤치를 표준화합니다
- 몇 시간이 걸릴 수 있는 수동 프롬프트 작성 과정을 자동화합니다

두 가지 모두 `deepeval`의 `ConversationSimulator`로 해결됩니다.

### 골든 데이터셋 만들기

시뮬레이션하려는 대화에 대해 사용자가 누구인지, 시나리오, 기대 결과를 제공해 `ConversationalGolden`을 만듭니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.dataset import EvaluationDataset, ConversationalGolden, Persona

    golden = ConversationalGolden(
        scenario="Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
        expected_outcome="Successful purchase of a ticket.",
        persona=Persona(characteristics="Andy Byron is the CEO of Astronomer."),
    )

    dataset = EvaluationDataset(goldens=[golden])
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import {
      ConversationalGolden,
      EvaluationDataset,
      Persona,
    } from "deepeval/dataset";

    const golden = new ConversationalGolden({
      scenario: "Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
      expectedOutcome: "Successful purchase of a ticket.",
      persona: new Persona({
        characteristics: "Andy Byron is the CEO of Astronomer.",
      }),
    });

    const dataset = new EvaluationDataset({ goldens: [golden] });
    ```

<!-- -->

`CONFIDENT_API_KEY`를 설정했다면 데이터셋을 Confident AI로 푸시할 수도 있습니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    dataset.push(alias="A new multi-turn dataset")
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    await dataset.push({ alias: "A new multi-turn dataset" });
    ```

<!-- -->

[Confident AI의 멀티턴 데이터셋](https://www.confident-ai.com/docs/llm-evaluation/dataset-management/create-goldens): deepeval에서 대화형 골든을 푸시하고 다음 실행을 위해 다시 가져옵니다.

### 챗봇을 콜백으로 감싸기

대화 기록이 주어졌을 때 대화의 **다음 챗봇 응답**을 생성하는 콜백 함수를 정의합니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Python"

        ```python title="main.py"
        from typing import List
        from deepeval.test_case import Turn

        async def model_callback(input: str, turns: List[Turn], thread_id: str) -> Turn:
            response = await your_chatbot(input, turns, thread_id)
            return Turn(role="assistant", content=response)
        ```

    === "OpenAI"

        ```python title="main.py"
        from typing import List
        from deepeval.test_case import Turn
        from openai import OpenAI

        client = OpenAI()

        async def model_callback(input: str, turns: List[Turn]) -> Turn:
            messages = [
                {"role": "system", "content": "You are a ticket purchasing assistant"},
                *[{"role": t.role, "content": t.content} for t in turns],
                {"role": "user", "content": input},
            ]
            response = await client.chat.completions.create(model="gpt-4.1", messages=messages)
            return Turn(role="assistant", content=response.choices[0].message.content)
        ```

    === "LangChain"

        ```python title="main.py"
        from langchain.agents import create_agent
        from langgraph.checkpoint.memory import InMemorySaver
        from deepeval.test_case import Turn

        agent = create_agent(
            model="openai:gpt-4o-mini",
            system_prompt="You are a ticket purchasing assistant.",
            checkpointer=InMemorySaver(),
        )

        async def model_callback(input: str, thread_id: str) -> Turn:
            result = agent.invoke(
                {"messages": [{"role": "user", "content": input}]},
                config={"configurable": {"thread_id": thread_id}},
            )
            return Turn(role="assistant", content=result["messages"][-1].content)
        ```

    === "LlamaIndex"

        ```python title="main.py"
        from llama_index.core.storage.chat_store import SimpleChatStore
        from llama_index.llms.openai import OpenAI
        from llama_index.core.chat_engine import SimpleChatEngine
        from llama_index.core.memory import ChatMemoryBuffer
        from deepeval.test_case import Turn

        chat_store = SimpleChatStore()
        llm = OpenAI(model="gpt-4")

        async def model_callback(input: str, thread_id: str) -> Turn:
            memory = ChatMemoryBuffer.from_defaults(chat_store=chat_store, chat_store_key=thread_id)
            chat_engine = SimpleChatEngine.from_defaults(llm=llm, memory=memory)
            response = chat_engine.chat(input)
            return Turn(role="assistant", content=response.response)
        ```

    === "OpenAI Agents"

        ```python title="main.py"
        from agents import Agent, Runner, SQLiteSession
        from deepeval.test_case import Turn

        sessions = {}
        agent = Agent(name="Test Assistant", instructions="You are a helpful assistant that answers questions concisely.")

        async def model_callback(input: str, thread_id: str) -> Turn:
            if thread_id not in sessions:
                sessions[thread_id] = SQLiteSession(thread_id)
            session = sessions[thread_id]
            result = await Runner.run(agent, input, session=session)
            return Turn(role="assistant", content=result.final_output)
        ```

    === "Pydantic"

        ```python title="main.py"
        from typing import List
        from datetime import datetime
        from pydantic_ai import Agent
        from pydantic_ai.messages import ModelRequest, ModelResponse, UserPromptPart, TextPart
        from deepeval.test_case import Turn

        agent = Agent('openai:gpt-4', system_prompt="You are a helpful assistant that answers questions concisely.")

        async def model_callback(input: str, turns: List[Turn]) -> Turn:
            message_history = []
            for turn in turns:
                if turn.role == "user":
                    message_history.append(ModelRequest(parts=[UserPromptPart(content=turn.content, timestamp=datetime.now())], kind='request'))
                elif turn.role == "assistant":
                    message_history.append(ModelResponse(parts=[TextPart(content=turn.content)], model_name='gpt-4', timestamp=datetime.now(), kind='response'))
            result = await agent.run(input, message_history=message_history)
            return Turn(role="assistant", content=result.output)
        ```

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "TypeScript"

        ```typescript title="main.ts"

        export const modelCallback = async ({
          input,
          turns,
          threadId,
        }: {
          input: string;
          turns: Turn[];
          threadId: string;
        }): Promise<Turn> => {
          const response = await yourChatbot(input, turns, threadId);
          return new Turn({ role: "assistant", content: response });
        };
        ```

    === "OpenAI"

        ```typescript title="main.ts"

        const client = new OpenAI();

        export const modelCallback = async ({
          input,
          turns,
        }: {
          input: string;
          turns: Turn[];
        }): Promise<Turn> => {
          const messages = [
            { role: "system" as const, content: "You are a ticket purchasing assistant" },
            ...turns.map((t) => ({ role: t.role as "user" | "assistant", content: t.content })),
            { role: "user" as const, content: input },
          ];
          const response = await client.chat.completions.create({ model: "gpt-4.1", messages });
          return new Turn({
            role: "assistant",
            content: response.choices[0].message.content ?? "",
          });
        };
        ```

    === "LangChain"

        ```typescript title="main.ts"

        const agent = createAgent({
          model: "openai:gpt-4o-mini",
          systemPrompt: "You are a ticket purchasing assistant.",
          checkpointer: new MemorySaver(),
        });

        export const modelCallback = async ({
          input,
          threadId,
        }: {
          input: string;
          threadId: string;
        }): Promise<Turn> => {
          const result = await agent.invoke(
            { messages: [{ role: "user", content: input }] },
            { configurable: { thread_id: threadId } },
          );
          const last = result.messages[result.messages.length - 1];
          return new Turn({ role: "assistant", content: String(last.content) });
        };
        ```

    <!-- -->

!!! info "Info"
    모델 콜백은 `input`, 지금까지의 `turns`, 안정적인 `thread_id`를 전달받습니다. 필요한 것만 받으면 됩니다. 콜백은 `Turn` 객체를 반환해야 합니다.

### 턴 시뮬레이션하기

`deepeval`의 `ConversationSimulator`를 사용해 데이터셋의 골든으로 턴을 시뮬레이션합니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.simulator import ConversationSimulator

    simulator = ConversationSimulator(model_callback=model_callback)
    conversational_test_cases = simulator.simulate(
        conversational_goldens=dataset.goldens,
        max_user_simulations=10,
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { ConversationalGolden } from "deepeval/dataset";
    import { ConversationSimulator } from "deepeval";

    const simulator = new ConversationSimulator({ modelCallback });
    const conversationalTestCases = await simulator.simulate({
      conversationalGoldens: dataset.goldens as ConversationalGolden[],
      maxUserSimulations: 10,
    });
    ```

<!-- -->

여기서는 테스트 케이스가 하나뿐이지만, 실제로는 최소 20개의 골든으로 시뮬레이션하는 것이 좋습니다.

??? note "클릭하여 시뮬레이션된 테스트 케이스 예시 보기"

    생성된 테스트 케이스는 대화형 골든의 `scenario` 및 `expected_outcome`과 함께 시뮬레이션된 `Turn`으로 채워져 있어야 합니다.

    <!-- -->

    === "Python"

        ```python
        ConversationalTestCase(
            scenario="Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
            expected_outcome="Successful purchase of a ticket.",
            turns=[
                Turn(role="user", content="Hello, how are you?"),
                Turn(role="assistant", content="I'm doing well, thank you!"),
                Turn(role="user", content="How can I help you today?"),
                Turn(role="assistant", content="I'd like to buy a ticket to a Coldplay concert."),
            ]
        )
        ```

    === "TypeScript"

        ```typescript
        new ConversationalTestCase({
          scenario: "Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
          expectedOutcome: "Successful purchase of a ticket.",
          turns: [
            new Turn({ role: "user", content: "Hello, how are you?" }),
            new Turn({ role: "assistant", content: "I'm doing well, thank you!" }),
            new Turn({ role: "user", content: "How can I help you today?" }),
            new Turn({
              role: "assistant",
              content: "I'd like to buy a ticket to a Coldplay concert.",
            }),
          ],
        });
        ```

    <!-- -->

### 평가 실행하기

앞 섹션에서 배운 대로 평가를 실행합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import TurnRelevancyMetric
    from deepeval import evaluate
    ...

    evaluate(conversational_test_cases, metrics=[TurnRelevancyMetric()])
    ```

=== "TypeScript"

    ```typescript
    import { TurnRelevancyMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";
    ...

    await evaluate(conversationalTestCases, [new TurnRelevancyMetric()]);
    ```

<!-- -->

✅ 완료했습니다. 챗봇을 벤치마크하는 방법을 성공적으로 배웠습니다.

[Confident AI의 대화 테스트 보고서](https://www.confident-ai.com/docs/llm-evaluation/dashboards/testing-reports): 지표 점수 및 이유와 함께 전체 대화를 검토합니다.

## 다음 단계

첫 챗봇 평가를 실행했으니 이제 다음을 해야 합니다.

1. **지표 사용자 지정하기**: 사용 사례에 맞게 [지표 목록](metrics-introduction.md)을 업데이트합니다.
2. **추적 설정하기**: 각 운영 대화가 종단 간으로 추적되도록 [추적을 스레드로 묶습니다](https://www.confident-ai.com/docs/llm-tracing/advanced-features/threads).
3. **운영 환경에서 평가 활성화하기**: [모든 스레드에 평가](https://www.confident-ai.com/docs/llm-tracing/evaluations#offline-evaluations)를 실행하고 실패한 대화를 표시합니다.

이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 아직 아무도 평가를 작성하지 않은 실패한 대화를 드러내고, 실패 유형으로 묶고, 다음 평가를 위한 대화형 골든으로 바꿉니다.

[운영 환경의 챗봇 평가](https://www.confident-ai.com/docs/llm-tracing/evaluations#offline-evaluations): 추적을 스레드로 묶어 운영 대화를 평가합니다.
