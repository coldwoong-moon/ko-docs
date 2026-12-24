<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/bedrock-agentcore | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Bedrock AgentCore

AWS Bedrock AgentCore Runtime에 배포하는 Strands 에이전트를 추적하고, 각 호출의 에이전트, 체인, LLM 스팬을 Phoenix로 보냅니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 에이전트, 체인, LLM 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-strands-agents) |

[AWS Bedrock AgentCore](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/)는 에이전트 애플리케이션을 위한 관리형 런타임입니다. 에이전트 코드는 AWS가 프로비저닝하고 운영하는 컨테이너화된 서비스로 실행됩니다. AgentCore는 Strands Agents, CrewAI, LangGraph, LlamaIndex, Google ADK, OpenAI Agents SDK와 함께 동작합니다. 에이전트는 [Strands Agents 통합](strands-agents.md)과 같은 스팬 프로세서를 통해 스팬을 Phoenix로 내보냅니다.

!!! note

    이것은 배포 워크플로입니다. AgentCore 스타터 툴킷은 에이전트 파일을 AWS로 보냅니다. ECR 저장소를 프로비저닝하고, 에이전트 컨테이너를 빌드하여 푸시하고, IAM 실행 역할을 만들고, 런타임을 시작합니다. 배포된 컨테이너는 네트워크를 통해 스팬을 보내므로, 공개 엔드포인트가 있는 셀프 호스팅 Phoenix처럼 접근할 수 있는 Phoenix 인스턴스가 필요합니다. `localhost` Phoenix는 에이전트를 로컬에서 실행할 때만 동작합니다.

