<!-- 원문: https://deepeval.com/docs/getting-started-mcp | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MCP 평가 빠른 시작

단일 턴과 멀티턴 사용 사례 모두에 대해, 모델 컨텍스트 프로토콜(MCP) 기반 애플리케이션을 `deepeval`로 평가하는 방법을 배웁니다.

## 개요

애플리케이션의 설계와 아키텍처에 따라 단일 턴 테스트 케이스나 멀티턴 테스트 케이스를 만들도록 선택할 수 있으므로, MCP 평가는 다른 평가와 다릅니다.

**이 10분 빠른 시작에서는 다음 방법을 배웁니다.**

- MCP 상호 작용 추적하기
- 애플리케이션을 위한 테스트 케이스 만들기
- MCP 지표로 MCP 기반 애플리케이션 평가하기

## 사전 요구 사항

- `deepeval`, MCP 클라이언트, 호스트가 호출하는 LLM SDK를 설치합니다
- 선택적으로 Confident AI API 키를 준비합니다

이 빠른 시작의 호스트는 스트리밍 가능한 HTTP를 통해 서버와 통신하고 Anthropic을 호출합니다.

<!-- -->

=== "Python"

    ```bash
    pip install -U deepeval mcp anthropic
    ```

=== "TypeScript"

    ```bash
    npm install --save-dev deepeval
    npm install @modelcontextprotocol/sdk @anthropic-ai/sdk
    ```

<!-- -->

!!! info "Info"
    Confident AI API 키가 있다면 CLI에 설정하세요. 그러면 테스트 실행이 그곳으로도 전송됩니다.

    ```bash
    CONFIDENT_API_KEY="confident_us..."
    ```

## MCP 평가 이해하기

**모델 컨텍스트 프로토콜(MCP)** 은 AI 시스템, 특히 대규모 언어 모델(LLM)이 외부 도구 및 데이터 소스와 상호 작용하는 방식을 표준화하기 위해 **Anthropic**이 개발한 오픈 소스 프레임워크입니다.
MCP 아키텍처는 세 가지 주요 구성 요소로 이루어집니다.

- **호스트**: 하나 이상의 MCP 클라이언트를 조율하고 관리하는 AI 애플리케이션입니다
- **클라이언트**: 서버와 일대일 연결을 유지하고, 호스트가 사용할 컨텍스트를 서버에서 가져옵니다
- **서버**: 단일 클라이언트와 짝을 이루며, 클라이언트가 호스트에 전달할 컨텍스트를 제공합니다

![클라이언트 세 개를 포함하는 MCP 호스트 LLM 애플리케이션으로, 각 클라이언트가 양방향 링크로 자체 서버와 일대일로 연결된 그림](../../../deepeval/media/diagrams/in-house/agents/mcp-architecture.webp)

`deepeval`을 사용하면 기본 요소 사용, 인수 생성, 작업 완료 같은 다양한 기준으로 MCP 호스트를 평가할 수 있습니다.

## 첫 MCP 평가 실행하기

`deepeval`에서 MCP 평가는 단일 턴이나 멀티턴 테스트 케이스를 사용해 수행할 수 있습니다. 코드에서는 모든 MCP 상호 작용을 추적하고, 애플리케이션 실행이 끝난 뒤 테스트 케이스를 만들어야 합니다.

MCP 지표는 LLM으로 심사하며 기본값은 OpenAI입니다. 대신 `deepeval`이 지원하는 어떤 모델로든 심사할 수 있습니다.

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

### MCP 서버 만들기

