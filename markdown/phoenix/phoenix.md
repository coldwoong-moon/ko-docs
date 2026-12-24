<!-- 원문: https://arize.com/docs/phoenix | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Arize Phoenix란?

모범 사례를 활용해 더 나은 에이전트를 만드세요.

Phoenix는 AI 에이전트를 추적하고, 평가하고, 개선하기 위한 오픈 소스 플랫폼입니다. 모든 에이전트 실행을 추적하고 평가자, 사람의 주석, 사용자 피드백으로 점수를 매기세요. 실패한 실행을 데이터셋 예제로 저장한 다음 실험을 실행해 에이전트의 변경 사항을 그 예제로 평가하세요. 통과하면 변경 사항을 배포하세요. 평가자는 새 트래픽에 계속 점수를 매기므로 각 변경이 도움이 되었는지 알 수 있습니다.

[Phoenix 시작하기](get-started.md)
[Phoenix 셀프 호스팅하기](https://arize.com/docs/phoenix/self-hosting)

[다이어그램: Phoenix의 AI 엔지니어링 순환 과정](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/ai-engineering-ring.html?theme=light&layout=wide&v=9935531754e0370f)

## 에이전트에서 트레이스 보내기

Python, TypeScript, Java, Go, .NET에서 사용하는 프레임워크나 모델 제공자에 맞는 [OpenInference](https://arize.com/docs/phoenix/resources/openinference) 계측기를 추가하세요. 각 에이전트 실행은 Phoenix에 [트레이스](tracing/llm-traces.md)로 나타납니다. Claude Code, Codex, Cursor 같은 코딩 에이전트에서는 추적 훅을 사용해 각 턴을 캡처하세요.

[다이어그램: 에이전트가 Phoenix에 연결되는 방식과 Phoenix가 제공하는 기능](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/agent-connect.html?theme=light&layout=wide&v=103c1e6ac0b5be6e)

- 에이전트 프레임워크: [LangGraph](integrations/agent-frameworks/langgraph.md), [Claude Agent SDK](integrations/agent-frameworks/claude-agent-sdk.md), [OpenAI Agents](integrations/agent-frameworks/openai-agents.md), [Vercel AI SDK](https://arize.com/docs/phoenix/integrations/agent-frameworks/vercel), [Mastra](https://arize.com/docs/phoenix/integrations/agent-frameworks/mastra), [LlamaIndex](integrations/agent-frameworks/llamaindex.md), [LangChain](integrations/agent-frameworks/langchain.md), [CrewAI](integrations/agent-frameworks/crewai.md), [Google ADK](integrations/agent-frameworks/google-adk.md), [Pydantic AI](integrations/agent-frameworks/pydantic.md), [DSPy](integrations/agent-frameworks/dspy.md), [Microsoft Agent Framework](integrations/agent-frameworks/microsoft-agent-framework.md), [Bedrock AgentCore](https://arize.com/docs/phoenix/integrations/agent-frameworks/bedrock-agentcore), [LiveKit Agents](integrations/agent-frameworks/livekit-agents.md), [Pipecat](https://arize.com/docs/phoenix/integrations/agent-frameworks/pipecat)
- 모델 제공자: [OpenAI](integrations/llm-providers/openai.md), [Anthropic](integrations/llm-providers/anthropic.md), [Amazon Bedrock](integrations/llm-providers/amazon-bedrock.md), [Google Gemini](integrations/llm-providers/google-gen-ai.md), [Vertex AI](integrations/llm-providers/vertexai.md), [Mistral AI](integrations/llm-providers/mistralai.md), [Groq](integrations/llm-providers/groq.md), [xAI](integrations/llm-providers/xai.md), [Ollama](integrations/llm-providers/ollama.md), [vLLM](integrations/llm-providers/vllm.md), [LiteLLM](integrations/llm-providers/litellm.md), [OpenRouter](integrations/llm-providers/openrouter.md)
- 코딩 에이전트와 앱 빌더: [Claude Code](https://arize.com/docs/phoenix/integrations/coding-agents/claude-code), [Codex](https://arize.com/docs/phoenix/integrations/coding-agents/codex), [Cursor](https://arize.com/docs/phoenix/integrations/coding-agents/cursor), [GitHub Copilot](https://arize.com/docs/phoenix/integrations/coding-agents/copilot), [Gemini CLI](https://arize.com/docs/phoenix/integrations/coding-agents/gemini), [OpenCode](https://arize.com/docs/phoenix/integrations/coding-agents/opencode), [n8n](https://arize.com/docs/phoenix/integrations/platforms/n8n), [Dify](https://arize.com/docs/phoenix/integrations/platforms/dify), [Langflow](https://arize.com/docs/phoenix/integrations/platforms/langflow), [Open WebUI](https://arize.com/docs/phoenix/integrations/platforms/openwebui)

[더 많은 통합 보기](integrations.md)

## Phoenix로 할 수 있는 일

추적부터 시작하세요. 평가와 실험은 필요할 때 추가하면 됩니다.

=== "Tracing"

    [동영상: 트레이스 테이블에서 지원 에이전트의 트레이스를 열고 실패한 도구 호출과 모델 호출을 선택하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/home/trace-a-run.mp4)

    *지원 에이전트의 실행 하나를 단계별로 본 모습*

    트레이스는 에이전트의 실행 하나를 모델 호출, 검색, 도구 호출, 직접 작성한 코드까지 단계별로 기록합니다. 트레이스를 열어 실행이 어느 단계에서 잘못되었는지, 시간과 토큰이 어디에 쓰였는지 찾으세요.

    Phoenix는 한 대화의 트레이스를 [세션](tracing/llm-traces/sessions.md)으로 묶으므로 멀티턴 대화를 처음부터 끝까지 따라갈 수 있습니다. 또한 각 트레이스, 세션, 프로젝트의 토큰 비용을 합산합니다.

    - [추적 설정하기](get-started/get-started-tracing.md)
    - [에이전트 관찰하기](tracing/llm-traces.md)
    - [세션](tracing/llm-traces/sessions.md)
    - [비용 추적](tracing/how-to-tracing/cost-tracking.md)

=== "Evaluation"

    [동영상: 대상, 필터, 샘플링 비율을 지정해 내장 correctness 평가자를 support-agent 프로젝트에 추가하는 모습. 새 트레이스에 주석이 달리고, 필터가 잘못된 답변을 나열하며, 평가자 페이지가 시간에 따른 점수를 차트로 보여 줍니다.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/home/project-evaluators-walkthrough.mp4)

    *지원 에이전트에 프로젝트 평가자를 추가하면 새 트레이스에 주석이 도착하고, 실패가 필터링되며, 시간에 따른 점수가 차트로 표시됩니다*

    프로젝트 평가자는 새 스팬, 트레이스, 세션이 도착할 때 점수를 매깁니다. LLM, 코드, 내장, 결정 평가자를 사용할 수 있으며, 필터와 샘플링 비율로 점수를 매길 대상을 고릅니다. 각 결과는 레이블, 점수 또는 둘 다로 이루어진 [주석](tracing/concepts-tracing/annotations-concepts.md)으로 저장됩니다. 사람도 주석을 추가합니다. 검토자는 UI에서 [사람의 주석](tracing/how-to-tracing/feedback-and-annotations/annotating-in-the-ui.md)으로 트레이스에 레이블을 붙이고, 애플리케이션은 싫어요 같은 [사용자 피드백](tracing/how-to-tracing/feedback-and-annotations/capture-feedback.md)을 답변을 생성한 스팬에 기록합니다. 어떤 주석으로든 스팬, 트레이스, 세션을 필터링해 실패를 찾고, 평가자 페이지나 프로젝트의 **Metrics** 탭에서 시간에 따른 각 점수를 살펴보세요.

    - [실시간 트레이스 평가하기](get-started/get-started-project-evaluators.md)
    - [프로젝트 평가자](evaluation/project-evaluators/overview.md)
    - [프로젝트 평가자 모니터링하기](evaluation/project-evaluators/monitor.md)
    - [UI에서 주석 달기](tracing/how-to-tracing/feedback-and-annotations/annotating-in-the-ui.md) 또는 [사용자 피드백 기록하기](tracing/how-to-tracing/feedback-and-annotations/capture-feedback.md)

=== "Experiments"

    ![docs-assistant-qa 데이터셋에서 프롬프트 v1과 프롬프트 v2를 비교한 보기. 충실도가 0.58에서 0.95로 올라갑니다. 표시된 예제에서 v1은 존재하지 않는 버스트 추가 기능을 지어내 심사자가 충실하지 않다고 레이블을 붙였고, v2는 문서 발췌문을 근거로 답합니다.](../../phoenix/img/assets_images_phoenix-docs-images_home_compare-experiments-2026-12.webp)

    *같은 데이터셋에서 비교한 문서 어시스턴트 프롬프트의 두 버전*

    데이터셋에는 프로덕션에서 실패한 트레이스처럼 에이전트가 처리해야 하는 예제가 담깁니다. 실험은 에이전트의 한 버전을 모든 예제에 대해 실행하고 각 출력을 평가합니다. 두 실험을 비교하면 에이전트의 변경이 각 점수를 얼마나 움직였는지, 어떤 예제를 고치거나 망가뜨렸는지 알 수 있습니다.

    - [실험 실행하기](get-started/get-started-experiments.md)
    - [실험 개요](datasets-and-experiments/overview-datasets.md)
    - [데이터셋 평가자](datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md)

=== "Prompts"

    [동영상: 플레이그라운드에서 docs-assistant 프롬프트의 두 버전을 데이터셋에 대해 나란히 실행하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/home/compare-prompt-versions.mp4)

    *데이터셋에 대해 나란히 실행한 프롬프트의 두 버전*

    플레이그라운드는 데이터셋에 대해 프롬프트 버전을 나란히 실행하고, 데이터셋 평가자가 각 답변에 점수를 매깁니다. 프롬프트의 변경을 저장할 때마다 새 버전이 되며, `production` 같은 태그가 에이전트가 불러올 버전을 표시합니다. 결정 모델이 답하는 타입이 지정된 질문인 결정(decision)도 같은 플레이그라운드에서 버전과 태그를 사용해 실행됩니다.

    - [플레이그라운드 사용하기](prompt-engineering/how-to-prompts/using-the-playground.md)
    - [프롬프트에 태그 붙이기](prompt-engineering/how-to-prompts/tag-a-prompt.md)
    - [결정 만들기](prompt-engineering/how-to-prompts/create-a-decision.md)

=== "Evaluation tests"

    ![여섯 번의 테스트 실행 후 support-agent-regression 데이터셋의 Experiments 탭. 각 실행의 통과율, cites-policy 점수, 지연 시간 차트가 여섯 실험의 테이블 위에 표시됩니다.](../../phoenix/img/assets_images_phoenix-docs-images_home_ci-test-runs-2026-12.webp)

    *실험으로 기록된 지원 에이전트의 여섯 번의 테스트 실행*

    평가를 테스트로 작성하고 에이전트를 변경할 때마다 노트북에서, 일정에 따라, 또는 배포 전 CI에서 실행하세요. pytest, Vitest, Jest로 테스트를 작성하거나 [Harbor](https://harborframework.com/)로 작업에 대해 에이전트를 실행하세요. Harbor는 각 작업을 새 샌드박스에서 여러 번 실행하고 에이전트가 남긴 파일, 데이터, 서비스를 채점합니다. Phoenix는 각 테스트 실행을 실험으로 기록하므로 변경이 점수를 올렸는지 내렸는지 알 수 있습니다. 테스트가 실패하거나 통과율이 임계값보다 낮으면 CI 작업이 실패합니다.

    - [CI에서 평가하기](evaluation/integrations/overview.md)
    - [pytest](evaluation/integrations/pytest.md)
    - [Vitest와 Jest](evaluation/integrations/vitest-jest.md)
    - [Harbor](evaluation/integrations/harbor-ci.md)

=== "Agents"

    [동영상: PXI가 지원 에이전트의 실패한 답변들의 공통점을 찾은 다음 사용자가 승인하면 정책 관련 실패를 데이터셋에 저장하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/home/pxi-failed-answers-walkthrough.mp4)

    *지원 에이전트의 실패한 답변들의 공통점을 찾은 다음 정책 관련 실패를 데이터셋에 저장하는 PXI*

    앱 안에 있는 에이전트인 [PXI](pxi.md)는 지금 보고 있는 페이지를 읽고 트레이스, 데이터셋, 실험을 대신 쿼리합니다. 기본적으로 무엇이든 변경하기 전에 승인을 요청합니다. 코딩 에이전트에 같은 데이터를 제공하려면 Phoenix에 내장된 [MCP 서버](integrations/mcp.md)에 연결하거나 [`px` CLI](integrations/developer-tools/cli.md)를 설치하세요. MCP 서버는 Phoenix REST API가 할 수 있는 모든 일을 할 수 있습니다.

    - [PXI 사용하기](pxi.md)
    - [코딩 에이전트 연결하기](integrations/developer-tools/coding-agents.md)
    - [Phoenix CLI](integrations/developer-tools/cli.md)

## 어디서나 Phoenix 실행하기

Phoenix는 SQL 데이터베이스인 SQLite 또는 PostgreSQL에 데이터를 저장하는 컨테이너 기반 서비스입니다. 노트북, Docker, Kubernetes에서 실행할 수 있습니다. 싱글 사인온, 역할, 데이터 보존 정책을 포함한 모든 기능을 무료로 [셀프 호스팅](https://arize.com/docs/phoenix/self-hosting)할 수 있습니다. 데이터는 자체 인프라에 남으며, Phoenix는 인터넷 접근 없이도 실행할 수 있습니다.

관리형 플랫폼이 필요하다면 Arize AX를 사용하세요. 같은 OpenTelemetry 및 OpenInference 데이터를 읽으므로 계측은 그대로 유지됩니다.

- **[Phoenix 셀프 호스팅하기](https://arize.com/docs/phoenix/self-hosting)**

    자체 인스턴스를 배포하고, 설정하고, 보호합니다

- **[Arize AX](https://arize.com/products/ax?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=home)**

    Arize의 관리형 엔터프라이즈 플랫폼

- **[Arize Phoenix와 Arize AX](resources/frequently-asked-questions/what-is-the-difference-between-phoenix-and-arize.md)**

    두 플랫폼의 비교와 선택 방법

## Arize Phoenix를 선택하는 이유

Phoenix는 에이전트 관측과 추적 분야의 선도 기업인 [Arize AI](https://arize.com/phoenix/)가 만들고 지원합니다. 같은 팀이 [OpenInference](https://arize.com/docs/phoenix/resources/openinference)를 만들고 유지 관리합니다.

- **완전한 오픈 소스** [전체 소스](https://github.com/Arize-ai/phoenix)를 읽어 Phoenix를 처음부터 끝까지 이해하고, [ELv2](https://arize.com/docs/phoenix/self-hosting/license)에 따라 포크하고, [수정 사항을 기여하세요](https://github.com/Arize-ai/phoenix/blob/main/CONTRIBUTING.md).
- **특정 공급업체에 종속되지 않음** 관측 플랫폼을 바꾸지 않고도 [모델 제공자나 에이전트 프레임워크](integrations.md)를 전환할 수 있습니다.
- **무료 셀프 호스팅** 라이선스 서버나 기능 제한 없이 자체 인프라에서 [Phoenix의 모든 기능을 실행하세요](https://arize.com/docs/phoenix/self-hosting).
- **코딩 에이전트에 맞춘 설계** [Claude Code, Codex, Cursor](integrations/developer-tools/coding-agents.md)를 Phoenix에 연결해 실패한 트레이스를 살펴보고, 수정안을 제안하고, 실제 예제로 테스트하세요.
- **직접 제어하는 데이터** [트레이스를 저장할 위치](https://arize.com/docs/phoenix/self-hosting/security/privacy)와 [보관 기간](settings/data-retention.md)을 선택하세요.
- **개방형 표준 기반** Phoenix를 도입할 때 기존 [OpenTelemetry 계측](tracing/llm-traces.md)을 그대로 유지하세요.
- **비동기 트레이스 업로드** [일괄 처리를 켜면](https://arize.com/docs/phoenix/production-guide#enable-batch-processing) 트레이스가 백그라운드에서 업로드되는 동안에도 에이전트가 계속 실행됩니다.
- **지속적인 배포** [새 버전과 통합](https://arize.com/docs/phoenix/release-notes)을 계속 출시하므로 새 모델과 프레임워크가 등장하는 대로 도입할 수 있습니다.

## 워크플로 배우기

Phoenix Academy는 쇼핑 어시스턴트 에이전트인 Wonder Toys를 첫 트레이스부터 테스트를 마치고 배포할 준비가 된 변경까지 따라갑니다. 바로 빠른 시작으로 이동해도 됩니다.

- **[Phoenix Academy](https://arize.com/docs/phoenix/learn)**

    한 단계씩 에이전트를 개선합니다

- **[추적 설정하기](get-started/get-started-tracing.md)**

    Phoenix에 첫 트레이스를 보냅니다

- **[실시간 트레이스 평가하기](get-started/get-started-project-evaluators.md)**

    새 트래픽에 프로젝트 평가자를 추가합니다

- **[실험 실행하기](get-started/get-started-experiments.md)**

    하나의 데이터셋에서 에이전트의 두 버전을 비교합니다

## 자주 묻는 질문

??? note "Phoenix는 무료인가요?"

    예. 싱글 사인온, 역할, 데이터 보존 정책을 포함한 모든 기능을 무료로 [셀프 호스팅](https://arize.com/docs/phoenix/self-hosting)할 수 있습니다. Phoenix에는 사용자 수에 따른 요금, 사용량 제한, 라이선스 키가 없습니다. 실행하는 인프라 비용만 지불하면 됩니다.

??? note "Phoenix는 어떤 라이선스를 사용하나요?"

    Phoenix는 [Elastic License 2.0](https://arize.com/docs/phoenix/self-hosting/license)으로 배포되며 [전체 소스](https://github.com/Arize-ai/phoenix)는 GitHub에 있습니다. 소스를 읽고, 변경하고, 자기 팀이나 회사를 위해 무료로 실행할 수 있습니다. 이 라이선스는 Phoenix를 호스팅 서비스로 다른 회사에 제공하는 것을 허용하지 않습니다. Phoenix 클라이언트와 OpenTelemetry 패키지, [OpenInference](https://arize.com/docs/phoenix/resources/openinference) 계측기는 Apache 2.0 라이선스를 사용합니다.

??? note "Phoenix는 어떻게 배포하나요?"

    Phoenix는 컨테이너 하나입니다. 데이터를 SQLite에, 프로덕션에서는 PostgreSQL에 저장하며 다른 서비스는 필요하지 않습니다. [터미널](https://arize.com/docs/phoenix/self-hosting/deployment-options/terminal)이나 [Docker](https://arize.com/docs/phoenix/self-hosting/deployment-options/docker)로 시작하세요. 또는 [Kubernetes](https://arize.com/docs/phoenix/self-hosting/deployment-options/kubernetes-helm), [AWS](https://arize.com/docs/phoenix/self-hosting/deployment-options/aws-with-cloudformation), [Google Cloud Run](https://arize.com/docs/phoenix/self-hosting/deployment-options/google-cloud-run), [Azure](https://arize.com/docs/phoenix/self-hosting/deployment-options/azure), [Railway](https://arize.com/docs/phoenix/self-hosting/deployment-options/railway), [Render](https://arize.com/docs/phoenix/self-hosting/deployment-options/render)에 배포하세요.

??? note "데이터는 어디로 가나요?"

    트레이스, 프롬프트, 데이터셋, 평가 결과는 자체 데이터베이스에 남습니다. Phoenix는 이를 Arize나 제3자에게 보내지 않습니다. 기본적으로 웹 인터페이스는 페이지 조회 같은 기본적인 사용 분석 정보를 보냅니다. 끄려면 `PHOENIX_TELEMETRY_ENABLED=false`로 설정하세요. Phoenix는 [인터넷 접근 없이도](https://arize.com/docs/phoenix/self-hosting/security/privacy#air-gapped-deployments) 실행할 수 있습니다.

??? note "Phoenix는 제가 쓰는 프레임워크와 모델 제공자에서 동작하나요?"

    예. Phoenix는 OpenTelemetry로 트레이스를 받으므로 하나의 프레임워크나 모델 제공자에 묶이지 않습니다. [OpenInference](https://arize.com/docs/phoenix/resources/openinference)에는 Python, TypeScript, Java, Go, .NET의 주요 에이전트 프레임워크와 모델 제공자를 위한 계측기가 있습니다. 에이전트가 이미 OpenTelemetry 트레이스를 보내고 있다면 내보내기의 대상을 Phoenix로 지정하세요. 사용 중인 스택은 [통합](integrations.md)에서 찾아보세요.

??? note "추적이 에이전트를 느리게 만드나요?"

    아니요. [일괄 처리를 켜면](https://arize.com/docs/phoenix/production-guide#enable-batch-processing) 스팬이 백그라운드에서 업로드되며 에이전트는 Phoenix를 기다리지 않습니다.

??? note "코딩 에이전트가 Phoenix를 사용할 수 있나요?"

    예. [Claude Code, Codex, Cursor 및 다른 코딩 에이전트](integrations/developer-tools/coding-agents.md)를 Phoenix에 내장된 [MCP 서버](integrations/mcp.md)에 연결하거나 [`px` CLI](integrations/developer-tools/cli.md)와 [Phoenix 스킬](integrations/developer-tools/skills.md)을 설치하세요. 그러면 코딩 에이전트가 트레이스를 읽고, 실험을 실행하고, 프롬프트를 변경할 수 있습니다. Phoenix UI에서는 [PXI](pxi.md)가 같은 작업을 대신합니다.

??? note "관리형 플랫폼을 원하면 어떻게 하나요?"

    Arize AX를 사용하세요. 같은 OpenTelemetry 및 OpenInference 데이터를 읽으므로 옮겨도 계측은 그대로 유지됩니다. [Arize Phoenix와 Arize AX](resources/frequently-asked-questions/what-is-the-difference-between-phoenix-and-arize.md)에서 두 제품을 비교합니다.
