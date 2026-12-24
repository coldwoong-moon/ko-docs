<!-- 원문: https://docs.langchain.com/langsmith/set-up-resource-tags | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 리소스 태그 설정하기

LangSmith 워크스페이스 안에서 프로젝트, 데이터셋, 프롬프트와 그 밖의 리소스를 정리하기 위한 리소스 태그를 만들고 관리합니다.

!!! info

    리소스 태그는 [Plus 및 Enterprise 플랜](https://docs.langchain.com/langsmith/pricing-plans)에서 사용할 수 있습니다.

[워크스페이스](administration-overview.md#workspaces)가 신뢰 경계와 접근 제어를 분리하는 데 도움이 된다면, 태그는 워크스페이스 안의 리소스를 정리하는 데 도움이 됩니다. 태그는 리소스에 연결할 수 있는 키-값 쌍입니다.

!!! note

    **커밋 태그와 혼동하지 마세요**: 리소스 태그는 워크스페이스 리소스(프로젝트, 데이터셋, 프롬프트 등)를 정리하고 필터링하는 데 사용하는 키-값 쌍입니다. [커밋 태그](manage-prompts.md#commit-tags)는 프롬프트의 커밋 기록에서 특정 버전을 참조하는 레이블입니다. 두 종류의 태그 모두 비슷한 용어(`prod`나 `staging` 등)를 사용할 수 있지만, 리소스 태그는 워크스페이스 전체에서 *리소스를 정리*하는 데 도움이 되고, 커밋 태그는 코드에서 프롬프트의 *어느 버전*을 사용할지 제어합니다.

[LangSmith UI](https://smith.langchain.com)에서, 또는 [REST API](smith-api-ref.md)를 사용해 프로그래밍 방식으로 리소스 태그를 관리할 수 있습니다.

=== "UI"

    ## 태그 만들기

    !!! note

        리소스 태그를 만들려면 [`workspaces:resource-tags:manage` 권한](https://docs.langchain.com/langsmith/organization-workspace-operations)이나 `workspaces:manage`([워크스페이스 관리자](rbac.md#workspace-admin) 역할에 기본으로 부여됨)가 있어야 합니다. 편집자는 업데이트 권한이 있는 리소스에 **Application** 태그를 적용할 수 있지만, 태그 키를 만들거나 다른 종류의 태그를 적용하려면 이 권한이 필요합니다. 리소스에 태그를 적용하는 방법에 대한 자세한 내용은 워크스페이스 작업의 [태그 절](https://docs.langchain.com/langsmith/organization-workspace-operations#tags)을 참고하세요.

    태그를 만들려면 다음과 같이 하세요.

    1. 워크스페이스 **Settings** 페이지로 이동해 왼쪽 사이드바에서 **Resource tags**를 클릭합니다.
    1. 여기서 키별로 묶인 기존 태그 값을 찾을 수 있습니다. LangSmith는 기본적으로 **Application**과 **Environment** 키를 만듭니다. 워크스페이스에서 첫 [에이전트](agent-registry.md#agent)를 만들면 **Agent** 키를 추가하며, 에이전트마다 에이전트의 식별자를 이름으로 하는 값이 하나씩 있습니다.
    1. 페이지 위쪽에서 **New Tag**를 선택합니다. 태그의 키와 값을 입력하라는 메시지가 표시됩니다. 기존 키를 사용하거나 새 키를 만들 수 있습니다.

        ![LangSmith UI의 Settings 메뉴에서 접근한 리소스 태그 만들기 모달.](../../langsmith/img/create-tag-light.png.webp)

    ## 리소스에 태그 배정하기

    새 태그를 만드는 것과 같은 사이드 패널에서 태그에 리소스를 배정할 수도 있습니다. **Assign resources** 섹션에서 해당 리소스를 검색하고 태그를 지정할 리소스를 선택하세요.

    !!! note

        리소스 태그는 워크스페이스 범위의 리소스에만 지정할 수 있습니다. 여기에는 에이전트 환경, 주석 대기열, 배포, 데이터셋, 프롬프트, 샌드박스, MCP 서버, 통합, 사용자 지정 앱, 평가자, 대화, 알림이 포함됩니다. [에이전트 환경](agent-environments.md)에 태그를 지정하면 전체 에이전트가 아니라 그 환경에만 태그가 지정됩니다.

    리소스에서 태그 배정을 해제하려면 태그 패널이나 리소스 태그 패널에서 태그 옆의 휴지통 아이콘을 클릭하세요.

    ## 태그 삭제하기

    [**Settings** 페이지 > **Resource tags** 페이지](https://smith.langchain.com/settings/workspaces/resource_tags)에서 태그의 키나 값을 삭제할 수 있습니다. 키를 삭제하려면 키 옆의 휴지통 아이콘을 클릭하세요. 값을 삭제하려면 값 옆의 휴지통 아이콘을 클릭하세요.

    키를 삭제하면 LangSmith가 그 키와 연결된 모든 값을 삭제합니다. 값을 삭제하면 그 값과 리소스 사이의 모든 연결이 사라집니다.

=== "API"

    ## API로 태그 관리하기

    LangSmith REST API를 사용해 프로그래밍 방식으로 리소스 태그를 만들고, 배정하고, 쿼리할 수 있습니다. 모든 태그 엔드포인트는 `/api/v1/workspaces/current/` 아래에 있으며 [API 키](create-account-api-key.md)가 필요합니다.

    ### 설정하기

    `requests` 라이브러리를 임포트하고 API 키와 헤더를 구성하세요. 이어지는 모든 예제는 이 변수가 스코프에 있다고 가정합니다.

    ```python
    import os
    import requests

    LANGSMITH_API_URL = "https://api.smith.langchain.com"
    LANGSMITH_API_KEY = os.environ["LANGSMITH_API_KEY"]
    headers = {"x-api-key": LANGSMITH_API_KEY, "Content-Type": "application/json"}
    ```

    ### 태그 키 만들기

    !!! note

        태그 키를 만들려면 [`workspaces:resource-tags:manage`](https://docs.langchain.com/langsmith/organization-workspace-operations)나 `workspaces:manage`가 필요합니다.
        기본 **Application** 키를 적용하려면 이 단계를 건너뛰고 대신 기존 키를 나열하세요.

    ```python
    response = requests.post(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/tag-keys",
        headers=headers,
        json={"key": "Environment", "description": "Deployment environment"},
    )
    response.raise_for_status()
    tag_key = response.json()
    tag_key_id = tag_key["id"]
    ```

    ### 태그 값 만들기

    ```python
    response = requests.post(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/tag-keys/{tag_key_id}/tag-values",
        headers=headers,
        json={"value": "production"},
    )
    response.raise_for_status()
    tag_value = response.json()
    tag_value_id = tag_value["id"]
    ```

    ### 리소스에 태그 배정하기

    ```python
    response = requests.post(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/taggings",
        headers=headers,
        json={
            "tag_value_id": tag_value_id,
            "resource_type": "project",
            "resource_id": "<project-uuid>",
        },
    )
    response.raise_for_status()
    tagging_id = response.json()["id"]
    ```

    유효한 `resource_type` 값은 `project`, `dataset`, `prompt`, `experiment`, `queue`,
    `deployment`, `dashboard`, `evaluator`, `mcp_server`, `fleet_integration`입니다.

    !!! note

        **권한**: **Agent**나 **Application** 태그를 배정하는 데는 대상 리소스에 대한 업데이트 권한만 필요하므로
        편집자는 태그 관리 권한 없이도 배정할 수 있습니다. 다른 태그 키를 배정하려면 `workspaces:resource-tags:manage`나 `workspaces:manage`가 필요합니다.

    **기존 태그 적용하기**: 키와 값이 이미 있으면(예: 기본 **Application** 키) 먼저 ID를 가져온 다음 바로 배정 단계로 넘어가세요.

    ```python
    tags = requests.get(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/tags",
        headers=headers,
    ).json()
    # tags is a list of {id, key, values: [{id, value}, ...]}
    ```

    ### 리소스를 만들 때 태그 지정하기

    프로젝트, 데이터셋, 프롬프트를 만들 때(포크와 복제 작업 포함) `tag_value_ids`를 전달할 수 있습니다. 태그는 리소스 생성과 같은 트랜잭션에서 원자적으로 적용되므로 리소스에 잠시라도 태그가 없는 순간이 생기지 않습니다. 이는 [ABAC 정책](https://docs.langchain.com/langsmith/abac)을 적용할 때 중요합니다.

    태그 값이 이미 있어야 합니다. UUID를 리스트로 전달하세요(최대 100개).

    ```python
    # Look up the tag value IDs you want to apply
    tags = requests.get(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/tags",
        headers=headers,
    ).json()
    # tags is a list of {id, key, values: [{id, value}, ...]}
    env_tag_value_id = next(
        v["id"]
        for t in tags if t["key"] == "Environment"
        for v in t["values"] if v["value"] == "production"
    )

    # Create a project and tag it immediately
    response = requests.post(
        f"{LANGSMITH_API_URL}/api/v1/sessions",
        headers=headers,
        json={
            "name": "my-project",
            "tag_value_ids": [env_tag_value_id],
        },
    )
    response.raise_for_status()
    project = response.json()
    ```

    다음 엔드포인트도 같은 `tag_value_ids` 필드를 받습니다.

    | 엔드포인트 | 설명 |
    |----------|-------------|
    | `POST /api/v1/sessions` | 추적 프로젝트 만들기 |
    | `POST /api/v1/datasets` | 데이터셋 만들기(CSV 업로드와 실험 업로드 변형에서도 허용) |
    | `POST /api/v1/datasets/{dataset_id}/clone` | 데이터셋 복제하기 |
    | `POST /api/v1/repos` | 프롬프트 만들기 |
    | `POST /api/v1/repos/{repo_id}/fork` | 프롬프트 포크하기 |

    !!! note

        **권한**: 생성 시 **Agent**나 **Application** 태그를 적용하는 데는 리소스 유형에 대한 업데이트 권한만 필요합니다. 다른 태그 키를 적용하려면 [`workspaces:resource-tags:manage`](https://docs.langchain.com/langsmith/organization-workspace-operations)나 `workspaces:manage`가 필요합니다.

    !!! tip

        LangSmith SDK 추적을 사용하고 트레이스 수집 중에 프로젝트가 자동으로 만들어지는 경우, 그 자동 생성 경로에서는 `tag_value_ids` 매개변수를 사용할 수 없습니다. 처음부터 ABAC 정책이 적용되게 하려면 트레이스 세션을 시작하기 전에 원하는 `tag_value_ids`와 함께 `POST /api/v1/sessions`로 프로젝트를 미리 만드세요.

    ### 태그 쿼리하기

    ```python
    # All tag keys and values in the workspace
    tags = requests.get(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/tags",
        headers=headers,
    ).json()

    # Tags on a specific resource
    resource_tags = requests.get(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/tags/resource",
        headers=headers,
        params={"resource_type": "project", "resource_id": "<project-uuid>"},
    ).json()

    # All resources tagged with a specific value
    taggings = requests.get(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/taggings",
        headers=headers,
        params={"tag_value_id": tag_value_id},
    ).json()
    ```

    ### 리소스에서 태그 제거하기

    ```python
    requests.delete(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/taggings/{tagging_id}",
        headers=headers,
    )
    ```

    ### 태그 키나 값 삭제하기

    ```python
    # Delete a value (removes all resource assignments for that value)
    requests.delete(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/tag-keys/{tag_key_id}/tag-values/{tag_value_id}",
        headers=headers,
    )

    # Delete a key (also deletes all its values)
    requests.delete(
        f"{LANGSMITH_API_URL}/api/v1/workspaces/current/tag-keys/{tag_key_id}",
        headers=headers,
    )
    ```

    요청/응답 필드의 전체 목록은 [API 레퍼런스](smith-api-ref.md)를 참고하세요.
