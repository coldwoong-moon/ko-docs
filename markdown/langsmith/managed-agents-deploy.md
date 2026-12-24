<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-deploy | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agent 배포하기

mda CLI로 LangSmith Managed Agent를 테스트하고 배포합니다.

Managed Agent를 배포하면 코드 우선 프로젝트가 관리형 LangGraph 앱으로 컴파일되고, 배포가 소유하는 컨텍스트가 [Context Hub](managed-agents-context-hub.md)로 동기화되고, 컴파일된 소스가 업로드되고, LangSmith 호스팅 배포 빌드가 트리거됩니다. 그 결과는 Agent Server API와 [MCP 엔드포인트](managed-agents-mcp-endpoint.md)를 포함하는 [Agent Server](agent-server.md) 배포입니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

이 페이지에서는 시크릿 라우팅과 배포 옵션을 다룹니다. 배포하기 전에 에이전트를 테스트하려면 [LangSmith Studio로 로컬에서 개발하기](managed-agents-local-development.md)를 참고하세요. 명령 플래그, 배포 단계 목록, 문제 해결은 [CLI 레퍼런스](managed-agents-cli.md)를 참고하세요. 대신 완성된 오픈 소스 프로젝트를 배포하려면 [디자인 에이전트](managed-agents-design-agent.md) 및 [Persistent Agent](https://github.com/langchain-samples/Persistent-Agent) 템플릿을 참고하세요.

## 사전 준비 사항

CLI로 배포하려면 다음이 준비되어 있는지 확인하세요.

- LangSmith Cloud, [BYOC 데이터 플레인](byoc-onboarding-aws.md) 또는 [셀프 호스팅 인스턴스](#select-a-self-hosted-instance)의 워크스페이스.
- `.env`나 셸 환경에 있는 해당 워크스페이스의 [LangSmith API 키](create-account-api-key.md). 대화형 터미널에서는 대신 `mda deploy`가 키를 묻거나 브라우저로 로그인하게 합니다.
- `managed-deepagents`에서 설치한 `mda` CLI.
- 생성된 Python 프로젝트의 경우 `uv sync`로 설치한 프로젝트 의존성.

- `.env`, 셸 환경 또는 LangSmith 워크스페이스 시크릿에 있는 `OPENAI_API_KEY` 같은 모델 제공업체 자격 증명.

## SaaS 리전 선택하기

`LANGSMITH_ENDPOINT`는 CLI가 배포할 LangSmith 리전을 선택합니다. CLI는 기본적으로 GCP US를 대상으로 합니다.

첫 배포 전에 프로젝트의 `.env`나 셸 환경에 `LANGSMITH_ENDPOINT`를 설정하세요.

| 리전 | 엔드포인트 | 배포 지원 |
| --- | --- | --- |
| GCP US (`smith.langchain.com`) | `https://api.smith.langchain.com` | 지원됨 |
| GCP EU (`eu.smith.langchain.com`) | `https://eu.api.smith.langchain.com` | 지원됨 |
| GCP APAC (`apac.smith.langchain.com`) | `https://apac.api.smith.langchain.com` | 지원됨 |
| AWS US (`aws.smith.langchain.com`) | `https://aws.api.smith.langchain.com` | 지원됨 |
| Azure US (`azure.smith.langchain.com`) | `https://azure.api.smith.langchain.com` | 지원됨 |

예를 들어 GCP EU에 배포하려면 다음과 같이 합니다.

```text title=".env"
LANGSMITH_ENDPOINT=https://eu.api.smith.langchain.com
```

자격 증명은 대상 리전에 속해야 합니다. `LANGSMITH_ENDPOINT`는 브라우저 로그인이 인증하는 리전도 선택하므로 첫 배포 전에 설정하세요. 비대화형 실행은 브라우저 로그인으로 폴백할 수 없으므로, CI에서는 대상 리전의 `LANGSMITH_API_KEY`를 설정하세요.

리전에 대한 자세한 내용은 [리전 FAQ](regions-faq.md)를 참고하세요.

!!! note

    기본 제공 [웹 검색](managed-agents-search.md)을 포함한 [Tool Gateway](tool-gateway.md) 도구는 Tool Gateway가 지원하는 리전에서만 사용할 수 있습니다.

## BYOC 데이터 플레인 선택하기

BYOC에서는 LangSmith Managed Agents CLI와 SDK v0.10 이상을 사용하세요. `LANGSMITH_ENDPOINT`를 SaaS 리전 엔드포인트가 아니라 데이터 플레인의 API URL로 설정합니다. 엔드포인트는 **Settings > Data Planes**에서 찾을 수 있습니다. [BYOC 사용법](byoc-usage.md)을 참고하세요.

`LANGSMITH_API_KEY`를 그 데이터 플레인 안에 있는 워크스페이스의 키로 설정합니다. `LANGSMITH_WORKSPACE_ID`를 대상 워크스페이스 ID로 설정하거나 `mda deploy`에 `--workspace-id`를 전달하세요. 배포하기 전에 프로젝트의 `.env`나 셸 환경에 이 값들을 구성하세요.

CLI는 데이터 플레인 엔드포인트에서 배포 API URL을 도출합니다. `LANGSMITH_ENDPOINT`에 `/api-host`를 덧붙이지 마세요.

BYOC 데이터 플레인은 Serverless Agent Server를 지원하지 않습니다. `mda deploy --push-to <image-repository>`를 실행해 에이전트 이미지를 빌드하고 푸시하세요. CLI가 기본적으로 Dedicated Agent Server를 만들므로 `--agent-server-type dedicated`를 전달할 필요가 없습니다.

## 셀프 호스팅 인스턴스 선택하기

LangSmith Managed Agents는 [Agent Server 호스팅](enable-self-hosted-agent-server.md)이 활성화된 LangSmith v0.18 이상을 지원합니다.

!!! note

    셀프 호스팅 호환성 수정이 포함된 LangSmith Managed Agents CLI와 SDK v0.11 이상을 사용하세요.

프로젝트의 `.env`나 셸 환경에 다음 값을 설정합니다.

- **`LANGSMITH_ENDPOINT`**: `https://langsmith.example.com` 같은 인스턴스의 URL. [LangSmith SDK가 사용하는](self-host-usage.md) `/api/v1` URL도 동작합니다. `/api`나 `/api-host`로 끝내지 마세요. CLI가 여기서 배포 API URL을 도출합니다.
- **`LANGSMITH_API_KEY`**: 그 인스턴스에 있는 워크스페이스의 API 키.
- **`LANGSMITH_WORKSPACE_ID`**: 대상 워크스페이스 ID. `mda deploy`에 `--workspace-id`를 전달할 수도 있습니다.

`mda deploy --push-to <image-repository>`를 실행해 에이전트 이미지를 빌드하고 인스턴스가 가져올 수 있는 레지스트리에 푸시합니다. 이 방식으로 배포하면 CLI가 Dedicated Agent Server를 만듭니다. 셀프 호스팅 LangSmith는 Serverless Agent Server를 지원하지 않습니다.

## LangSmith에 배포하기

로컬 프로젝트를 배포합니다.

```bash
uv run mda deploy
```

!!! tip

    `mda deploy`는 로컬 프로젝트의 입력을 서로 다른 관리형 영역으로 라우팅합니다.

    ```text
    instructions.md + skills/**  -> Context Hub deploy-owned context
    .env                         -> deploy auth + non-reserved hosted secrets, not archived
    project source files         -> .mda/build source archive -> hosted deployment
    schedules/**                 -> LangSmith cron jobs after the deployment is live
    ```

디렉터리 이름이 원하는 이름이 아니면 배포 이름을 명시적으로 설정합니다.

```bash
uv run mda deploy --name persistent-agent
```

`mda deploy`는 기본적으로 Serverless Agent Server를 만듭니다. Dedicated Agent Server를 만들려면 `--agent-server-type dedicated`를 사용하세요. 레거시 표기인 `--deployment-type`도 계속 받아들입니다. CLI가 Agent Server 플래그를 인식하지 못하면 레거시 표기를 사용하거나 업그레이드하세요.

Serverless는 모든 LangSmith Cloud 리전에서 사용할 수 있습니다. 셀프 호스팅 및 하이브리드 환경은 Serverless 배포를 거부합니다. 항상 켜져 있는 용량이 필요하면 `dedicated`를 사용하세요.

```bash
uv run mda deploy --agent-server-type dedicated
```

완료될 때까지 폴링하지 않고 빌드를 트리거하려면 `--no-wait`를 사용합니다.

```bash
uv run mda deploy --no-wait
```

`--no-wait`를 설정하면 배포가 `DEPLOYED`에 도달하기 전에 CLI가 종료되므로, 그 배포 호출에서는 스케줄 조정(reconciliation)을 건너뜁니다.

성공하면 CLI가 LangSmith 배포 대시보드 URL을 출력합니다. 전체 배포 단계 목록은 [CLI 레퍼런스](managed-agents-cli.md#deploy-projects)를 참고하세요.

## Python 버전 설정하기

!!! note

    Python 버전을 구성하려면 `managed-deepagents>=0.8.0`이 필요합니다.

LangSmith Managed Agents는 Python 3.11, 3.12, 3.13, 3.14에서 배포 이미지를 빌드하며, 기본적으로 `requires-python`이 허용하는 가장 새로운 버전을 선택합니다. 버전을 고정하려면 `pyproject.toml`에 선택 사항인 `[tool.mda]` 테이블을 추가하세요.

```toml title="pyproject.toml"
[project]
requires-python = ">=3.11"

[tool.mda]
python-version = "3.14"
```

설정할 때 `python-version`은 패치 버전 없이 따옴표로 묶은 `major.minor` 문자열을 받습니다. Managed Agents는 확정된 버전을 생성된 `langgraph.json`의 `python_version`에 쓰고 그에 맞는 [Agent Server](agent-server.md) 이미지를 선택합니다. `requires-python`은 여전히 프로젝트 자체의 호환성 요구 사항입니다.

Managed Agents가 더 새로운 Python 지원을 추가해도 같은 마이너 버전에 머무르려면 버전을 고정하세요. 빌드 한 번에만 재정의하려면 `MDA_PYTHON_VERSION`을 설정합니다.

```bash
MDA_PYTHON_VERSION=3.12 uv run mda deploy
```

`requires-python`이 제외하는 대상이면 빌드가 실패합니다. 이미지의 정확한 패치 버전에 의존하는 대상이면, 이미지 태그가 패치 버전을 고정하지 않으므로 실패 대신 경고합니다.

`python-version`은 배포 이미지에만 적용됩니다. 로컬 빌드, `mda dev`, Harbor 태스크 이미지, [실행 샌드박스](managed-agents-sandboxes.md)는 인터프리터를 따로 선택합니다.

## 시크릿과 환경 파일

`LANGSMITH_API_KEY`와 `LANGSMITH_ENDPOINT`처럼 `mda deploy`가 읽는 모든 설정에서 셸 변수가 프로젝트 `.env`보다 우선합니다. 배포를 인증하는 LangSmith API 키와 호스팅된 배포에 필요한 런타임 시크릿에 `.env`를 사용하세요.

```text title=".env"
LANGSMITH_API_KEY=<LANGSMITH_API_KEY>
OPENAI_API_KEY=<OPENAI_API_KEY>
GITHUB_MCP_TOKEN=<GITHUB_MCP_TOKEN>
DATABASE_URL=<DATABASE_URL>
MDA_INGRESS_SECRET=<MDA_INGRESS_SECRET>
```

`MDA_INGRESS_SECRET`은 프로젝트가 [백엔드 신원](managed-agents-identity.md#configure-identity-with-your-own-backend)을 선언할 때만 필요합니다. 선언은 있는데 값이 없으면 배포가 사전 점검에서 실패합니다.

`LANGSMITH_API_KEY`, `LANGGRAPH_HOST_API_KEY`, `LANGCHAIN_API_KEY`와 그 밖의 플랫폼 변수는 예약되어 있습니다. `LANGSMITH_API_KEY`는 배포를 인증합니다. 이 변수들은 사용자가 관리하는 배포 시크릿으로 업로드되지 않습니다.

모델 제공업체 키, MCP 토큰, 사용자 지정 도구 자격 증명처럼 예약되지 않은 `.env` 항목은 `mda deploy`가 배포를 만들거나 업데이트할 때 호스팅된 배포 시크릿으로 전달됩니다. 구성된 모델에 제공업체 키가 필요한데 그 키를 `.env`, 셸 환경, LangSmith 워크스페이스 시크릿에서 찾을 수 없으면 업로드 전에 배포가 실패합니다. 제공업체 키가 셸 환경에만 있으면 `mda deploy`가 그 배포의 시크릿으로 전달합니다.

예약된 플랫폼 변수, 빈 값, `.env`, `.env.*` 파일은 컴파일된 빌드 아카이브로 복사되지 않습니다.

인증 키 순서와 예약된 변수는 [CLI 레퍼런스](managed-agents-cli.md#authentication)를 참고하세요.

## Studio에서 준비된 에이전트 배포하기

LangSmith Studio는 **Ready-made agents** 아래에 미리 만들어진 Managed Agents 템플릿을 나열합니다. CLI 없이 배포하려면 템플릿을 선택하고 **Start from a template** 흐름을 따르세요. GitHub를 연결하고, 모델 키를 추가하고, 결제 카드를 추가하고, 배포합니다.

모델 키 단계는 Anthropic 또는 OpenAI API 키를 받아 워크스페이스 시크릿(`ANTHROPIC_API_KEY` 또는 `OPENAI_API_KEY`)으로 저장합니다.

미리 만들어진 템플릿은 BYOC에서 사용할 수 없습니다. 템플릿의 저장소를 직접 배포하려면 [디자인 에이전트](managed-agents-design-agent.md) 및 [Persistent Agent](https://github.com/langchain-samples/Persistent-Agent) 템플릿을 참고하세요.

## GitHub에서 배포하기

LangSmith Cloud에서 GitHub 저장소로 에이전트를 빌드하고 배포합니다. 브랜치에 푸시할 때 자동으로 다시 빌드하게 할 수도 있습니다. 먼저 저장소에 대해 GitHub 앱을 인가하세요. [GitHub 저장소 접근 관리하기](deploy-to-cloud.md#manage-github-repository-access)를 참고하세요.

GitHub에서 배포하려면 다음과 같이 합니다.

1. [Managed Agent 프로젝트](managed-agents-project-structure.md)를 GitHub에 푸시합니다. `.env`나 `.mda/build/`는 커밋하지 마세요.
1. [LangSmith](https://smith.langchain.com)에서 **Agent Servers**를 열고 **+ Agent Server**를 선택합니다. 저장소를 선택하고, 배포 이름을 지정하고, 브랜치나 태그를 설정합니다.
1. **This is a Managed Agent project**를 선택하고 **Project directory**를 `agent.py` 또는 `agent.ts`가 있는 경로로 설정합니다(저장소 루트는 `.`).
1. [Agent Server 유형](cloud-platform-features.md#deployment-types)으로 **Serverless** 또는 **Dedicated**를 고르고, 필요하면 푸시할 때 자동 업데이트를 활성화합니다.
1. **Environment Variables** 아래에 모델 제공업체 키와 다른 시크릿을 추가한 다음 **Submit**을 선택합니다.

LangSmith는 빌드 중에 프로젝트를 컴파일하고, 저장소의 `instructions.md`와 `skills/`를 Context Hub로 동기화하고, 선언된 스케줄과 채널을 설정합니다.

## 배포 문제 해결하기

배포 문제 해결은 [CLI 레퍼런스](managed-agents-cli.md#troubleshooting)를 참고하세요.

배포가 `BUILD_FAILED` 또는 `DEPLOY_FAILED`에 도달하면 LangSmith에서 출력된 배포 URL을 열고 리비전 로그를 살펴보세요.

## 다음 단계

- **[Agent Server](agent-server.md)**

    배포를 호스팅하는 런타임을 살펴봅니다.

- **[MCP 엔드포인트](managed-agents-mcp-endpoint.md)**

    배포된 에이전트를 MCP 클라이언트에 도구로 노출합니다.

- **[신원](managed-agents-identity.md)**

    호출자를 인증하고 비공개 스레드를 제공합니다.

- **[스케줄](managed-agents-schedules.md)**

    관리형 크론 스케줄로 에이전트를 실행합니다.

- **[사용자 지정 도구](managed-agents-tools.md)**

    직접 작성한 LangChain 도구를 에이전트 정의에 추가합니다.

- **[CLI 레퍼런스](managed-agents-cli.md)**

    모든 `mda` 명령과 플래그를 찾아봅니다.