애플리케이션을 MCP 서버에 연결하고, 사용하는 모든 MCP 서버에 대해 `MCPServer` 객체를 만듭니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    import mcp

    from contextlib import AsyncExitStack
    from mcp import ClientSession
    from mcp.client.streamable_http import streamablehttp_client
    from deepeval.test_case import MCPServer

    url = "https://example.com/mcp"

    mcp_servers = []
    tools_called = []

    async def main():
        read, write, _  = await AsyncExitStack().enter_async_context(streamablehttp_client(url))
        session = await AsyncExitStack().enter_async_context(ClientSession(read, write))
        await session.initialize()

        tool_list = await session.list_tools()

        mcp_servers.append(MCPServer(
            server_name=url,
            transport="streamable-http",
            available_tools=tool_list.tools,
        ))
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
    import { Client } from "@modelcontextprotocol/sdk/client/index.js";
    import { MCPServer, MCPToolCall } from "deepeval/test-case";

    const url = "https://example.com/mcp";

    const mcpServers: MCPServer[] = [];
    const toolsCalled: MCPToolCall[] = [];

    async function main() {
      const session = new Client({ name: "my-mcp-client", version: "1.0.0" });
      await session.connect(new StreamableHTTPClientTransport(new URL(url)));

      const toolList = await session.listTools();

      mcpServers.push(
        new MCPServer({
          serverName: url,
          transport: "streamable-http",
          availableTools: toolList.tools,
        }),
      );
    }
    ```

<!-- -->

### MCP 상호 작용 추적하기

MCP 애플리케이션의 메인 파일에서 런타임의 모든 MCP 상호 작용을 추적해야 합니다. 호스트가 사용할 때마다 `tools_called`, `resources_called`, `prompts_called`를 추가하는 것이 포함됩니다.

![클라이언트와 서버가 세 개씩 있는 MCP 호스트로, 모든 클라이언트-서버 호출이 오른쪽의 단일 tools_called 리스트로 모이는 그림](../../../deepeval/media/diagrams/in-house/agents/mcp-tools-called-tracking.webp)

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case import MCPToolCall

    available_tools = [
        {"name": tool.name, "description": tool.description, "input_schema": tool.inputSchema}
        for tool in tool_list
    ]

    response = self.anthropic.messages.create(
        model="claude-3-5-sonnet-20241022",
        messages=messages,
        tools=available_tools,
    )

    for content in response.content:
        if content.type == "tool_use":
            tool_name = content.name
            tool_args = content.input
            result = await session.call_tool(tool_name, tool_args)

            tools_called.append(MCPToolCall(
                name=tool_name,
                args=tool_args,
                result=result
            ))
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { MCPToolCall } from "deepeval/test-case";

    const availableTools = toolList.tools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      input_schema: tool.inputSchema,
    }));

    const response = await this.anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      messages,
      tools: availableTools,
      max_tokens: 1024,
    });

    for (const content of response.content) {
      if (content.type === "tool_use") {
        const toolName = content.name;
        const toolArgs = content.input as Record<string, unknown>;
        const result = await session.callTool({
          name: toolName,
          arguments: toolArgs,
        });

        toolsCalled.push(
          new MCPToolCall({ name: toolName, args: toolArgs, result }),
        );
      }
    }
    ```

<!-- -->

[리소스](evaluation-mcp.md#resources)나 [프롬프트](evaluation-mcp.md#prompts)를 사용한다면 이것도 추적할 수 있습니다. 이제 애플리케이션 런타임의 모든 MCP 상호 작용을 추적하고 있습니다.

### 테스트 케이스 만들기

이제 위의 상호 작용을 사용해 MCP 애플리케이션을 위한 테스트 케이스를 만들 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase
    ...

    test_case = LLMTestCase(
        input=query,
        actual_output=response,
        mcp_servers=mcp_servers,
        mcp_tools_called=tools_called,
    )
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase } from "deepeval/test-case";
    // ...

    const testCase = new LLMTestCase({
      input: query,
      actualOutput: response,
      mcpServers,
      mcpToolsCalled: toolsCalled,
    });
    ```

<!-- -->

테스트 케이스는 애플리케이션 실행이 끝난 뒤에 만들어야 합니다.

<!-- -->

=== "Python"

    MCP 평가를 위한 [단일 턴 테스트 케이스를 만드는 전체 예제](https://github.com/confident-ai/deepeval/blob/main/examples/mcp_evaluation/mcp_eval_single_turn.py)를 보려면 여기를 클릭하세요.

<!-- -->

!!! tip "Tip"
    `main()` 함수가 추적한 서버와 상호 작용을 반환하게 만들 수 있습니다. 그러면 어디서나 MCP 애플리케이션을 임포트해 여러 테스트 파일에서 테스트 케이스를 쉽게 만들 수 있습니다.

### 지표 정의하기

이제 [`MCPUseMetric`](metrics-mcp-use.md)을 사용해 단일 턴 테스트 케이스에 평가를 실행할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import MCPUseMetric

    mcp_use_metric = MCPUseMetric()
    ```

=== "TypeScript"

    ```typescript
    import { MCPUseMetric } from "deepeval/metrics";

    const mcpUseMetric = new MCPUseMetric();
    ```

