<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-migrate | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Deep Agents에서 Managed Agents로 이전하기

create_deep_agent로 만든 에이전트를 LangSmith Managed Agents 프로젝트로 변환합니다.

LangSmith Managed Agents는 이미 사용하고 있는 것과 같은 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview) 하네스를 실행하므로, 기존 에이전트를 이전하는 일은 재작성이 아니라 재패키징입니다. 도구, 미들웨어, 서브에이전트는 그대로 옮겨집니다. 에이전트 엔트리가 바뀌고, 시스템 프롬프트, 스킬, 메모리는 프로젝트 파일로 이동합니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 이전 여부 결정하기

LangSmith Managed Agents는 같은 하네스를 실행하므로 에이전트 자체는 똑같이 동작합니다. 도구, 미들웨어, 서브에이전트는 지금처럼 동작합니다. 이전하면 에이전트를 둘러싼 계층이 추가됩니다. Slack 및 기타 채팅 화면, 최종 사용자용 OAuth, 예약된 실행, 관리형 샌드박스, 지속 메모리가 직접 만들고 운영하는 서비스가 아니라 프로젝트 파일의 선언이 됩니다.

직접 운영하지 않고 그 계층을 원하면 에이전트를 이전하세요. 직접 소유해야 하면 Deep Agents에 머무르세요.

