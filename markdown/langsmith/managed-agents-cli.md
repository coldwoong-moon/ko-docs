<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-cli | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents CLI 레퍼런스

mda 명령, 프로젝트 파일, 배포 동작에 대한 레퍼런스입니다.

`mda` CLI는 코드 우선 [LangSmith Managed Agents](managed-agents-overview.md)를 컴파일하고 배포합니다.

`managed-deepagents` Python 패키지에 포함되어 있습니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

처음부터 끝까지 가장 빠르게 진행하려면 [빠른 시작](managed-agents-quickstart.md)을 참고하세요. 워크플로 안내는 [신원](managed-agents-identity.md), [메모리](managed-agents-memory.md), [평가](managed-agents-evals.md), [사용자 지정 도구](managed-agents-tools.md), [연결](managed-agents-connections.md), [사용자 지정 미들웨어](managed-agents-middleware.md), [샌드박스](managed-agents-sandboxes.md), [채널](managed-agents-channels.md), [스케줄](managed-agents-schedules.md), [에이전트 배포하기](managed-agents-deploy.md)를 참고하세요.

## 설치

`mda init`은 `managed-deepagents`를 프로젝트 의존성으로 선언하므로 프로젝트에서 `mda` 바이너리를 실행하세요.

```bash title="uv"
uvx --from managed-deepagents mda init my-agent
cd my-agent
uv sync
uv run mda --version
```

이 패키지는 스네이크 케이스 이름의 에이전트, 신원, 스케줄, 샌드박스 작성 API와 `mda` 콘솔 스크립트를 제공합니다.

## 인증

`mda deploy`는 `LANGSMITH_API_KEY`로 인증합니다. 키는 다음 순서로 찾습니다.

1. 셸 환경
2. 프로젝트 `.env`
3. 캐시된 브라우저 로그인

설정된 것이 없으면 대화형 터미널이 키를 붙여 넣거나(CLI가 `.env`에 저장) Enter를 눌러 브라우저로 로그인하라는 메시지를 표시합니다.

!!! note

    `mda` 0.11.3 이상에서 캐시된 브라우저 로그인(3단계)은 [`langsmith auth login`](langsmith-cli.md) 로그인이 있으면 그것이고, 없으면 CLI 자체의 로그인입니다. 브라우저로 로그인해도 더 이상 개인 액세스 토큰이 만들어지지 않습니다.

`LANGSMITH_ENDPOINT`와 `LANGSMITH_WORKSPACE_ID`를 포함해 CLI가 읽는 모든 설정에서 셸 변수가 `.env`보다 우선합니다. 둘이 다르면 CLI는 셸 값을 사용하고 경고를 출력합니다.

```text title=".env"
LANGSMITH_API_KEY=<LANGSMITH_API_KEY>
OPENAI_API_KEY=<OPENAI_API_KEY>
```

조직 범위의 키로 배포하려면 `LANGSMITH_WORKSPACE_ID`를 설정하거나 `mda deploy`에 `--workspace-id`를 전달하세요.

LangSmith API 키는 배포를 인증합니다. 에이전트의 모델 제공업체에도 런타임에 자격 증명이 필요합니다. 제공업체 키를 `.env`에 설정하거나, 셸에서 내보내거나, LangSmith 워크스페이스 시크릿으로 구성하세요. 예를 들어 `openai:gpt-6.1-sol`에는 `OPENAI_API_KEY`가 필요합니다.

`mda deploy`는 `OPENAI_API_KEY`, MCP 토큰, 사용자 지정 도구 자격 증명처럼 예약되지 않은 `.env` 항목을 호스팅된 배포 시크릿으로 전달합니다. `LANGSMITH_API_KEY`, `LANGGRAPH_HOST_API_KEY`, `LANGCHAIN_API_KEY`, `LANGSMITH_WORKSPACE_ID`를 포함한 예약된 플랫폼 변수는 CLI 인증과 배포 라우팅에 사용되지만 사용자가 관리하는 배포 시크릿으로 업로드되지는 않습니다.

## 명령 개요

