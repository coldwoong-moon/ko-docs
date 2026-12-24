<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/microsoft-agent-framework | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Microsoft Agent Framework

Python이나 C#에서 Microsoft Agent Framework 에이전트와 그 모델 호출, 도구 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · C# | 에이전트, LLM, 도구, 체인 스팬 | Python: [OpenInference 스팬 프로세서](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-agent-framework). C#: Phoenix가 OpenInference로 변환하는 SDK의 [OpenTelemetry GenAI 스팬](https://opentelemetry.io/docs/specs/semconv/gen-ai/) |

=== "Python"

    1. **설치**

        [Microsoft Agent Framework](https://learn.microsoft.com/en-us/agent-framework/overview/?pivots=programming-language-python)는 채팅, 도구, 다중 에이전트 오케스트레이션을 갖춘 프로덕션 AI 에이전트를 만들기 위한 Microsoft의 오픈 소스 SDK입니다. GenAI 시맨틱 컨벤션을 따르는 OpenTelemetry 스팬을 내보내며, 스팬 프로세서가 이를 OpenInference 스팬으로 다시 씁니다.

        !!! note

            이 예제는 `agent-framework-openai` 1.17.0과 `openinference-instrumentation-agent-framework` 0.1.13으로 테스트했습니다. Microsoft Agent Framework는 빠르게 발전합니다. 새 릴리스에서 API가 바뀌면 `pip install "agent-framework-openai==1.17.0"`으로 버전을 고정하세요.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-agent-framework agent-framework-openai
        ```

        !!! info

            필요한 커넥터만 설치하세요. `agent-framework` 메타 패키지는 `agent-framework-core[all]`을 통해 모든 제공자 커넥터를 가져오므로 `resolution-too-deep`으로 실패할 수 있습니다. 다른 제공자를 사용하려면 대신 그 커넥터를 설치하세요. `agent-framework-anthropic`, `agent-framework-gemini`, `agent-framework-bedrock`, `agent-framework-mistral`, `agent-framework-ollama`, 또는 Azure AI Foundry용 `agent-framework-foundry`입니다. 추적 설정은 모두 같습니다.

    2. **Phoenix에 연결**

        API 키를 환경 변수로 설정합니다.

        ```bash
        export OPENAI_API_KEY=[your_key_here]
        export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
        export PHOENIX_API_KEY=[your_phoenix_api_key]
        export PHOENIX_PROJECT_NAME=[your_phoenix_project_name]
        ```

        !!! note

            모델 제공자(OpenAI, Anthropic, Azure)와 관계없이 `openinference-instrumentation-agent-framework` 프로세서와 `enable_instrumentation()`으로 Agent Framework를 계측하세요. `AnthropicInstrumentor`나 `OpenAIInstrumentor` 같은 제공자 계측기는 사용하지 마세요. Agent Framework는 자체 클라이언트 계층으로 모델을 호출하고 자체 OpenTelemetry 스팬을 내보내므로 제공자 계측기는 트레이스를 캡처하지 못합니다.

        이것을 `instrumentation.py`로 저장하세요. `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보내며, Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 함께 사용합니다.

        ```python title="instrumentation.py"
        import os

        from agent_framework.observability import enable_instrumentation
        from openinference.instrumentation.agent_framework import (
            AgentFrameworkToOpenInferenceProcessor,
        )
        from phoenix.otel import HTTPSpanExporter, SimpleSpanProcessor, register

        # Agent Framework reads the global tracer provider, so start with register()
        # to make Phoenix's provider the process-wide default.
        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "microsoft-agent-framework-app"),
        )

        # This processor rewrites Agent Framework's native spans into OpenInference
        # spans, so it must run before the exporter that sends spans to Phoenix.
        # Adding a processor replaces Phoenix's default exporter, so add it back after.
        tracer_provider.add_span_processor(AgentFrameworkToOpenInferenceProcessor())
        tracer_provider.add_span_processor(SimpleSpanProcessor(HTTPSpanExporter()))

        # enable_sensitive_data=True captures message content in spans. Required for
        # full observability; only enable when you trust the trace destination.
        enable_instrumentation(enable_sensitive_data=True)
        ```

        `enable_instrumentation()`은 `register()` 뒤에 실행해야 하고, 두 `add_span_processor` 호출은 이 순서를 유지해야 합니다. 스팬이 OpenInference 어트리뷰트 대신 원시 `gen_ai.*` 어트리뷰트로 Phoenix에 도착한다면 프로세서가 익스포터 뒤에 추가된 것입니다.

    3. **앱 실행**

        먼저 `instrumentation.py`를 임포트한 다음 평소처럼 에이전트를 만들고 실행하세요.

        ```python title="app.py"
        # Importing instrumentation first ensures tracing is set up
        # before `agent_framework` is imported.
        from instrumentation import tracer_provider  # noqa: I001

        import asyncio

        from agent_framework.openai import OpenAIChatClient

        async def main() -> None:
            # OpenAIChatClient reads OPENAI_API_KEY from the environment.
            agent = OpenAIChatClient(model="gpt-5.6-sol").as_agent(
                instructions="You are a concise factual assistant.",
            )
            response = await agent.run("Why is the ocean salty? Answer in two sentences.")
            print(response.text)

        asyncio.run(main())
        ```

    4. **트레이스 확인**

        각 `agent.run()` 호출은 Phoenix에 트레이스 하나로 나타납니다. `invoke_agent`라는 `AGENT` 스팬이 채팅 호출의 `LLM` 스팬을 감싸며, 시스템 메시지와 사용자 메시지, 응답, 모델 이름, 토큰 사용량이 담깁니다. `enable_sensitive_data=True`가 없으면 프롬프트와 응답이 스팬에서 제거됩니다.

        프로세서는 Agent Framework 작업을 OpenInference 스팬 종류에 매핑합니다.

        | Agent Framework 작업 | OpenInference 스팬 종류 |
        | :--- | :--- |
        | `invoke_agent` | `AGENT` |
        | `chat` | `LLM` |
        | `execute_tool` | `TOOL` |
        | `workflow.run`, `executor.process` | `CHAIN` |

        같은 `gen_ai.conversation.id`를 공유하는 에이전트는 하나의 Phoenix [세션](../../tracing/llm-traces/sessions.md)으로 묶입니다.

=== "C#"

    1. **설치**

        [Microsoft Agent Framework](https://learn.microsoft.com/en-us/agent-framework/overview/?pivots=programming-language-csharp) C# SDK는 GenAI 시맨틱 컨벤션을 따르는 OpenTelemetry 스팬을 내보냅니다. 스팬이 도착하면 Phoenix가 OpenInference로 변환하므로 OpenTelemetry SDK와 OTLP 익스포터만 있으면 됩니다. OpenInference 패키지는 필요하지 않습니다.

        .NET 10 SDK와 [OpenAI Platform](https://platform.openai.com/api-keys)에서 얻은 `OPENAI_API_KEY`가 필요합니다.

        콘솔 프로젝트를 만들고 Microsoft Agent Framework OpenAI 커넥터와 OpenTelemetry Protocol 익스포터를 추가합니다.

        ```bash
        dotnet new console --framework net10.0 --name MicrosoftAgentFramework
        cd MicrosoftAgentFramework
        dotnet add package Microsoft.Agents.AI.OpenAI --version 1.24.0
        dotnet add package OpenTelemetry.Exporter.OpenTelemetryProtocol --version 1.19.1
        ```

    2. **Phoenix에 연결**

        Phoenix 엔드포인트, 프로젝트 이름, OpenAI 키를 설정합니다.

        ```bash
        export PHOENIX_COLLECTOR_ENDPOINT="http://localhost:6006"
        export PHOENIX_PROJECT_NAME="microsoft-agent-framework-csharp"
        export OPENAI_API_KEY="<your-openai-api-key>"

        # Only if your Phoenix instance has authentication enabled
        # export PHOENIX_API_KEY="<your-phoenix-api-key>"
        ```

        `Program.cs`의 내용을 아래 코드로 바꾸세요. 이 코드는 `<PHOENIX_COLLECTOR_ENDPOINT>/v1/traces`로 스팬을 보내는 OTLP HTTP 익스포터를 구성하고, `openinference.project.name` 리소스 어트리뷰트로 Phoenix 프로젝트를 설정하고, `GetWeather` 함수 도구가 있는 에이전트 하나를 만듭니다. GPT-6.1 Sol에서 도구를 호출하려면 Responses API가 필요하므로 에이전트는 `GetResponsesClient()`를 사용합니다.

        !!! warning

            `EnableSensitiveData = true`는 프롬프트, 응답, 도구 인수, 도구 결과를 스팬에 기록합니다. 트레이스 대상을 신뢰할 때만 활성화하세요. 메시지 내용을 생략하려면 `false`로 설정하세요.

        ```csharp title="Program.cs"
        #pragma warning disable OPENAI001

        using Microsoft.Agents.AI;
        using Microsoft.Extensions.AI;
        using OpenAI;
        using OpenAI.Responses;
        using OpenTelemetry;
        using OpenTelemetry.Exporter;
        using OpenTelemetry.Resources;
        using OpenTelemetry.Trace;

        const string sourceName = "Microsoft.AgentFramework.Sample";
        var phoenixEndpoint = Environment.GetEnvironmentVariable("PHOENIX_COLLECTOR_ENDPOINT")
            ?? "http://localhost:6006";
        var phoenixApiKey = Environment.GetEnvironmentVariable("PHOENIX_API_KEY");
        var projectName = Environment.GetEnvironmentVariable("PHOENIX_PROJECT_NAME")
            ?? "microsoft-agent-framework-csharp";
        var openAiKey = Environment.GetEnvironmentVariable("OPENAI_API_KEY")!;

        using var tracerProvider = Sdk.CreateTracerProviderBuilder()
            .SetResourceBuilder(ResourceBuilder.CreateDefault()
                .AddService("microsoft-agent-framework-csharp")
                .AddAttributes(new Dictionary<string, object>
                {
                    ["openinference.project.name"] = projectName
                }))
            .AddSource(sourceName)
            .AddOtlpExporter(options =>
            {
                options.Endpoint = new Uri($"{phoenixEndpoint.TrimEnd('/')}/v1/traces");
                options.Protocol = OtlpExportProtocol.HttpProtobuf;
                if (!string.IsNullOrEmpty(phoenixApiKey))
                {
                    options.Headers = $"Authorization=Bearer {phoenixApiKey}";
                }
            })
            .Build();

        Console.WriteLine("Phoenix tracing initialized.");

        var openAiClient = new OpenAIClient(openAiKey);

        var agent = openAiClient.GetResponsesClient().AsAIAgent(
                model: "gpt-6.1-sol",
                name: "weather-agent",
                instructions:
                    "You are a concise weather assistant. Always call the GetWeather " +
                    "tool once before answering.",
                tools: [AIFunctionFactory.Create(WeatherTools.GetWeather)])
            .AsBuilder()
            .UseOpenTelemetry(
                sourceName, telemetry => telemetry.EnableSensitiveData = true)
            .Build();

        var result = await agent.RunAsync("What is the weather in San Francisco?");
        Console.WriteLine(result);
        ```

        `UseOpenTelemetry`는 에이전트를 계측하고 에이전트 호출, 각 채팅 호출, 각 함수 실행에 대한 스팬을 내보냅니다. 트레이서 제공자는 `UseOpenTelemetry`에 전달된 것과 같은 소스 이름을 수신하고 그 스팬을 Phoenix로 내보냅니다. `using var`는 프로그램이 종료될 때 트레이서 제공자를 폐기하며, 이때 마지막 스팬이 전송됩니다.

    3. **앱 실행**

        에이전트가 호출하는 함수 도구를 위해 `WeatherTools.cs`를 만듭니다.

        ```csharp title="WeatherTools.cs"
        using System.ComponentModel;

        static class WeatherTools
        {
            [Description("Returns the current weather for a city.")]
            public static string GetWeather(
                [Description("The city to check.")] string city) =>
                $"Sunny and 72°F in {city}.";
        }
        ```

        `MicrosoftAgentFramework` 디렉터리에서 프로젝트를 실행합니다.

        ```bash
        dotnet run
        ```

        다음과 같은 출력이 보여야 합니다.

        ```text
        Phoenix tracing initialized.
        It's sunny and 72°F in San Francisco.
        ```

    4. **트레이스 확인**

        Phoenix에서 `microsoft-agent-framework-csharp` 프로젝트를 여세요. 각 `agent.RunAsync()` 호출은 트레이스 하나로 나타납니다.

        | 스팬 | 스팬 종류 | 보여 주는 내용 |
        | :--- | :--- | :--- |
        | `invoke_agent weather-agent(...)` | `AGENT` | 실행의 루트 스팬. 에이전트 이름, 최종 응답, 모델, 총 토큰 사용량이 있습니다 |
        | `chat gpt-6.1-sol` | `LLM` | 각 모델 호출. 입력 및 출력 메시지, 모델 이름, 토큰 수가 있습니다. 에이전트는 도구를 요청하는 호출 한 번과 답변을 작성하는 호출 한 번을 수행합니다 |
        | `execute_tool GetWeather` | `TOOL` | 인수와 결과가 있는 함수 호출 |

    ### 문제 해결

    - **Phoenix에 트레이스가 없습니다.** `PHOENIX_COLLECTOR_ENDPOINT`가 Phoenix 인스턴스를 가리키고 `dotnet run`을 실행하는 셸과 같은 셸에 설정되어 있는지 확인하세요. 익스포터가 여기에 `/v1/traces`를 덧붙입니다. 인증이 활성화되어 있다면 `PHOENIX_API_KEY`를 설정하세요.
    - **에이전트 스팬이 없습니다.** `UseOpenTelemetry`에 전달한 소스 이름이 `.AddSource(sourceName)`으로 등록한 소스와 일치해야 합니다.
    - **스팬이 `default` 프로젝트로 들어갑니다.** `openinference.project.name` 리소스 어트리뷰트가 설정되어 있는지 확인하세요.
    - **프롬프트나 도구 내용이 없습니다.** 에이전트의 OpenTelemetry 구성에서 `EnableSensitiveData = true`를 설정하세요.
    - **OpenAI에서 `401`이 반환됩니다.** `OPENAI_API_KEY`가 유효하고 `gpt-6.1-sol`에 접근할 수 있는지 확인하세요. 필요하면 계정에서 사용할 수 있는 모델로 바꾸세요.

    C# 관측성 옵션은 [Microsoft Agent Framework 관측성](https://learn.microsoft.com/en-us/agent-framework/agents/observability?pivots=programming-language-csharp)을 참고하세요.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[Semantic Kernel](semantic-kernel.md)**

- **[AutoGen](autogen.md)**