| | Deep Agents | Managed Agents |
| --- | --- | --- |
| **호스팅** | 자체 프로세스나 컨테이너에서 에이전트를 실행하거나 [LangSmith Agent Server](agent-server.md)에 배포합니다. | LangSmith가 Agent Server에서 에이전트를 호스팅합니다. `mda deploy`가 배포 단계의 전부입니다. |
| **파일 시스템과 셸** | 에이전트 상태, 로컬 디스크, 스토어, 또는 제공업체로 프로비저닝한 [샌드박스](https://docs.langchain.com/oss/python/deepagents/sandboxes) 등 모든 [백엔드](https://docs.langchain.com/oss/python/deepagents/backends). | 파일에 선언하는 관리형 [샌드박스](managed-agents-sandboxes.md) 하나. LangSmith가 만들고, 스냅샷을 찍고, 유휴 상태이면 중지합니다. |
| **여러 대화에 걸친 메모리** | 스토리지를 직접 운영하고 연결합니다. | 공유 [메모리](managed-agents-memory.md) 트리 하나. 파일을 추가하면 활성화됩니다. |
| **최종 사용자의 서드파티 접근** | 사용자마다 자격 증명을 준비하고 저장합니다. | [연결](managed-agents-connections.md)이 워크스페이스 시크릿을 보관하고 OAuth를 처리하므로 최종 사용자가 직접 서비스를 인가합니다. |
| **채팅 화면** | 통합을 직접 작성합니다. | [채널](managed-agents-channels.md)이 Slack과 다른 메시징 서비스를 연결합니다. |
| **예약된 실행** | 스케줄러를 직접 운영합니다. | [스케줄](managed-agents-schedules.md)이 관리형 크론 작업을 실행합니다. |
| **에이전트 주변의 코드** | 사용자 지정 라우트와 애플리케이션 코드를 포함해 직접 작성합니다. | 에이전트만 해당합니다. 사용자 지정 라우트나 애플리케이션 코드에는 [LangSmith Agent Server](agent-server.md)를 사용하세요. |

하네스는 어느 쪽이든 같습니다. 인프라를 관리하지 않고 프로덕션 에이전트를 실행하려면 새 에이전트를 [Managed Agents](managed-agents-overview.md)로 시작하세요. 이미 Deep Agents SDK 에이전트가 있고 관리형 런타임을 원할 때 이 가이드를 사용하세요. 같은 Deep Agents 하네스를 사용하면서 에이전트를 직접 호스팅하거나 사용자 지정 [Agent Server](agent-server.md)를 실행하려면 [프로덕션으로 전환하기](https://docs.langchain.com/oss/python/deepagents/going-to-production)를 참고하세요.

## 달라지는 점 이해하기

[create_deep_agent](https://reference.langchain.com/python/deepagents/graph/create_deep_agent)는 자체 프로세스에서 에이전트를 컴파일하므로 백엔드, 스토어, 체크포인터를 매개변수로 받습니다. `define_deep_agent`는 대신 정의를 반환하고, 관리형 런타임이 이를 컴파일합니다. 정의는 실행할 수 있는 에이전트가 아니라 구성입니다. `mda` CLI가 `mda dev`와 `mda deploy`에서 이를 사용하고, 그 시점에 런타임이 관리형 구성 요소를 제공합니다. 전체 그림은 [Deep Agents와의 관계](managed-agents-overview.md#relationship-to-deep-agents)를 참고하세요.

## 옮겨지지 않는 것 확인하기

대부분의 에이전트는 엔트리 파일 외에는 변경 없이 이전됩니다. 다음 네 경우에는 먼저 결정이 필요합니다.

- **사용자 지정 백엔드**: 에이전트의 기본 백엔드는 LangSmith Managed Agents가 제공합니다. 스레드 범위의 에이전트 상태이거나, 프로젝트가 선언한 경우 [관리형 샌드박스](managed-agents-sandboxes.md)입니다. 기본 백엔드는 교체할 수 없습니다. 자체 백엔드를 유지하려면 [`routes`](managed-agents-agent-definition.md#mount-your-own-backends)로 `/documents/` 같은 경로 접두사에 마운트하세요. 라우트에는 0.10.3 이상이 필요합니다.
- **자체 스토어 또는 체크포인터**: 스레드, 실행, 영속성은 [Agent Server](agent-server.md)가 제공합니다. 특정 스토어 구현에 의존하는 에이전트는 그 로직을 도구나 미들웨어로 옮겨야 합니다.
- **사용자 지정 애플리케이션 코드와 라우트**: Managed Agents는 임의의 웹 애플리케이션이 아니라 에이전트를 호스팅합니다. 사용자 지정 라우트, 고급 인증, 에이전트 주변의 애플리케이션 코드에는 대신 [LangSmith Agent Server](agent-server.md)를 사용하세요.
- **Python의 사용자 지정 상태 스키마**: `define_deep_agent`는 `state_schema`를 받지 않으므로 `DeepAgentState`를 확장하는 에이전트는 그대로 이전할 수 없습니다. TypeScript의 `defineDeepAgent`는 `stateSchema`를 받습니다.

해당하는 것이 없으면 에이전트 로직은 작성된 그대로 옮겨집니다.

??? note "Deep Agents 프로젝트를 Managed Agents 프로젝트로 변환하세요."

    이 코드베이스를 셀프 호스팅 Deep Agents 에이전트에서 Managed Agent 프로젝트로 변환하세요.

    ## 1단계: 가이드 읽기

    매개변수 대응과 프로젝트 구성의 원본으로 https://docs.langchain.com/langsmith/python/managed-agents-migrate.md 를 가져와 따르세요.

    ## 2단계: SDK 추가하기

    프로젝트를 제자리에서 변환하세요. 새 디렉터리만 만드는 `mda init`은 실행하지 마세요. 기존 프로젝트 매니페스트에 `managed-deepagents`를 `mda --version`이 보고하는 버전으로 고정해 추가하고, 기존 의존성은 모두 그대로 두세요.

    Python에서 매니페스트가 `build-backend = "hatchling.build"`를 설정하면 `[tool.hatch.metadata] allow-direct-references = true`도 추가하세요. `mda build`는 요구 사항을 경로 참조로 다시 쓰는데, 이 설정이 없으면 Hatchling이 설치 시점에 이를 거부합니다.

    ## 3단계: 구성 옮기기

    `create_deep_agent`(또는 `createDeepAgent`) 호출 위치를 찾은 다음 다음과 같이 하세요.

    - 프로젝트 루트의 `agent.py`(또는 `agent.ts`)에서 이를 `define_deep_agent`(또는 `defineDeepAgent`)로 바꾸고 `agent`라는 변수를 내보내세요. 정의 호출은 다른 곳에서 다시 내보내지 말고 그 파일 안에 있어야 합니다.
    - 필수인 정적 `name`을 추가하세요. `[a-zA-Z][a-zA-Z0-9_-]*`와 일치하는 문자열을 사용하세요.
    - `system_prompt` 텍스트를 에이전트 엔트리 옆의 `instructions.md`로 옮기고 매개변수를 제거하세요.
    - `skills`가 참조하는 파일을 `skills/<name>/SKILL.md`로 옮기고 매개변수를 제거하세요.
    - `memory`를 `define_memory(scope="agent")`로 설정한 `memory` 변수를 내보내는 루트 `memory.py`(또는 `memory.ts`)로 바꾸고 매개변수를 제거하세요. 에이전트에 지속 메모리가 필요 없으면 이 파일을 만들지 마세요. 이렇게 하면 빈 트리가 마운트되며 기존 메모리 내용은 `instructions.md`나 스킬로 옮겨야 한다고 사용자에게 경고하세요.
    - `backend`, `store`, `checkpointer`를 삭제하세요. 셋 다 런타임이 소유합니다. 에이전트가 샌드박스 백엔드를 사용했다면 대신 `define_sandbox(...)`를 내보내는 `sandbox/` 선언을 추가하세요. 에이전트가 `CompositeBackend` 라우트로 경로를 다른 백엔드에 보냈다면 그 라우트를 `define_deep_agent`의 `routes`로 옮기세요.
    - `model`, `tools`, `middleware`, `subagents`, `permissions`, `cache`, `debug`는 그대로 두고, 인터럽트, 응답 형식, 컨텍스트 스키마 매개변수도 기존 이름으로 유지하세요. 파일 시스템 권한 규칙은 샌드박스 `execute` 도구를 비활성화하므로, `sandbox/`를 선언한 프로젝트는 `permissions`가 지워진 채 실행된다고 사용자에게 경고하세요.
    - 도구와 미들웨어 모듈은 지금 있는 위치에 두고 에이전트 엔트리에서 계속 임포트하세요. 프로젝트 구조를 바꾸지 마세요.

    ## 4단계: 맞지 않는 부분을 명시적으로 처리하기

    코드베이스가 Python에서 `state_schema`를 전달하거나, 접두사 아래가 아니라 모든 경로에 사용자 지정 백엔드가 필요하거나, 자체 서버 라우트나 애플리케이션 코드로 에이전트를 감싸고 있으면, 멈추고 사용자에게 어떻게 진행할지 물어보세요. LangSmith Managed Agents는 이를 받지 않습니다. 대체물을 지어내지 마세요.

    ## 5단계: 확인하기

    `mda build`를 실행한 다음 `mda dev`를 실행해 에이전트가 시작되고 테스트 메시지에 답하는지 확인하세요. `mda build`는 정의 호출의 유효성을 검사하지 않으므로, 남아 있는 관리형 매개변수는 그래프를 로드할 때만 드러납니다. 마이그레이션할 수 없었던 것은 모두 보고하세요.

## 매개변수 대응시키기

대부분의 매개변수는 같은 이름으로 변경 없이 `define_deep_agent`로 옮겨집니다. `model`, `tools`, `middleware`, `subagents`, `interrupt_on`, `response_format`, `context_schema`, `cache`, `debug`입니다. 도구와 미들웨어 모듈은 지금 있는 위치에 두고 에이전트 엔트리에서 계속 임포트하세요.

`define_deep_agent`에는 필수 매개변수가 하나 추가됩니다. `name`에 문자로 시작하고 문자, 숫자, 밑줄, 하이픈만 포함하는 정적 문자열을 전달하세요. LangSmith Managed Agents는 이를 에이전트의 그래프 ID와 기본 배포 이름으로 사용합니다.

나머지는 프로젝트 파일로 옮기거나 런타임의 일이 됩니다.

| `create_deep_agent` | 옮겨지는 곳 | 참고 |
| --- | --- | --- |
| `system_prompt` | `instructions.md` | 텍스트를 파일로 옮긴 다음 매개변수를 제거합니다. [지침](managed-agents-instructions.md)을 참고하세요. |
| `skills` | `skills/` | 스킬마다 디렉터리 하나, 각각 `SKILL.md` 포함. [스킬](managed-agents-skills.md)을 참고하세요. |
| `memory` | `memory.py` | `define_memory(scope="agent")`를 내보냅니다. 지속 메모리가 없으면 파일을 생략합니다. [메모리](managed-agents-memory.md)를 참고하세요. |
| `backend` | `sandbox/` 또는 `routes` | 파일 시스템과 셸에는 관리형 샌드박스를 선언합니다. 다른 백엔드를 유지하려면 `routes`로 경로 접두사에 마운트합니다. [샌드박스](managed-agents-sandboxes.md)와 [자체 백엔드 마운트하기](managed-agents-agent-definition.md#mount-your-own-backends)를 참고하세요. |
| `permissions` | 매개변수로 유지 | 받아들여지며, 프로젝트가 샌드박스를 선언하면 지워집니다. [권한](https://docs.langchain.com/oss/python/deepagents/permissions)을 참고하세요. |
| `store`, `checkpointer` | 관리형 런타임 | 둘 다 제거합니다. |
| `state_schema` | 해당하는 것 없음 | `define_deep_agent`가 받지 않습니다. |

Deep Agents 백엔드는 교체할 수 있지만, 관리형 런타임은 자체 백엔드를 제공합니다. `sandbox/`를 선언한 프로젝트는 에이전트 파일 시스템과 셸을 위한 관리형 샌드박스를 받습니다. 선언하지 않은 프로젝트는 스레드 범위의 에이전트 상태와 함께 지침, 스킬, 메모리를 위한 읽기 전용 [Context Hub](managed-agents-context-hub.md) 마운트를 받습니다. 이 기본 백엔드는 교체할 수 없습니다. 특정 백엔드를 유지하려면 [`routes`](managed-agents-agent-definition.md#mount-your-own-backends)로 경로 접두사에 마운트하세요. 모든 경로에 자체 백엔드가 필요한 에이전트는 Deep Agents에 머무릅니다.

## 에이전트 이전하기

프로젝트를 제자리에서 변환합니다. 기존 구성, 모듈 구조, 의존성은 그대로 유지됩니다. `mda build`는 프로젝트 매니페스트를 교체하지 않고 필요한 의존성을 병합합니다.

먼저 `mda` CLI를 설치하려면 [빠른 시작](managed-agents-quickstart.md)을 참고하세요.

1. **프로젝트에 SDK 추가하기**

    ```bash
    uv add managed-deepagents
    ```

    `mda --version`이 보고하는 CLI 버전과 일치하도록 버전을 고정합니다.

    프로젝트가 Hatchling으로 빌드된다면 `pyproject.toml`에서 직접 참조를 허용합니다.

    ```toml title="pyproject.toml"
    [tool.hatch.metadata]
    allow-direct-references = true
    ```

    `mda build`는 `managed-deepagents` 요구 사항을 준비해 둔 런타임에 대한 경로 참조로 다시 쓰며, Hatchling은 기본적으로 이를 거부합니다. 이 설정이 없으면 `mda build`는 여전히 성공하지만 `mda dev`가 프로젝트를 설치하는 중에 `Dependency #N of field project.dependencies cannot be a direct reference`로 실패합니다. `mda init`으로 스캐폴딩한 프로젝트는 빌드 백엔드를 선언하지 않으므로, 이 설정은 기존 프로젝트를 변환할 때만 필요합니다.

    프로젝트가 이미 선언한 모든 의존성은 그대로 두세요. 도구와 미들웨어는 늘 하던 대로 계속 임포트합니다.

2. **에이전트 엔트리 다시 작성하기**

    위의 표를 사용해 프로젝트 루트의 `agent.py` 파일에서 호출 위치를 변환합니다.

    ```python title="agent.py (before)"
    from deepagents import create_deep_agent

    from tools.search import internet_search

    agent = create_deep_agent(
        model="openai:gpt-5.5",
        tools=[internet_search],
        system_prompt=SYSTEM_PROMPT,
        skills=["/skills/research/"],
        checkpointer=checkpointer,  # yours to construct and wire
    )
    ```

    ```python title="agent.py (after)"
    from managed_deepagents import define_deep_agent

    from tools.search import internet_search

    agent = define_deep_agent(
        name="persistent-agent",
        model="openai:gpt-5.5",
        tools=[internet_search],
    )
    ```

    엔트리는 `agent`라는 변수를 내보내야 하며, 정의 호출 자체가 이 파일에 있어야 합니다. 다른 모듈의 정의를 다시 내보내는 루트 엔트리는 실패하고, 오류는 실제 문제가 아니라 `name`을 언급합니다.

    그 외에는 `src/` 구성도 괜찮습니다. 패키지를 있는 자리에 두고 루트 엔트리에서 임포트하세요.

3. **프롬프트, 스킬, 메모리를 파일로 옮기기**

    시스템 프롬프트를 프로젝트 루트의 `instructions.md`에 넣습니다. 스킬마다 `skills/` 아래에 `SKILL.md`가 있는 자체 디렉터리를 만듭니다.

    에이전트에 여러 스레드에 걸쳐 지속되는 메모리가 필요하면 `memory`라는 변수를 내보내는 루트 파일에 선언합니다.

    ```python title="memory.py"
    from managed_deepagents import define_memory

    memory = define_memory(scope="agent")
    ```

    지속 메모리는 선택적으로 사용하는 기능이며, 파일이 없는 프로젝트는 아무것도 마운트하지 않습니다. 조절할 수 있는 것은 범위뿐입니다. `"agent"`는 배포의 모든 호출자가 공유하는 트리 하나를 마운트합니다. 에이전트가 그곳에 무엇을 보관할지 제어하려면 `instructions.md`에 메모리 정책을 작성하세요. [무엇을 기억할지 안내하기](managed-agents-memory.md)를 참고하세요.

    !!! warning

        `define_memory`는 빈 메모리 트리를 마운트합니다. 이전 `memory` 매개변수가 가리키던 파일의 내용은 옮겨지지 않으므로, 그 파일을 삭제하기 전에 에이전트에 여전히 필요한 내용을 `instructions.md`나 스킬로 옮기세요.

4. **샌드박스 선언하기**

    샌드박스 `backend`를 전달하던 에이전트에는 대신 관리형 샌드박스 선언이 필요합니다. 디렉터리를 만들고 선언하세요.

    ```python title="sandbox/__init__.py"
    from managed_deepagents import define_sandbox

    sandbox = define_sandbox(
        idle_ttl_seconds=600,
        default_timeout=600,
    )
    ```

    !!! warning

        샌드박스를 선언하면 `permissions`가 지워집니다. 파일 시스템 권한 규칙은 샌드박스 `execute` 도구를 비활성화하므로, 런타임은 셸 대신 규칙을 버립니다. 샌드박스를 쓰는 에이전트는 제공하는 도구로 제한하세요.

    스냅샷을 프로비저닝하려면 `sandbox/setup.sh`를 추가합니다. 샌드박스 백엔드가 없던 에이전트라면 이 단계를 건너뛰세요. [샌드박스](managed-agents-sandboxes.md)를 참고하세요.

5. **신원 선언하기**

    (선택) 각 호출자에게 비공개 스레드와 다운스트림 자격 증명을 제공하려면 루트 신원 선언을 추가합니다.

    ```python title="identity.py"
    from managed_deepagents import auth, define_identity

    identity = define_identity(auth=auth.langsmith_api_key())
    ```

    파일이 없으면 배포는 관리형 인증 없이 실행되며, `mda dev`는 이를 `Identity none`으로 보고합니다. [신원](managed-agents-identity.md)을 참고하세요.

6. **자격 증명을 설정하고 빌드 출력 무시하기**

    모델과 도구의 API 키를 프로젝트 루트의 `.env` 파일에 넣습니다. 셸에서 내보낸 값은 읽지 않습니다. 공유 워크스페이스 시크릿과 OAuth에는 대신 [연결](managed-agents-connections.md)을 사용하세요.

    빌드 디렉터리를 `.gitignore`에 추가합니다.

    ```text title=".gitignore"
    .env
    .env.*
    .mda/
    ```

    `mda build`는 프로젝트 루트 전체를 `.mda/build`로 복사하고 `mda deploy`가 이를 업로드합니다. 에이전트 엔트리 옆에 있는 것은 모두 에이전트와 함께 배포되므로, 배포에 필요 없는 것은 프로젝트 루트 밖으로 옮기세요.

7. **컴파일한 다음 실행하기**

    배포하지 않고 컴파일합니다.

    ```bash
    mda build
    ```

    그런 다음 로컬에서 시작합니다.

    ```bash
    mda dev
    ```

    !!! note

        `mda build`는 정의 호출을 검사하지 않으므로 관리형 매개변수가 남아 있어도 0으로 종료합니다. 남은 매개변수는 `mda dev`에서 그래프를 로드할 때 드러납니다.

    [로컬 개발](managed-agents-local-development.md)을 참고하세요.

8. **배포하기**

    프로젝트를 업로드하고 LangSmith가 빌드하고 호스팅하게 합니다.

    ```bash
    mda deploy
    ```

    [배포](managed-agents-deploy.md)를 참고하세요.

!!! tip

    이전하는 것이 아니라 새 에이전트를 시작하나요? 위의 신원, 샌드박스, `.env`, `.gitignore` 파일을 포함해 프로젝트 전체를 스캐폴딩하세요.

    ```bash
    mda init persistent-agent
    ```

    설치 채널이 작성 언어를 선택합니다. npm 패키지는 TypeScript를, PyPI 패키지는 Python을 스캐폴딩합니다. 이 명령은 새 디렉터리를 만들며 제자리에서 실행되지 않으므로, 마이그레이션보다는 완전히 새로운 프로젝트에 적합합니다. [빠른 시작](managed-agents-quickstart.md)을 참고하세요.

## 함께 보기

- [Deep Agents와의 관계](managed-agents-overview.md#relationship-to-deep-agents): 두 진입점이 다른 이유.
- [에이전트 정의](managed-agents-agent-definition.md): 전체 매개변수 레퍼런스.
- [프로젝트 구조](managed-agents-project-structure.md): 각 파일의 위치.
- [프로덕션으로 전환하기](https://docs.langchain.com/oss/python/deepagents/going-to-production): Deep Agents의 배포 옵션.