| 명령 | 용도 |
| --- | --- |
| `mda --help` | CLI 도움말을 표시합니다. |
| `mda --version` | 설치된 CLI 버전을 표시합니다. |
| `mda init <name>` | Python LangSmith Managed Agents 프로젝트를 스캐폴딩합니다. |
| `mda build [path]` | 배포하지 않고 프로젝트를 관리형 LangGraph 앱으로 컴파일합니다. |
| `mda evals …` | Harbor 워크스페이스를 초기화하고 코딩 에이전트에서 평가 작성을 이어 갑니다. |
| `mda dev [path]` | 프로젝트를 컴파일하고 로컬 LangGraph 개발 서버에서 실행합니다. |
| `mda chat [path]` | 로컬 개발 서버를 통해 터미널에서 에이전트와 대화합니다. |
| `mda connections …` | 도구와 MCP 커넥터의 인증을 관리합니다. |
| `mda deploy [path]` | 컴파일하고, Context Hub 컨텍스트를 동기화하고, 업로드하고, LangSmith에 배포합니다. |
| `mda pull [path]` | Context Hub에서 지침과 스킬을 로컬 프로젝트로 가져옵니다. |
| `mda channels init slack` | 현재 프로젝트에 Slack 채널 선언을 추가합니다. |
| `mda channels setup [channel]` | 배포하지 않고 배포된 에이전트에 프로젝트의 채널을 설정합니다. |
| `mda logs [path]` | 배포된 에이전트의 Agent Server 로그를 실시간으로 봅니다. |
| `mda delete [path]` / `mda destroy [path]` | 배포된 에이전트와 그 에이전트가 만든 LangSmith 리소스를 삭제합니다. |

## 프로젝트 초기화하기

`mda init`을 사용해 새 프로젝트 디렉터리를 만듭니다.

```bash
uvx --from managed-deepagents mda init my-agent
```