=== "Python"

    1. **설치**

        다음이 필요합니다.

        - Python 3.10 이상.
        - AWS가 접근할 수 있는 Phoenix 인스턴스와, 인스턴스에 인증이 켜져 있다면 Phoenix API 키.
        - 에이전트가 사용하는 모델에 대한 [Bedrock 모델 액세스](https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html), AWS 리전의 Bedrock AgentCore, 그리고 ECR 저장소, 실행 역할, AgentCore 런타임을 만들 수 있는 IAM 권한이 있는 AWS 계정. 현재 지원 리전은 [Bedrock AgentCore 문서](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/)에 나열되어 있습니다.
        - 로컬에서 실행 중인 Docker. 스타터 툴킷은 에이전트 컨테이너 이미지를 ECR로 푸시하기 전에 사용자의 컴퓨터에서 빌드합니다.

        ```bash
        pip install bedrock-agentcore bedrock-agentcore-starter-toolkit openinference-instrumentation-strands-agents strands-agents arize-phoenix-otel
        ```

        런타임 의존성을 프로젝트의 `requirements.txt`에 넣으세요. 스타터 툴킷이 배포 시 AgentCore 컨테이너에 설치합니다.

        ```text title="requirements.txt"
        bedrock-agentcore
        openinference-instrumentation-strands-agents
        strands-agents
        arize-phoenix-otel
        ```

    2. **Phoenix에 연결**

        Phoenix와 AWS 자격 증명을 환경 변수로 설정하세요.

        ```bash
        export PHOENIX_COLLECTOR_ENDPOINT=https://phoenix.example.com
        export PHOENIX_API_KEY=[your_phoenix_api_key]
        export PHOENIX_PROJECT_NAME=bedrock-agentcore

        # AWS credentials, either long-lived or SSO/STS temporary credentials
        export AWS_ACCESS_KEY_ID=[your_aws_access_key_id]
        export AWS_SECRET_ACCESS_KEY=[your_aws_secret_access_key]
        export AWS_REGION=us-west-2  # an AgentCore region
        export AWS_SESSION_TOKEN=[your_session_token]  # only for SSO, STS, or federated credentials
        ```

        에이전트의 런타임 파일을 `strands_claude.py`로 저장하세요. AgentCore는 이 파일을 배포 가능한 컨테이너로 패키징합니다. `register()`는 `PHOENIX_COLLECTOR_ENDPOINT`, `PHOENIX_API_KEY`, `PHOENIX_PROJECT_NAME`을 읽고 Phoenix 트레이서 제공자를 전역으로 설치합니다. AgentCore는 기본적으로 자체 트레이서 제공자를 등록하므로, 다음 단계에서 배포할 때 내장 OpenTelemetry를 끕니다.

        !!! info

            프로세서 순서가 중요합니다. `register()`는 익스포터가 연결된 기본 프로세서를 설치합니다. `StrandsAgentsToOpenInferenceProcessor()`가 그 기본 프로세서를 대체하고, 그 뒤에 추가하는 `BatchSpanProcessor`가 변환된 OpenInference 스팬을 Phoenix로 내보냅니다.

        `BatchSpanProcessor`는 타이머에 따라 내보내므로, 진입점은 반환하기 전에 `tracer_provider.force_flush()`를 호출합니다. 그러면 각 호출의 스팬이 호출이 끝날 때 Phoenix에 도착합니다.

        ```python title="strands_claude.py"
        import os
        from typing import Any

        from bedrock_agentcore.runtime import BedrockAgentCoreApp
        from openinference.instrumentation.strands_agents import (
            StrandsAgentsToOpenInferenceProcessor,
        )
        from phoenix.otel import BatchSpanProcessor, HTTPSpanExporter, register
        from strands import Agent
        from strands.models.bedrock import BedrockModel

        # register() reads PHOENIX_PROJECT_NAME, PHOENIX_COLLECTOR_ENDPOINT, and
        # PHOENIX_API_KEY from the environment, and makes Phoenix the global tracer
        # provider so Strands' internal tracer finds it.
        tracer_provider = register()

        # This processor rewrites Strands' native spans into OpenInference spans, so it
        # must run before the Phoenix exporter that sends spans to your collector.
        tracer_provider.add_span_processor(StrandsAgentsToOpenInferenceProcessor())
        tracer_provider.add_span_processor(BatchSpanProcessor(HTTPSpanExporter()))

        # AgentCore calls strands_agent_bedrock for every /invocations request.
        app = BedrockAgentCoreApp()

        @app.entrypoint
        def strands_agent_bedrock(payload: dict[str, Any], context: Any = None) -> str:
            agent = Agent(
                name="OceanAssistant",
                model=BedrockModel(
                    model_id="us.anthropic.claude-sonnet-4-6",
                    region_name=os.environ.get("AWS_REGION", "us-west-2"),
                ),
                system_prompt="Answer concisely in two sentences.",
            )
            response = agent(payload.get("prompt", ""))
            # Export this invocation's spans now, not on the batch timer.
            tracer_provider.force_flush()
            return str(response)

        if __name__ == "__main__":
            app.run()
        ```

    3. **앱 실행**

        배포하기 전에 에이전트를 테스트하려면 같은 파일을 로컬에서 실행하세요. `app.run()`은 AgentCore가 사용하는 것과 같은 `/invocations` 계약으로 포트 8080에서 에이전트를 제공합니다. 로컬에서는 `PHOENIX_COLLECTOR_ENDPOINT`를 `http://localhost:6006`으로 설정할 수 있습니다.

        ```bash
        python strands_claude.py
        ```

        다른 터미널에서 요청을 보내세요.

        ```bash
        curl -X POST http://localhost:8080/invocations \
          -H "Content-Type: application/json" \
          -d '{"prompt": "Why is the ocean salty? Answer in two sentences."}'
        ```

        !!! warning

            `BedrockModel(region_name=...)`의 리전과 AgentCore Runtime의 리전은 같아야 합니다. 다르면 모델 호출이 `ValidationException`으로 실패합니다.

        배포하려면 이것을 `deploy.py`로 저장하세요. AgentCore 배포를 구성하고 시작한 다음 에이전트를 한 번 호출합니다. 스타터 툴킷은 첫 실행에서 ECR 저장소와 실행 역할을 만듭니다.

        ```python title="deploy.py"
        import os

        from bedrock_agentcore_starter_toolkit import Runtime
        from boto3.session import Session

        region = Session().region_name

        agentcore_runtime = Runtime()

        agentcore_runtime.configure(
            entrypoint="strands_claude.py",
            auto_create_execution_role=True,
            auto_create_ecr=True,
            requirements_file="requirements.txt",
            region=region,
            agent_name="strands_agentcore_phoenix_observability",
            memory_mode="NO_MEMORY",
            # Disable AgentCore's built-in OpenTelemetry, because strands_claude.py
            # registers its own Phoenix tracer provider.
            disable_otel=True,
        )

        # Pass the Phoenix settings to the deployed container as environment variables.
        agentcore_runtime.launch(
            env_vars={
                "PHOENIX_COLLECTOR_ENDPOINT": os.environ["PHOENIX_COLLECTOR_ENDPOINT"],
                "PHOENIX_API_KEY": os.environ["PHOENIX_API_KEY"],
                "PHOENIX_PROJECT_NAME": os.environ["PHOENIX_PROJECT_NAME"],
                # AWS recommends this when you use a non-AWS observability backend,
                # so AgentCore doesn't also export to CloudWatch.
                "DISABLE_ADOT_OBSERVABILITY": "true",
            },
        )

        # invoke() posts to the AgentCore Runtime endpoint and returns the response.
        result = agentcore_runtime.invoke({"prompt": "Why is the ocean salty? Answer in two sentences."})
        print(result)
        ```

        ```bash
        python deploy.py
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 호출은 트레이스 하나이며 [Strands Agents](strands-agents.md) 트레이스와 형태가 같습니다. `invoke_agent OceanAssistant` 에이전트 스팬이 `execute_event_loop_cycle` 체인 스팬과, `us.anthropic.claude-sonnet-4-6` 호출에 대한 `chat` LLM 스팬을 감싸며, 프롬프트, 응답, 토큰 사용량이 있습니다. `launch` 이후 첫 호출은 컨테이너가 시작되는 동안 1~2분이 걸릴 수 있습니다.

    ### 문제 해결

    - **`Overriding of current TracerProvider is not allowed`.** AgentCore는 시작할 때 자체 트레이서 제공자를 등록합니다. `register()`가 Phoenix 트레이서 제공자를 설치할 수 있도록 `configure(...)`에 `disable_otel=True`를 전달하고, `launch(...)`의 `env_vars`에 `DISABLE_ADOT_OBSERVABILITY=true`를 설정하세요.
    - **배포된 에이전트에서 스팬이 오지 않음.** `PHOENIX_COLLECTOR_ENDPOINT`가 AWS가 접근할 수 있는 Phoenix 인스턴스를 가리키는지(`localhost`가 아닌지), `env_vars`가 `PHOENIX_API_KEY`를 전달하는지 확인하세요.
    - **에이전트를 호출할 때 Bedrock에서 `AccessDeniedException` 발생.** 자동으로 만들어진 실행 역할에는 최소한의 권한만 있습니다. `bedrock:InvokeModel`과 `bedrock:InvokeModelWithResponseStream`을 연결하세요. 역할 ARN은 `configure(...)`의 반환값에 있습니다.
    - **호출의 스팬이 늦게 도착함.** `BatchSpanProcessor`는 타이머에 따라 내보냅니다. `strands_claude.py`처럼 `@app.entrypoint` 함수가 반환하기 전에 `tracer_provider.force_flush()`를 호출하세요.

## 관련 문서

- **[Amazon Bedrock](../llm-providers/amazon-bedrock.md)**