<!-- -->

### 평가 실행하기

위에서 정의한 지표를 사용해 앞에서 만든 테스트 케이스에 평가를 실행합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval import evaluate

    evaluate([test_case], [mcp_use_metric])
    ```

=== "TypeScript"

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate([testCase], [mcpUseMetric]);
    ```

<!-- -->

🎉🥳 **축하합니다!** 첫 단일 턴 MCP 평가를 실행했습니다. 일어난 일은 다음과 같습니다.

- `evaluate()`를 호출하면 `deepeval`이 모든 `test_cases`에 모든 `metrics`를 실행합니다
- 모든 `metrics`는 `0-1` 사이의 점수를 출력하며, `threshold`의 기본값은 `0.5`입니다
- `MCPUseMetric`은 먼저 테스트 케이스의 기본 요소 사용을 평가해, 애플리케이션이 주어진 MCP 기능을 얼마나 잘 활용했는지 확인합니다.
- 그런 다음 인수 정확성을 평가해, 기본 요소 사용을 위해 생성된 입력이 작업에 올바르고 정확했는지 확인합니다.
- 마지막으로 `MCPUseMetric`은 두 점수 중 최솟값을 테스트 케이스의 최종 점수로 합니다.

### Confident AI에서 실행 보기(선택 사항)

`CONFIDENT_API_KEY`를 설정했다면 테스트 실행이 Confident AI에도 나타납니다.

