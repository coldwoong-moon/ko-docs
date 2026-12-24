<!-- 원문: https://docs.langchain.com/langsmith/manage-contexts-sdk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SDK로 컨텍스트 관리하기

LangSmith SDK를 사용해 Context Hub의 에이전트와 스킬 저장소를 프로그램으로 푸시하고, 가져오고, 나열하고, 삭제합니다.

LangSmith [Python](https://docs.langchain.com/langsmith/smith-python-sdk) 및 [TypeScript](https://docs.langchain.com/langsmith/smith-js-ts-sdk) SDK를 사용해 [Context Hub](use-the-context-hub.md)의 **에이전트 저장소**와 **스킬 저장소**를 프로그램으로 관리합니다. CI에서 새 버전을 [푸시](#push-an-agent)하고, 런타임에 최신 커밋이나 고정된 커밋을 [가져와](#pull-an-agent) 에이전트에 컨텍스트를 주입하고, 추가 메서드로 저장소의 [존재 여부를 확인](#check-whether-a-repo-exists)하고, [나열하고 검색](#list-agents-and-skills)하고, 더 이상 필요 없는 것을 [삭제](#delete-an-agent-or-skill)합니다.

!!! note

    Context Hub 메서드에는 `langsmith>=0.7.35`(Python)와 `langsmith>=0.5.23`(TypeScript)이 필요합니다.

## 설정

1. 패키지를 설치합니다.

    === "pip"

        ```bash
        pip install -U langsmith
        ```

    === "uv"

        ```bash
        uv add langsmith
        ```

1. 환경 변수를 구성합니다. 환경에 이미 [`LANGSMITH_API_KEY`](create-account-api-key.md)가 설정되어 있으면 이 단계를 건너뛰세요. 그렇지 않으면 LangSmith의 **Settings > API Keys > Create API Key**에서 만든 다음 환경 변수로 설정합니다.

    ```bash
    export LANGSMITH_API_KEY="lsv2_..."
    ```

!!! note

    **Python 비동기:** 이 페이지에 나온 모든 메서드는 `langsmith`에서 임포트하는 `AsyncClient`에서도 동일한 시그니처로 사용할 수 있으며, 각 호출을 `await`하면 됩니다. TypeScript SDK는 기본적으로 비동기이므로 별도의 비동기 클라이언트가 없습니다.

## 에이전트 푸시하기

새 에이전트 저장소를 만들거나 기존 저장소의 새 버전을 커밋합니다. 저장소가 아직 없으면 제공한 메타데이터(`description`, `readme`, `tags`, `is_public`)로 만들어집니다. 이미 있으면 명시적으로 전달한 경우에만 해당 필드가 수정됩니다.

이 메서드는 [LangSmith UI](https://smith.langchain.com)의 새 커밋을 가리키는 URL을 반환합니다.

=== "Python"

    ```python
    from langsmith import Client
    from langsmith.schemas import FileEntry

    client = Client()

    url = client.push_agent(
        "email-assistant",
        files={
            "AGENTS.md": FileEntry(
                content="You are an email triage assistant.",
            ),
            "tools.json": FileEntry(content='{"tools": []}'),
        },
        description="Triages and drafts replies to incoming email.",
        tags=["email", "productivity"],
        is_public=False,
    )
    print(url)
    ```

## 스킬 푸시하기

`push_agent`와 인터페이스가 같지만 스킬 저장소에 커밋합니다. 다른 에이전트가 의존할 수 있는 재사용 가능한 능력에 사용하세요.

=== "Python"

    ```python
    from langsmith import Client
    from langsmith.schemas import FileEntry

    client = Client()

    url = client.push_skill(
        "deep-research",
        files={
            "SKILL.md": FileEntry(content="Conduct deep multi-step research."),
        },
        description="Multi-step web research with citations.",
        tags=["research"],
    )
    print(url)
    ```

### 다른 저장소에 연결하기

파일 내용을 인라인으로 넣는 대신, `files`의 항목은 다른 에이전트나 스킬 저장소로의 링크가 될 수 있습니다. 이를 통해 저장소 사이에 내용을 중복하지 않고 컨텍스트를 조합할 수 있습니다. 공유 스킬에 위임하는 에이전트가 한 예입니다.

`commit_id`를 생략하면 LangSmith는 이 커밋을 푸시할 때 해당 저장소의 최신 커밋에 연결합니다. 연결된 저장소가 나중에 업데이트되면 LangSmith는 그 업데이트를 이를 참조하는 상위 저장소로 전파합니다.

=== "Python"

    ```python
    from langsmith import Client
    from langsmith.schemas import AgentEntry, FileEntry, SkillEntry

    client = Client()

    url = client.push_agent(
        "email-assistant",
        files={
            "AGENTS.md": FileEntry(content="You are an email triage assistant."),
            # Link to the deep-research skill repo. Omit commit_id to always
            # resolve to the latest version, or pin it for reproducibility.
            "skills/research": SkillEntry(repo_handle="deep-research"),
            # Link to another agent repo.
            "agents/scheduler": AgentEntry(repo_handle="calendar-agent"),
        },
    )
    print(url)
    ```

## 푸시 매개변수

`push_agent` / `pushAgent`와 `push_skill` / `pushSkill`은 모두 다음 매개변수를 받습니다.

| 매개변수 | 타입 | 설명 |
| ---------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `identifier` | `string` | 저장소의 식별자. |
| `files` | `dict[str, Entry \| None]` | 파일 경로를 `Entry`에 매핑한 맵. 이 커밋에서 경로를 삭제하려면 `None` / `null`을 전달합니다. |
| `parent_commit` / `parentCommit` | `string`(선택) | 낙관적 동시성을 위한 상위 커밋 해시 접두사. 제공할 때는 8~64자여야 합니다. 최신 커밋과 일치하지 않으면 API가 409 충돌을 반환합니다. |
| `description` | `string`(선택) | 저장소 설명. 만들 때 설정되거나 업데이트할 때 수정됩니다. |
| `readme` | `string`(선택) | 저장소의 readme 내용. |
| `tags` | `string[]`(선택) | 저장소 태그. |
| `is_public` / `isPublic` | `boolean`(선택) | 저장소를 공개적으로 찾을 수 있는지 여부. |

## 에이전트 가져오기

에이전트 저장소의 스냅샷을 가져옵니다. 기본적으로 최신 커밋이 반환됩니다. 특정 버전을 가져오려면 `version`으로 커밋 해시나 태그를 전달하거나 식별자에 `owner/name:version` 형식으로 넣으세요.

!!! note

    **식별자 형식**: `identifier` 인수는 세 가지 형식을 받습니다.

    - `name`: 현재 워크스페이스 소유자를 기준으로 확인합니다.
    - `owner/name`: 완전한 형식입니다.
    - `owner/name:version`: 특정 커밋 해시나 태그에 고정합니다.

    선택적 `version` 인수는 식별자에 포함된 버전을 재정의합니다. 둘 다 제공하지 않으면 최신 커밋이 반환됩니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()

    agent = client.pull_agent("email-assistant")
    print(agent.commit_hash)
    print(list(agent.files))

    # Pull a specific commit.
    pinned = client.pull_agent("email-assistant", version="7ca95573")

    # Pull a tagged commit (for example, the production tag).
    prod = client.pull_agent("email-assistant:production")
    ```

## 스킬 가져오기

스킬 저장소의 스냅샷을 가져옵니다. `pull_agent`와 똑같이 동작하지만 `SkillContext`를 반환합니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()

    skill = client.pull_skill("deep-research")
    print(skill.files["SKILL.md"].content)
    ```

## 가져오기 매개변수

`pull_agent` / `pullAgent`와 `pull_skill` / `pullSkill`은 모두 다음 매개변수를 받습니다.

| 매개변수 | 타입 | 설명 |
| ------------ | ------------------- | --------------------------------------------------------------------------------- |
| `identifier` | `string` | 저장소의 식별자. `owner/name:version`처럼 버전을 인라인으로 포함할 수 있습니다. |
| `version` | `string`(선택) | 가져올 커밋 해시 또는 태그. 식별자에 포함된 버전을 재정의합니다. |

`pull_agent`는 `AgentContext`를, `pull_skill`은 `SkillContext`를 반환합니다.

## 저장소의 존재 여부 확인하기

푸시하거나 가져오기 전에 이 메서드들로 워크스페이스에 에이전트나 스킬 저장소가 있는지 확인합니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()

    if client.agent_exists("email-assistant"):
        print("agent already exists")

    if not client.skill_exists("deep-research"):
        print("skill not found")
    ```

## 에이전트와 스킬 나열하기

두 유형의 저장소를 나열합니다. 공개 범위, 보관 상태, 검색 쿼리에 대한 선택적 필터를 사용할 수 있습니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()

    # Python returns a paginated response.
    result = client.list_agents(limit=20, query="email")
    for repo in result.repos:
        print(repo.repo_handle)

    skills = client.list_skills(is_public=True)
    ```

| 매개변수 | 타입 | 설명 |
| ------------------------ | --------------------- | ------------------------------------------------------------ |
| `limit` | `int`(Python 전용) | 페이지당 반환할 최대 저장소 수. 기본값은 100입니다. |
| `offset` | `int`(Python 전용) | 건너뛸 저장소 수. 기본값은 0입니다. |
| `is_public` / `isPublic` | `boolean`(선택) | 공개(또는 비공개) 저장소만 필터링합니다. |
| `is_archived` / `isArchived` | `boolean`(선택) | 보관 상태로 필터링합니다. 기본값은 `False`입니다. |
| `query` | `string`(선택) | 저장소 핸들, 소유자 핸들, 설명, 태그에 대한 검색 쿼리. |

!!! note

    Python의 `list_agents` / `list_skills`는 수동으로 페이지를 넘길 수 있도록 명시적인 `limit`와 `offset`이 있는 페이지 단위 응답 객체를 반환합니다. TypeScript의 `listAgents` / `listSkills`는 소비하는 동안 페이지 넘김을 자동으로 처리하는 `AsyncIterableIterator`를 반환합니다.

## 에이전트 또는 스킬 삭제하기

!!! warning

    이 작업은 영구적이며 되돌릴 수 없습니다. 저장소를 삭제하면 그 저장소가 소유한 하위 파일 저장소도 제거됩니다.

워크스페이스에서 에이전트나 스킬 저장소를 삭제합니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()

    client.delete_agent("email-assistant")
    client.delete_skill("deep-research")
    ```
