<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-project-structure | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents 프로젝트 구조

LangSmith Managed Agents의 프로젝트 구성을 이해합니다.

LangSmith Managed Agents 프로젝트는 필수 루트 에이전트 엔트리가 하나 있는 일반적인 Python 패키지입니다. 그 밖의 경로는 직접 임포트하는 평범한 모듈이거나, 관리형 기능을 활성화하기 위해 Managed Agents가 찾아내는 파일과 디렉터리입니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 프로젝트 구성

```text title="Project layout"
my-agent/
├── agent.py                        # Core agent definition

├── instructions.md                 # Managed context
├── skills/
│   └── <name>/
│       └── SKILL.md

├── tools/                          # Application code
│   └── mcp.py                      # MCP server declaration
├── middleware/

├── channels/                       # Managed configuration
│   └── <name>.py
├── schedules/
│   └── <name>.py
├── sandbox/
│   └── __init__.py
├── identity.py
├── memory.py

├── pyproject.toml                  # Dependencies
├── .env                            # Local and deploy secrets

└── evals/                          # Harbor workspace
    ├── harbor-job.json
    └── <task>/                     # Harbor task
        ├── Task.md
        ├── instruction.md
        ├── environment/
        └── tests/
```

유일한 필수 파일은 프로젝트 루트의 `agent.py`로, [에이전트 정의](managed-agents-agent-definition.md)를 `agent`라는 이름으로 담습니다. 이 파일은 `define_deep_agent`로 만든 `agent`를 이름 있는 항목으로 내보내야 합니다. 프로젝트 하나에는 에이전트 엔트리를 하나만 사용하세요.

## LangSmith Managed Agents가 프로젝트 파일을 처리하는 방식

- **관리형 컨텍스트**: [`instructions.md`](managed-agents-instructions.md)는 시스템 프롬프트를 정의합니다. [`skills/`](managed-agents-skills.md) 아래의 각 디렉터리에는 `SKILL.md`와 보조 파일 같은 작업별 지침이 들어 있습니다. Managed Agents는 `instructions.md`와 `skills/`를 모두 [Context Hub](managed-agents-context-hub.md)로 동기화합니다. 선택 사항인 [지속 메모리](managed-agents-memory.md)도 Context Hub가 뒷받침합니다.
- **애플리케이션 코드**: [`tools/`](managed-agents-tools.md)와 [`middleware/`](managed-agents-middleware.md) 아래의 파일은 평범한 프로젝트 모듈입니다. 에이전트 엔트리에서 임포트하세요. 다른 로컬 모듈도 같은 방식으로 동작합니다.
- **관리형 구성**: 특정 경로는 존재하면 기능을 활성화합니다. `channels/`와 `schedules/`에서는 바로 아래의 파일만 관리형 선언이며, 중첩된 모듈은 그렇지 않습니다.

    | 경로 | 활성화하는 기능 |
    | --- | --- |
    | `identity.py` | [호출자 인증](managed-agents-identity.md) |
    | `memory.py` | [지속 메모리](managed-agents-memory.md) |
    | `channels/<name>.py` | [메시징 채널](managed-agents-channels.md) |
    | `tools/mcp.py` | [MCP 커넥터](managed-agents-mcp-connectors.md) |
    | `schedules/<name>.py` | [크론 스케줄](managed-agents-schedules.md) |
    | `sandbox/__init__.py` | [샌드박스 파일 시스템과 셸](managed-agents-sandboxes.md) |

    `tools/`에는 한 가지 예외를 빼고 평범한 모듈이 들어갑니다. `tools/mcp.py`는 관리형 선언이며 모듈 수준의 `mcp`를 내보냅니다. `tools/` 아래의 다른 모든 모듈은 직접 임포트하는 애플리케이션 코드입니다.

- **의존성과 시크릿**: `pyproject.toml`에 의존성을 선언합니다. 이 파일은 [배포의 Python 버전](managed-agents-deploy.md#set-the-python-version)도 설정합니다. Managed Agents는 로컬에서 `.env`를 로드하고, 예약되지 않은 값을 배포 시크릿으로 전달합니다. 예약된 플랫폼 변수와 `.env` 파일은 빌드 아카이브에 포함되지 않습니다. 자세한 내용은 [Managed Agent 배포하기](managed-agents-deploy.md)를 참고하세요.
- **평가**: Managed Agents [평가](managed-agents-evals.md)는 Harbor 평가입니다. `mda evals init -i`를 실행하고 코딩 에이전트와 `langchain-eval-engineering` 스킬로 태스크를 개발하세요. 생성된 런타임 파일은 `.mda/evals/` 아래에 있으며 배포되는 에이전트 빌드에 포함되지 않습니다.

## 프로젝트 외부의 코드 공유하기

빌드는 프로젝트 디렉터리만 복사합니다. 형제 디렉터리의 패키지를 사용하려면 로컬 의존성으로 선언하세요.

```bash
uv add ../shared
```

```python
from shared import helper
```

공유 코드를 별도의 패키지에 넣습니다. 이 패키지의 `pyproject.toml`에는 `[project]`와 `[build-system]`이 필요합니다.

```toml title="../shared/pyproject.toml"
[project]
name = "shared"
version = "0.1.0"

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"
```

LangSmith Managed Agents가 패키지를 빌드로 복사합니다. 패키지를 편집하면 `mda dev`가 다시 로드하고, `mda deploy`가 함께 배포합니다.

## 다음 단계

- **[빠른 시작](managed-agents-quickstart.md)**

    `mda` CLI로 첫 Managed Agent를 만들고 배포합니다.

- **[패턴](managed-agents-patterns.md)**

    메모리, 스케줄, Slack 채널, 비동기 서브에이전트를 결합해 실제로 동작하는 에이전트를 만듭니다.

- **[디자인 에이전트 템플릿](managed-agents-design-agent.md)**

    각 루트 파일을 LangSmith Managed Agents 기능에 대응시킨 완전한 프로젝트입니다.

- **[Persistent Agent 템플릿](https://github.com/langchain-samples/Persistent-Agent)**

    각 루트 파일을 Managed Agents 기능에 대응시킨 완전한 프로젝트입니다.