[Confident AI의 평가 테스트 보고서](https://www.confident-ai.com/docs/llm-evaluation/dashboards/testing-reports): MCP 평가 결과를 테스트 케이스별로 조사합니다.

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

## 멀티턴 MCP 평가

멀티턴 MCP 평가에서는 어시스턴트의 각 턴에 대해 `Turn` 객체에 `mcp_tools_called`, `mcp_resources_called`, `mcp_prompts_called`를 추가해야 합니다(있는 경우).

### MCP 상호 작용 추적하기

애플리케이션의 대화형 세션 동안 모든 MCP 상호 작용을 추적해야 합니다. 호스트가 사용할 때마다 `tools_called`, `resources_called`, `prompts_called`를 추가하는 것이 포함됩니다.

![클라이언트와 서버가 세 개씩 있는 MCP 호스트로, 모든 클라이언트-서버 호출이 오른쪽의 단일 tools_called 리스트로 모이는 그림](../../../deepeval/media/diagrams/in-house/agents/mcp-tools-called-tracking.webp)

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case import MCPToolCall, Turn

    async def main():
        ...

        result = await session.call_tool(tool_name, tool_args)
        tool_called = MCPToolCall(name=tool_name, args=tool_args, result=result)

        turns.append(
            Turn(
                role="assistant",
                content=f"Tool call: {tool_name} with args {tool_args}",
                mcp_tools_called=[tool_called],
            )
        )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { MCPToolCall, Turn } from "deepeval/test-case";

    async function main() {
      // ...

      const result = await session.callTool({
        name: toolName,
        arguments: toolArgs,
      });
      const toolCalled = new MCPToolCall({
        name: toolName,
        args: toolArgs,
        result,
      });

      turns.push(
        new Turn({
          role: "assistant",
          content: `Tool call: ${toolName} with args ${JSON.stringify(toolArgs)}`,
          mcpToolsCalled: [toolCalled],
        }),
      );
    }
    ```

<!-- -->

[리소스](evaluation-mcp.md#resources)나 [프롬프트](evaluation-mcp.md#prompts)를 사용한다면 이것도 추적할 수 있습니다. 이제 애플리케이션 런타임의 모든 MCP 상호 작용을 추적하고 있습니다.

### 테스트 케이스 만들기

이제 위의 `turns`와 `mcp_servers`를 사용해 MCP 애플리케이션을 위한 테스트 케이스를 만들 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import ConversationalTestCase

    convo_test_case = ConversationalTestCase(
        turns=turns,
        mcp_servers=mcp_servers
    )
    ```

=== "TypeScript"

    ```typescript
    import { ConversationalTestCase } from "deepeval/test-case";

    const convoTestCase = new ConversationalTestCase({
      turns,
      mcpServers,
    });
    ```

<!-- -->

테스트 케이스는 애플리케이션 실행이 끝난 뒤에 만들어야 합니다.

<!-- -->

=== "Python"

    MCP 평가를 위한 [멀티턴 테스트 케이스를 만드는 전체 예제](https://github.com/confident-ai/deepeval/blob/main/examples/mcp_evaluation/mcp_eval_multi_turn.py)를 보려면 여기를 클릭하세요.

<!-- -->

!!! tip "Tip"
    `main()` 함수가 `turns`와 `mcp_servers`를 반환하게 만들 수 있습니다. 그러면 어디서나 MCP 애플리케이션을 임포트해 여러 테스트 파일에서 테스트 케이스를 쉽게 만들 수 있습니다.

### 지표 정의하기

이제 [MCP 지표](metrics-multi-turn-mcp-use.md)를 사용해 테스트 케이스에 평가를 실행할 수 있습니다. MCP 평가를 지원하는 멀티턴 테스트 케이스용 지표는 두 가지입니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import MultiTurnMCPUseMetric, MCPTaskCompletionMetric

    mcp_use_metric = MultiTurnMCPUseMetric()
    mcp_task_completion = MCPTaskCompletionMetric()
    ```

=== "TypeScript"

    ```typescript
    import {
      MCPTaskCompletionMetric,
      MultiTurnMCPUseMetric,
    } from "deepeval/metrics";

    const mcpUseMetric = new MultiTurnMCPUseMetric();
    const mcpTaskCompletion = new MCPTaskCompletionMetric();
    ```

<!-- -->

### 평가 실행하기

위에서 정의한 지표를 사용해 앞에서 만든 테스트 케이스에 평가를 실행합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval import evaluate

    evaluate([convo_test_case], [mcp_use_metric, mcp_task_completion])
    ```

=== "TypeScript"

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate([convoTestCase], [mcpUseMetric, mcpTaskCompletion]);
    ```

<!-- -->

🎉🥳 **축하합니다!** 첫 멀티턴 MCP 평가를 실행했습니다. 일어난 일은 다음과 같습니다.

- `evaluate()`를 호출하면 `deepeval`이 모든 `test_cases`에 모든 `metrics`를 실행합니다
- 모든 `metrics`는 `0-1` 사이의 점수를 출력하며, `threshold`의 기본값은 `0.5`입니다
- MCP 애플리케이션을 테스트하는 데 `MultiTurnMCPUseMetric`과 `MCPTaskCompletionMetric`을 사용했습니다
- `MultiTurnMCPUseMetric`은 기본 요소 사용과 인수 생성에 대한 애플리케이션의 능력을 평가해 최종 점수를 냅니다.
- `MCPTaskCompletionMetric`은 사용자와 어시스턴트 사이의 모든 상호 작용에 대해 애플리케이션이 주어진 작업을 충족했는지 평가합니다.

### Confident AI에서 실행 보기(선택 사항)

`CONFIDENT_API_KEY`를 설정하면 이 멀티턴 실행도 Confident AI로 전송됩니다.

[멀티턴 종단 간 평가](https://www.confident-ai.com/docs/llm-evaluation/multi-turn/end-to-end): MCP 클라이언트와 서버 사이의 전체 대화를 평가합니다.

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

## 다음 단계

첫 MCP 평가를 실행했으니 이제 다음을 해야 합니다.

1. **지표 사용자 지정하기**: 사용 사례에 더 엄격하도록 지표의 임곗값을 바꿀 수 있습니다.
2. **데이터셋 준비하기**: 데이터셋이 없다면 입력을 골든으로 저장하기 위한 시작점으로 [하나를 생성](golden-synthesizer.md)합니다.
3. **추적 설정하기**: 사용자 지정 MCP 서버를 직접 만들었다면 도구 정의에 [추적을 설정](https://documentation.confident-ai.com/docs/llm-tracing/tracing-features/span-types)할 수 있습니다.

이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 아직 아무도 평가를 작성하지 않은 운영 추적의 실패한 MCP 도구 호출을 드러내고, 그 추적을 다음 MCP 평가를 위한 골든으로 바꿉니다.

[운영 환경의 스팬 수준 평가](https://www.confident-ai.com/docs/llm-tracing/introduction): 모든 추적 안의 개별 MCP 도구 호출을 평가합니다.

[MCP에 대해서는 여기에서 더 알아볼 수 있습니다](evaluation-mcp.md).