| 인수 또는 플래그 | 용도 |
| --- | --- |
| `name` | 필수 프로젝트 디렉터리 이름. 대상이 이미 있으면 명령이 실패합니다. |
| `--instructions TEXT` | `instructions.md`에 쓸 시스템 프롬프트입니다. |
| `--instructions-file PATH` | `instructions.md`의 시스템 프롬프트를 파일에서, `-`로 설정하면 stdin에서 읽습니다. |
| `--memory agent\|none` | 선택적으로 루트 메모리 선언을 작성합니다. 생략하면 메모리 파일이 만들어지지 않고 지속 메모리가 꺼집니다. |
| `--model SPEC` | 에이전트가 실행되는 모델로, `provider:model` 형식입니다. [LLM Gateway](managed-agents-agent-definition.md#use-llm-gateway)의 경우 `langsmith:provider/model` ID를 전달합니다. |
| `--no-sandbox` | 관리형 샌드박스 선언을 제외합니다. |
| `--channel slack` | Slack 채널 선언으로 에이전트를 초기화합니다. 반복할 수 있으며 `--channels`는 별칭입니다. |
| `--from AGENT_ID` | 저장된 Fleet 에이전트를 새 프로젝트로 내보냅니다. 스캐폴드 사용자 지정 플래그와 함께 사용할 수 없습니다. |
| `--workspace-id ID` | `--from`의 원본 워크스페이스. `LANGSMITH_WORKSPACE_ID`를 재정의합니다. `--from`이 필요합니다. |
| `--env-file PATH` | `--from`의 환경 파일. 기본값은 현재 디렉터리의 `.env`입니다. |

!!! note

    Fleet 내보내기에는 LangSmith Managed Agents CLI v0.10.5 이상이 필요합니다. 셀프 호스팅 LangSmith에서는 v0.10.7 이상을 사용하세요.

Studio 워크플로, 인증, 내보내기 제한 사항은 [Studio 에이전트 내보내기](managed-agents-export-from-fleet.md)를 참고하세요. CLI는 배포하기 전에 완료해야 할 경고와 수동 단계를 담은 `FLEET_EXPORT.md`를 작성합니다.

새 프로젝트에 Slack을 포함하려면 다음과 같이 합니다.

```bash
uvx --from managed-deepagents mda init my-agent --channel slack
```

스캐폴드 언어는 현재 디렉터리가 아니라 실행하는 패키지에 따라 정해집니다. PyPI 패키지는 항상 Python 프로젝트를 작성합니다. PyPI에서 설치한 CLI는 TypeScript 프로젝트를 거부합니다.

스캐폴드는 다음을 만듭니다.

| 파일 | 설명 |
| --- | --- |
| `agent.py` | `define_deep_agent(...)`에서 만든, `agent`라는 이름의 내보내기. |
| `instructions.md` | 관리형 시스템 프롬프트. |
| `identity.py` | 호출자가 LangSmith API 키를 제시하도록 요구하는 [신원](managed-agents-identity.md) 선언. |
| `sandbox/__init__.py` | 관리형 [샌드박스](managed-agents-sandboxes.md) 선언. `--no-sandbox`로 제외합니다. |
| `pyproject.toml` | 언어별 최소 매니페스트. |
| `README.md` | 로컬 프로젝트 안내. |
| `AGENTS.md` | 프로젝트에서 작업하는 코딩 에이전트를 위한 지침. 프로젝트의 명령과, 사용자가 요청하지 않으면 `mda deploy`를 실행하지 말라는 내용이 담겨 있습니다. 빌드와 배포에서는 제외됩니다. |
| `.env` | 배포 인증과 런타임 시크릿. 실제 시크릿을 커밋하지 마세요. |
| `.gitignore` | `.env`, `.env.*`, `.mda/`, 의존성 캐시를 무시합니다. |

평가 태스크는 선택 사항이며 `mda init`이 만들지 않습니다. 프로젝트 루트에서 `mda evals init -i`를 실행해 Harbor 워크스페이스를 초기화하고 `langchain-eval-engineering` 스킬을 갖춘 코딩 에이전트에서 이어 가세요.

## Slack 채널 초기화하기

기존 관리형 에이전트 프로젝트의 루트에서 다음 명령을 실행합니다.

```bash
uv run mda channels init slack
```

이 명령은 `channels/` 디렉터리에 Slack 채널 선언을 만듭니다. 다음 `mda deploy`가 에이전트가 Slack에 나타나는 데 필요한 리소스를 설정합니다. 전체 워크플로는 [Managed Agent를 Slack에 연결하기](managed-agents-channels-slack.md)를 참고하세요.

## 프로젝트 빌드하기

`mda build`를 사용해 배포하지 않고 프로젝트를 관리형 LangGraph 앱으로 컴파일합니다.

```bash
uv run mda build
```

| 인수 또는 플래그 | 용도 |
| --- | --- |
| `path` | 프로젝트 디렉터리. 기본값은 현재 디렉터리입니다. |
| `--out OUT` | 컴파일된 앱의 출력 디렉터리. 기본값은 `<path>/.mda/build`입니다. 빌드 전에 디렉터리를 비우므로, 없거나, 비어 있거나, 이전 빌드가 작성한 디렉터리여야 합니다. |

## 프로젝트 평가하기

`mda evals init`을 사용해 Harbor 워크스페이스를 초기화합니다. 대화형 핸드오프를 사용해 코딩 에이전트와 `langchain-eval-engineering` 스킬로 완전한 태스크를 개발하세요.

```bash
uv run mda evals init -i
```

| 명령 또는 플래그 | 용도 |
| --- | --- |
| `mda evals init` | `evals/harbor-job.json`이 없으면 만들고 `.mda/evals/` 아래에 Harbor 어댑터와 런타임 설정을 생성합니다. 프로젝트 루트에서 실행하세요. |
| `-i`, `--interactive` | 평가 엔지니어링 프롬프트로 감지된 코딩 에이전트를 시작하거나, 다른 에이전트에 쓸 프롬프트를 복사합니다. |

핸드오프는 코딩 에이전트에게 `langchain-eval-engineering`으로 안내하는 `eval-engineering` 스킬을 설치한 다음, 관리형 에이전트를 살펴보고 `evals/<task>/` 아래에 완전한 Harbor 태스크를 작성하도록 요청합니다. LangSmith Managed Agents 작업 플러그인과 LangSmith 플러그인을 로드하는, 버전이 고정된 Harbor 명령도 포함합니다.

`mda evals compile`은 Harbor 작업 플러그인이 사용하는 내부 명령입니다. Harbor 작업이 시작될 때 플러그인이 실행하므로 평가 아티팩트를 따로 컴파일할 필요가 없습니다.

워크플로 안내는 [평가](managed-agents-evals.md)를 참고하세요.

## 로컬에서 개발하기

`mda dev`를 사용해 프로젝트를 컴파일하고 로컬 LangGraph 개발 서버를 실행합니다.

```bash
uv run mda dev
```

| 인수 또는 플래그 | 용도 |
| --- | --- |
| `path` | 프로젝트 디렉터리. 기본값은 현재 디렉터리입니다. |
| `--port PORT` | LangGraph 개발 서버에 포트를 전달합니다. |
| `--hostname HOSTNAME` | LangGraph 개발 서버에 호스트를 전달합니다. |
| `--no-browser` | 개발 서버가 시작할 때 브라우저에서 Studio를 열지 않게 합니다. |
| `--no-reload` | 개발 서버의 핫 리로드를 비활성화합니다. |
| `--no-schedules` | 로컬 서버에 프로젝트의 스케줄을 만들지 않습니다. |

`mda dev`는 `mda build` 출력과 분리된 자체 빌드 디렉터리인 `.mda/dev`로 컴파일한 다음, 그 디렉터리에서 언어별 LangGraph 개발 서버를 시작합니다.

| 프로젝트 언어 | 개발 서버 명령 |
| --- | --- |
| Python | `uv run --with langgraph-cli[inmem]>=0.4.36 langgraph dev` |

`mda dev`를 실행하기 전에 `uv`를 설치하세요. CLI가 로컬 LangGraph 개발 서버를 자동으로 확인하므로 `langgraph-cli[inmem]`을 직접 설치할 필요가 없습니다.

샌드박스가 구성되어 있으면 `mda dev`는 구성된 제공업체를 시도합니다. 제공업체 자격 증명을 사용할 수 없거나 제공업체 생성이 실패하면 로컬 임시 디렉터리 샌드박스로 폴백하고 선택한 경로를 출력합니다.

프로젝트가 샌드박스, 사용자 메모리, 연결을 사용하면 `mda dev`에 LangSmith 자격 증명이 필요합니다. LangSmith API 키가 설정되어 있으면 그것을 사용합니다. 그렇지 않으면 대화형 터미널에서 이전 로그인을 재사용하거나 브라우저로 로그인하라는 메시지를 표시합니다. [인증](#authentication)을 참고하세요.

로컬 개발에서 `mda dev`는 LangGraph가 모델 제공업체 키와 다른 런타임 자격 증명을 로드할 수 있도록 프로젝트의 `.env` 파일을 `.mda/dev/.env`에 준비해 둡니다.

## 터미널에서 대화하기

`mda chat`을 사용해 터미널에서 에이전트와 대화합니다. 이미 실행 중인 로컬 개발 서버를 재사용하거나 세션용으로 하나를 시작합니다.

```bash
uv run mda chat
```

| 인수 또는 플래그 | 용도 |
| --- | --- |
| `path` | 프로젝트 디렉터리. 기본값은 현재 디렉터리입니다. |
| `--url URL` | 로컬 서버 대신 사용할 Agent Server URL. `mda chat`은 자격 증명을 보내지 않으므로 로컬 개발 서버이거나 그에 대한 터널이어야 합니다. |
| `--assistant ID` | 어시스턴트 ID. 기본값은 `mda dev`가 준비한 것이고, 그다음은 에이전트 `name`입니다. |
| `-t`, `--thread ID` | 기존 스레드를 이어 갑니다. |
| `--env-file PATH` | `mda chat`이 개발 서버를 시작할 때 프로젝트 `.env` 대신 이 파일에서 환경 변수를 읽습니다. `mda` 0.10.0 이상이 필요합니다. |

## 연결 관리하기

연결은 관리형 에이전트를 외부 서비스에 잇습니다. 자격 증명은 LangSmith 워크스페이스에 있으므로 다시 배포하지 않고 교체할 수 있으며, 사용자 소유 연결은 에이전트를 호출한 사람의 자격 증명을 가져옵니다. 도구와 MCP 커넥터는 런타임에 `connections.get(...)`으로 연결을 확인합니다.

연결은 세 가지 모드 중 하나로 만듭니다. 불투명 시크릿(고정된 API 키), 일반 OAuth(카탈로그나 사용자 지정 엔드포인트의 BYOT 앱), MCP OAuth(MCP 서버 URL에서 탐색하고 등록)입니다. `mda connections`를 사용해 현재 워크스페이스에서 이 자격 증명을 관리하세요.

| 명령 | 용도 |
| --- | --- |
| `mda connections catalog` | OAuth 설정이 미리 구성된 서비스를 나열합니다. |
| `mda connections create <slug>` | 불투명 시크릿, 일반 OAuth, MCP OAuth 연결을 만듭니다. |
| `mda connections list` | 워크스페이스의 연결 메타데이터를 나열합니다. |
| `mda connections get <slug>` | 연결 하나의 메타데이터를 표시합니다. |
| `mda connections delete <slug>` | 연결과 저장된 자료를 삭제합니다. |

`mda connections create`의 첫 번째 인수는 슬러그입니다. 연결에 직접 붙이는 이름이며 코드가 `connections.get(...)`에 전달하는 이름입니다. 제공업체 이름은 `--oauth`에 넣습니다.

OAuth 카탈로그를 사용하면 제공업체의 OAuth 설정을 찾아볼 필요가 없습니다. 목록에 있는 서비스를 `--oauth`에 전달하면 CLI가 인가 URL, 토큰 URL, 토큰 엔드포인트 인증 방식, 인가 매개변수, 기본 스코프를 제공하므로 클라이언트 ID와 클라이언트 시크릿만 제공하면 됩니다. 카탈로그가 사용할 수 있는 제공업체를 제한하지는 않습니다. 그 밖의 제공업체에는 `--authorize-url`과 `--token-url`을 전달하세요. 카탈로그 이름에는 `github`, `google`, `linear`, `slack`, `atlassian`, `notion-api`가 있습니다.

```bash
uv run mda connections catalog
```

사용자 지정 Tavily 도구를 위한 에이전트 소유 API 키를 만듭니다.

```bash
uv run mda connections create organization-tavily --secret-from-env TAVILY_API_KEY
```

다음 플래그는 연결 생성을 제어합니다.

| 플래그 | 용도 |
| --- | --- |
| `--project PATH` | 프로젝트 디렉터리를 설정합니다. 기본값은 현재 디렉터리입니다. |
| `--workspace-id WORKSPACE_ID` | `LANGSMITH_WORKSPACE_ID`를 재정의합니다. |
| `--agent-server-id AGENT_SERVER_ID` | 로컬 프로젝트 없이 에이전트 소유 시크릿이나 OAuth 권한 부여를 위한 Agent Server ID를 설정합니다. |
| `--secret-from-env VAR` | 셸이나 프로젝트 `.env`에서 고정된 값 또는 OAuth 클라이언트 시크릿을 읽습니다. |
| `--secret-from-file PATH` | 파일에서 고정된 값 또는 OAuth 클라이언트 시크릿을 읽습니다. |
| `--oauth SERVICE` | `mda connections catalog`에 있는 서비스의 미리 구성된 설정을 사용합니다. |
| `--grant-type GRANT` | OAuth 그랜트를 `authorization_code` 또는 `client_credentials`로 설정합니다. 기본값은 `authorization_code`입니다. |
| `--client-id CLIENT_ID` | OAuth 클라이언트 ID를 설정합니다. |
| `--auth-method METHOD` | 토큰 엔드포인트 방식을 `client_secret_basic`, `client_secret_post`, `none` 중 하나로 설정합니다. |
| `--scope SCOPE` | 제공업체의 기본 스코프를 대체합니다. 스코프마다 반복합니다. |
| `--allowed-scope SCOPE` | 인가 흐름이 요청할 수 있는 최대 스코프를 설정합니다. 스코프마다 반복합니다. |
| `--authorization-param KEY=VALUE` | OAuth 인가 쿼리 매개변수를 추가합니다. 매개변수마다 반복합니다. |
| `--token-param KEY=VALUE` | OAuth 토큰 요청에 매개변수를 추가합니다. 매개변수마다 반복합니다. |
| `--authorize-url URL` | 사용자 지정 OAuth 인가 엔드포인트를 설정합니다. `--token-url`이 필요합니다. |
| `--token-url URL` | 사용자 지정 OAuth 토큰 엔드포인트를 설정합니다. `authorization_code` 그랜트에는 `--authorize-url`이 필요합니다. |
| `--mcp URL` | MCP 서버 URL에서 OAuth를 탐색해 MCP OAuth 연결을 만듭니다. |
| `--authorize` | 배포된 에이전트가 사용하는 계정에 로그인해 에이전트 소유 OAuth 권한 부여를 저장합니다. OAuth 플래그와, 프로젝트 디렉터리 또는 `--agent-server-id` 중 하나가 필요합니다. |

`--deployment-id`는 `--agent-server-id`의 숨겨진 호환용 별칭으로 남아 있습니다. 이전 CLI 버전에는 레거시 표기가 필요할 수 있습니다. 지원되는 플래그는 `mda connections create --help`로 확인하세요.

값 플래그도 `--oauth` 엔드포인트도 없으면, `mda connections create <slug>`는 그 슬러그가 프로젝트의 사용자 소유 MCP 연결 정확히 하나와 일치할 때 MCP OAuth로 추론합니다.

기계가 읽을 수 있는 출력을 얻으려면 `catalog`, `list`, `get`에 `--json`을 사용하세요. 확인 메시지를 건너뛰려면 `delete`에 `--yes`를 사용하세요.

자격 증명 소유자, 생성 모드, 호출자 신원, 런타임 예제는 [연결 관리하기](managed-agents-connections.md)를 참고하세요.

## 프로젝트 배포하기

`mda deploy`를 사용해 프로젝트를 컴파일하고 LangSmith에 배포합니다.

```bash
uv run mda deploy
```

| 인수 또는 플래그 | 용도 |
| --- | --- |
| `path` | 프로젝트 디렉터리. 기본값은 현재 디렉터리입니다. |
| `--name NAME` | Agent Server 이름. 기본값은 `define_deep_agent`의 에이전트 `name`입니다. |
| `--agent-server-type serverless\|dedicated` | Agent Server를 만들 때의 유형. 기본값은 `serverless`입니다. |
| `--workspace-id WORKSPACE_ID` | 배포할 워크스페이스 ID. `LANGSMITH_WORKSPACE_ID`를 재정의합니다. |
| `--context-strategy overwrite\|keep-hub` | 마지막 동기화 이후 Hub에서 `instructions.md`나 `skills/`가 변경되었을 때 Context Hub 충돌을 해결합니다. 비대화형 셸에서는 필수입니다. [Context Hub](managed-agents-context-hub.md#source-of-truth)를 참고하세요. |
| `--push-to IMAGE_REPOSITORY` | 에이전트 이미지를 빌드해 이 이미지 저장소에 푸시합니다. 직접 관리하는 레지스트리의 이미지로 배포하는 [BYOC](managed-agents-deploy.md#select-a-byoc-data-plane) 및 [셀프 호스팅](managed-agents-deploy.md#select-a-self-hosted-instance) LangSmith에서 사용하세요. Dedicated Agent Server를 만듭니다. |
| `--no-wait` | 원격 빌드를 트리거하고 배포 완료를 폴링하지 않고 종료합니다. |

Python과 JavaScript 패키지는 같은 `mda` CLI를 사용합니다. `--agent-server-type`의 숨겨진 호환용 별칭으로 `--deployment-type`을 받습니다. 이전 버전에는 레거시 표기가 필요할 수 있습니다. 설치된 버전이 지원하는 플래그는 `mda deploy --help`로 확인하세요.

배포는 다음 단계를 실행합니다.

1. 프로젝트 디렉터리의 유효성을 검사하고 에이전트 엔트리 파일을 로드합니다.
2. LangSmith API 키와 선택 사항인 워크스페이스 ID를 확인합니다.
3. 예약되지 않은 `.env` 값을 호스팅된 배포 시크릿으로 수집합니다.
4. 모델 제공업체 API 키를 `.env`, 셸 환경, LangSmith 워크스페이스 시크릿에서 사용할 수 있는지 확인합니다.
5. 배포가 소유하는 컨텍스트를 Context Hub로 동기화합니다.
6. 프로젝트를 `.mda/build`로 컴파일하고 선택 사항인 `schedules/`와 `channels/` 선언을 추출합니다.
7. 이름으로 LangSmith 호스팅 배포를 만들거나 찾습니다.
8. 빌드를 아카이브로 만들어 업로드하고 원격 빌드를 트리거합니다.
9. `--no-wait`가 설정되지 않았으면 리비전이 `DEPLOYED`에 도달할 때까지 폴링합니다.
10. `--no-wait`가 설정되지 않았으면 스케줄에 대한 관리형 LangSmith 크론 작업을 조정합니다.
11. 선언된 Slack 채널을 프로비저닝합니다. Slack 인가나 워크스페이스 승인이 필요하면 해야 할 작업을 표시하고, 완료하면 계속합니다.

Slack 프로비저닝에는 배포된 Agent Server URL이 필요하므로 Slack 채널이 있는 프로젝트는 `--no-wait`를 사용할 수 없습니다. 전체 워크플로는 [Managed Agent를 Slack에 연결하기](managed-agents-channels-slack.md)를 참고하세요.

성공하면 CLI가 LangSmith 배포 대시보드 URL을 출력합니다. 시크릿 라우팅과 배포 팁은 [에이전트 배포하기](managed-agents-deploy.md)를 참고하세요.

## LangSmith에서 컨텍스트 가져오기

`mda pull`을 사용해 배포된 에이전트의 [Context Hub](managed-agents-context-hub.md) 항목에서 `instructions.md`와 `skills/`를 로컬 프로젝트로 복사합니다. 누군가 LangSmith에서 에이전트의 지침이나 스킬을 편집한 뒤 그 변경 사항을 로컬 프로젝트에 반영하고 싶을 때 사용하세요.

!!! note

    `mda pull`에는 `mda` 0.10.2 이상이 필요합니다.

```bash
uv run mda pull --dry-run
```

`mda pull`은 추가하거나 덮어쓰거나 삭제할 파일을 각각 나열한 다음, 파일을 변경하기 전에 묻습니다. 에이전트 코드나 메모리는 변경하지 않으며 원격에 쓰지 않습니다.

| 인수 또는 플래그 | 용도 |
| --- | --- |
| `path` | 프로젝트 디렉터리. 기본값은 현재 디렉터리입니다. |
| `-n`, `--name NAME` | 배포 이름. 기본값은 에이전트 `name`입니다. |
| `--dry-run` | 파일을 변경하지 않고 변경 사항을 표시합니다. |
| `-y`, `--yes` | 묻지 않고 변경 사항을 적용합니다. 터미널이 없으면 필수입니다. |
| `--workspace-id ID` | 읽어 올 워크스페이스. `LANGSMITH_WORKSPACE_ID`를 재정의합니다. |
| `--agent-environment ENV` | 읽어 올 에이전트 환경. 기본값은 `.env`의 `LANGSMITH_AGENT_ENVIRONMENT`입니다. |
| `--env-file PATH` | 프로젝트 `.env` 대신 이 파일에서 자격 증명을 읽습니다. |

## 배포하지 않고 채널 설정하기

`mda channels setup`을 사용해 이미 배포된 에이전트에 채널을 추가합니다. 배포하지 않고 `mda deploy`와 같은 채널 설정을 실행합니다.

아무것도 변경하지 않고 채널 상태를 확인하려면 `--json`을 추가하세요. 설정되지 않은 채널이 있으면 0이 아닌 코드로 종료하므로 CI에서 검사로 사용할 수 있습니다.

!!! note

    `mda channels setup`에는 `mda` 0.10.1 이상이 필요하며, 실험적 기능입니다.

```bash
uv run mda channels setup
```

터미널에서는 명령이 어떤 채널을 설정할지 묻습니다. 터미널이 없거나 `--json`을 사용하면 각 채널의 상태만 보고합니다. 모든 채널이 설정되어 있지 않으면 0이 아닌 코드로 종료합니다.

| 인수 또는 플래그 | 용도 |
| --- | --- |
| `channel` | `slack`처럼 설정할 채널. 기본값은 프로젝트의 모든 채널입니다. |
| `-n`, `--name NAME` | 배포 이름. 기본값은 에이전트 `name`입니다. |
| `--json` | 각 채널의 상태를 JSON으로 출력합니다. 아무것도 설정하지 않습니다. |
| `--workspace-id ID` | 배포의 워크스페이스. `LANGSMITH_WORKSPACE_ID`를 재정의합니다. |
| `--agent-environment ENV` | 대상 에이전트 환경. 기본값은 `.env`의 `LANGSMITH_AGENT_ENVIRONMENT`입니다. |
| `--env-file PATH` | 프로젝트 `.env` 대신 이 파일에서 환경 변수를 읽습니다. |

`mda deploy`도 새 리비전을 업로드하기 전에 기존 배포의 채널을 설정합니다. 설정할 수 없는 채널이 있으면 업로드 전에 배포가 중단됩니다.

## 배포 로그 읽기

`mda logs`를 사용해 배포된 에이전트의 Agent Server 로그를 실시간으로 봅니다.

```bash
uv run mda logs
```

| 인수 또는 플래그 | 용도 |
| --- | --- |
| `path` | 프로젝트 디렉터리. 기본값은 현재 디렉터리입니다. |
| `--name NAME` | Agent Server 이름. 기본값은 프로젝트의 에이전트 `name`입니다. |
| `--lines LINES` | 가져올 최근 로그 줄 수. 기본값은 `1000`입니다. |
| `--level LEVEL` | 지정한 심각도 이상의 항목만 표시합니다. `debug`, `info`, `warning`, `error`, `critical` 중 하나입니다. |
| `--follow` | 새 로그를 계속 스트리밍합니다. 대화형 터미널의 기본값입니다. |
| `--no-follow` | 최근 로그를 출력하고 종료합니다. 출력을 파이프로 연결했을 때의 기본값입니다. |
| `--workspace-id WORKSPACE_ID` | 읽어 올 워크스페이스 ID. `LANGSMITH_WORKSPACE_ID`를 재정의합니다. |

## 배포 삭제하기

`mda delete`를 사용해 배포된 Managed Agent와 그 에이전트가 만든 LangSmith 리소스를 삭제합니다. `mda destroy`는 별칭입니다.

```bash
uv run mda delete
```

| 인수 또는 플래그 | 용도 |
| --- | --- |
| `path` | 프로젝트 디렉터리. 기본값은 현재 디렉터리입니다. |
| `--name NAME` | Agent Server 이름. 기본값은 `define_deep_agent`의 에이전트 `name`입니다. |
| `--workspace-id WORKSPACE_ID` | 배포가 있는 워크스페이스 ID. `LANGSMITH_WORKSPACE_ID`를 재정의합니다. |
| `--yes` | 확인을 묻지 않고 삭제합니다. |

## 문제 해결

| 증상 | 원인과 해결 방법 |
| --- | --- |
| `project root ... is not a directory` | `mda dev`나 `mda deploy`에 디렉터리 경로를 전달하세요. |
| `no agent entry file found` | 프로젝트 루트에 `agent.py`를 추가하세요. |
| `mda dev`가 `uv`를 찾지 못함 | `mda dev`가 로컬 LangGraph 개발 서버를 확인할 수 있도록 `uv`를 설치하세요. |
| `No LangSmith API key found` | `LANGSMITH_API_KEY`를 설정하거나 프로젝트 `.env`에 추가하세요. |
| 배포가 401 또는 403으로 실패함 | API 키가 배포 접근 권한이 있는 워크스페이스에 속하는지 확인하세요. [요금제](https://docs.langchain.com/langsmith/pricing-plans)를 참고하세요. |
| 배포가 모델 제공업체 API 키 누락을 보고함 | `OPENAI_API_KEY` 같은 제공업체 키를 `.env`에 추가하거나, 셸에서 내보내거나, LangSmith 워크스페이스 시크릿으로 구성하세요. |
| 배포가 Context Hub 충돌을 보고함 | 마지막 동기화 이후 Context Hub에서 `instructions.md`나 `skills/`가 변경되었거나, 동기화 중에 저장소가 변경되었습니다. 대화형 터미널에서는 덮어쓰기 확인 메시지에 답하세요. 비대화형 셸에서는 `--context-strategy overwrite` 또는 `--context-strategy keep-hub`로 다시 실행하세요. [Context Hub](managed-agents-context-hub.md#source-of-truth)를 참고하세요. |
| 빌드가 200MB를 초과함 | 배포하기 전에 프로젝트에서 생성된 아티팩트나 큰 파일을 제거하세요. |
| 배포가 `BUILD_FAILED` 또는 `DEPLOY_FAILED`에 도달함 | LangSmith에서 출력된 배포 URL을 열고 리비전 로그를 살펴보세요. |
