<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-design-agent | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 오픈 소스 디자인 에이전트 배포하기

오픈 소스 디자인 에이전트인 Content Studio를 LangSmith Managed Agents 프로젝트로 Slack에 배포합니다.

[Content Studio](https://github.com/langchain-ai/design-agent)는 LangSmith Managed Agents로 만든 오픈 소스 디자인 에이전트입니다. 팀이 Slack에서 작업을 요청하면 에이전트가 완성된 파일을 스레드에 돌려줍니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

<iframe src="https://www.youtube.com/embed/emId9_O2sU8" title="We Open Sourced Our Design Brain"></iframe>

## 에이전트 배포하기

시작하기 전에 다음이 준비되어 있는지 확인하세요.

- [LangSmith Cloud](cloud.md) 계정과 배포할 수 있는 [개인 액세스 토큰](create-account-api-key.md)(`lsv2_pt_…`). 서비스 키로는 Slack 앱을 설정할 수 없습니다.
- 모델 제공업체의 키. [LLM Gateway](llm-gateway.md)에서는 에이전트가 대신 LangSmith 키를 사용합니다.
- Slack 워크스페이스에 앱을 설치할 권한, 또는 에이전트의 Slack 앱을 승인할 수 있는 워크스페이스 관리자.

Claude Code, Codex, Cursor 같은 코딩 에이전트로 배포하려면 이 프롬프트를 붙여 넣으세요. 에이전트를 설치하고, 설정을 확인하며, 비용이 청구되거나 배포가 일어나는 작업 전에는 먼저 묻습니다.

??? note "코딩 에이전트로 디자인 에이전트 배포하기"

    LangSmith Managed Agents로 오픈 소스 디자인 에이전트를 내 Slack 워크스페이스에 배포하세요.

    1. `curl -fsSL https://raw.githubusercontent.com/langchain-ai/design-agent/main/install.sh | bash`로 설치한 다음, 만들어진 `design-agent` 폴더에서 작업하세요.
    2. `AGENTS.md`를 읽고 `design-agent-deploy` 스킬을 따르세요.
    3. 어떤 키가 필요한지 알려 주세요. 키는 제가 터미널에서 `uv run design-agent config set <KEY>`로 직접 입력하겠습니다. 채팅에 키를 붙여 넣으라고 요청하지 마세요.
    4. `uv run design-agent doctor`를 실행하고 지적된 문제를 고치세요. `mda-deploy` 줄에 배포에 아직 필요한 것이 나열됩니다.
    5. 첫 배포인 `uv run mda deploy --agent-server-type dedicated`는 제가 제 터미널에서 직접 실행하게 하세요. 이 명령은 에이전트의 컴퓨터를 빌드하고 Slack 앱을 설정합니다(호스팅 비용이 청구됩니다). 이후 배포는 먼저 저에게 물어보세요.
    6. 배포가 완료되면 Slack에서 에이전트에게 메시지를 보내고 첫 요청을 하는 과정을 안내해 주세요.

직접 배포하려면 다음과 같이 합니다.

1. **프로젝트 설치하기**

    설치 프로그램은 필요하면 uv를 설치한 다음 저장소를 복제하고 설정합니다.

    ```bash
    curl -fsSL https://raw.githubusercontent.com/langchain-ai/design-agent/main/install.sh | bash
    cd design-agent
    ```

2. **키 추가하기**

    ```bash
    uv run design-agent config set LANGSMITH_API_KEY ANTHROPIC_API_KEY
    ```

    명령이 각 키를 묻고 입력 내용을 숨깁니다. [LLM Gateway](llm-gateway.md)에서는 제공업체 키를 건너뛰고 대신 `uv run design-agent config set DESIGN_AGENT_MODEL=langsmith:anthropic/claude-opus-5-5`를 실행하세요.

    `mda deploy`는 배포에 서명하는 `LANGSMITH_API_KEY`를 제외하고 `.env`의 모든 키를 배포 시크릿으로 전달합니다. 배포 자체에는 셸에 설정된 `LANGSMITH_*` 변수가 `.env`보다 우선합니다. 셸에 `LANGSMITH_ENDPOINT` 같은 변수가 하나라도 설정되어 있으면 `LANGSMITH_API_KEY`도 셸에 설정하세요.

3. **배포하기**

    ```bash
    uv run mda deploy --agent-server-type dedicated
    ```

    첫 배포는 `sandbox/setup.sh`로 Chrome, FFmpeg, HyperFrames를 갖춘 에이전트의 컴퓨터를 빌드하며 10~15분이 걸립니다. 이후 배포는 그 파일이 바뀔 때만 다시 빌드합니다. Dedicated [Agent Server](agent-server.md)는 메시지 사이에도 계속 실행되며, 에이전트의 백그라운드 작업과 확인 작업에 이것이 필요합니다.

    첫 배포는 에이전트의 Slack 앱도 프로비저닝합니다. 명령이 Slack 링크를 출력하면 Slack에 로그인된 브라우저에서 열어 앱을 승인하세요. 명령은 승인을 기다립니다. 워크스페이스 관리자가 먼저 앱을 승인해야 할 수도 있습니다.

4. **첫 요청 보내기**

    첫 배포가 끝나면 에이전트가 다이렉트 메시지를 보냅니다. 거기에 답하거나, 에이전트를 채널에 초대하고 제품 출시 그래픽 같은 요청과 함께 멘션하세요. 진행 상황과 완성된 파일이 같은 스레드에 나타납니다.

    ![Slack 스레드. 한 사람이 Content Studio에 Managed Agents의 제품 출시 그래픽을 요청합니다. 에이전트는 단계를 완료로 표시하고, 가로형과 정사각형, 밝은 버전과 어두운 버전으로 된 네 가지 그래픽을 첨부하고, 디자인에 담긴 아이디어를 설명합니다.](../../langsmith/img/design-agent-slack-thread.png.webp)

    *Slack 스레드 예: 진행 상황에 이어 완성된 파일.*

## 디자인 에이전트 사용자 지정하기

대부분의 변경은 저장소의 파일을 편집하는 일입니다. 흔한 변경은 다음과 같습니다.

- **브랜드 팩**: 색상, 글꼴, 로고, 어조는 `workspace/brand/`에 있습니다. 코딩 에이전트에게 웹사이트와 브랜드 가이드로 팩을 만들어 달라고 요청하세요.
- **스킬**: 각 워크플로는 `skills/`의 폴더입니다. 주간 뉴스레터 헤더처럼 팀이 자주 하는 요청을 위한 스킬을 추가하세요.
- **지침**: 항상 적용되는 프롬프트는 `instructions.md`입니다. 짧게 유지하고 워크플로는 스킬에 넣으세요.
- **MCP 서버**: `config/mcp.example.toml`을 `config/mcp.toml`로 복사하고 Notion이나 GitHub 같은 서버를 켜세요. 각 사람은 [워크스페이스 연결](managed-agents-connections.md)을 통해 자신으로 로그인합니다.
- **모델**: `uv run design-agent config set`으로 `DESIGN_AGENT_MODEL`을 설정합니다. 도구 호출을 지원하는 LangChain 채팅 모델이라면 무엇이든 동작하며, 주 에이전트가 태스크마다 각 백그라운드 도우미의 모델과 노력 수준을 고릅니다. `DESIGN_AGENT_IMAGE_MODEL`은 OpenAI, Google 또는 OpenAI 호환 이미지 엔드포인트에서 이미지 모델을 선택합니다.

변경을 시험하고 배포하려면 다음 [`mda` 명령](managed-agents-cli.md)을 사용하세요.

| 명령 | 하는 일 |
| --- | --- |
| `uv run mda dev` | 에이전트를 로컬에서 실행하고 [LangSmith Studio](studio.md)에서 엽니다 |
| `uv run mda deploy --name design-agent-test --agent-server-type dedicated` | 팀이 사용하는 에이전트를 건드리지 않고 변경을 테스트할 별도 사본을 배포합니다 |
| `uv run mda deploy` | 팀이 사용하는 배포에 변경 사항을 배포합니다 |
| `uv run mda logs` | 배포된 에이전트의 로그를 실시간으로 봅니다 |
| `uv run mda build` | 배포하지 않고 배포될 내용을 `.mda/build/`로 컴파일합니다 |

자세한 내용은 저장소의 [Customization](https://github.com/langchain-ai/design-agent/blob/main/docs/customization.md)을 참고하세요.

## 프로젝트 살펴보기

각 관리형 기능은 저장소 루트의 파일이나 폴더입니다.

| 경로 | 이 에이전트에서의 역할 | 더 알아보기 |
| --- | --- | --- |
| `agent.py` | 모델, 도구, 미들웨어, 서브에이전트를 하나로 묶은 공유 구성에서 `define_deep_agent`로 에이전트를 만듭니다 | [에이전트 정의](managed-agents-agent-definition.md) |
| `instructions.md` | 항상 적용되는 짧은 프롬프트로, 워크플로는 스킬에 둡니다 | [지침](managed-agents-instructions.md) |
| `skills/` | Context Hub로 동기화되고 작업에 필요할 때만 로드되는 스킬 35개와 디자인 위키 | [스킬](managed-agents-skills.md) |
| `sandbox/` | Chrome, FFmpeg, HyperFrames, D2, 사용자 글꼴을 갖춘, 각 스레드가 복제하는 Linux 머신의 고정된 레시피 | [샌드박스](managed-agents-sandboxes.md) |
| `channels/slack.py` | 멘션, DM, 스레드 답글, 파일, 승인 카드를 위한 관리형 Slack 앱 | [Slack 채널](managed-agents-channels-slack.md) |
| `memory.py` | 모두가 공유하는 팀 메모리와 사람별 개인 메모리 | [메모리](managed-agents-memory.md) |
| `tools/mcp.py` | `config/mcp.toml`의 MCP 서버로, 각 사람이 자신으로 로그인합니다 | [MCP 커넥터](managed-agents-mcp-connectors.md) |
| `schedules/housekeeping.py` | 15분마다 실행되어 재시작으로 중단된 작업을 모델 호출 없이 정리합니다 | [스케줄](managed-agents-schedules.md) |
| `identity.py` | LangSmith API 키로 API 호출자를 인증합니다 | [신원](managed-agents-identity.md) |
| `src/design_agent/` | 호스트 도구와 미들웨어처럼 에이전트 엔트리가 임포트하는 애플리케이션 코드 | [도구](managed-agents-tools.md) |

## 아키텍처

LangSmith Managed Agents는 Slack 앱, 신원, 스케줄, 스레드별 샌드박스를 제공합니다. 저장소는 디자인 워크플로, 브랜드 팩, 렌더링 도구를 더합니다.

![Slack 스레드가 Managed Agents의 주 에이전트로 전달됩니다. 주 에이전트는 스킬과 위키를 읽고, 팀 메모리와 개인 메모리를 유지하고, 관리형 도구와 MCP 서버를 사용하며, 비동기 서브에이전트와 함께 스레드별 샌드박스에서 작업한 다음, 완성된 영상을 같은 스레드에 다시 게시합니다.](../../langsmith/img/design-agent-architecture-light.png.webp)

*Slack에서 에이전트와 샌드박스를 거쳐 스레드로 돌아오는 요청 경로.*

동영상 생성처럼 오래 걸리는 작업은 백그라운드에서 실행됩니다. 주 에이전트는 각 부분을 같은 샌드박스의 비동기 [서브에이전트](managed-agents-subagents.md)에 넘기고, 그 작업의 모델과 노력 수준을 고르며, 계속 자유롭게 대화합니다. 도우미가 끝나면 새 실행이 주 에이전트를 깨웁니다. 일회성 [스케줄](managed-agents-schedules.md)은 확인 작업을 할 때, 그리고 지켜보던 렌더링이 실패하거나 멈췄을 때 주 에이전트를 깨웁니다.

`workspace/brand/`의 브랜드 팩은 색상, 글꼴, 로고, 어조의 원본입니다. 에이전트는 게시하기 전에 각 렌더링을 이 팩과 대조합니다.

## 함께 보기

- [디자인 에이전트 저장소](https://github.com/langchain-ai/design-agent)
- [API 키 없이 로컬에서 데모 실행하기](https://github.com/langchain-ai/design-agent#try-it-locally)
- [Persistent Agent 템플릿](https://github.com/langchain-samples/Persistent-Agent)
- [LangSmith Managed Agents로 배포하기(저장소 내 문서)](https://github.com/langchain-ai/design-agent/blob/main/docs/deploy-mda.md)
- [Managed Agents 프로젝트 구조](managed-agents-project-structure.md)
- [Managed Agents 프로젝트 배포하기](managed-agents-deploy.md)
