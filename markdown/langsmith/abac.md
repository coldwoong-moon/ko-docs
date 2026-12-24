<!-- 원문: https://docs.langchain.com/langsmith/abac | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 어트리뷰트 기반 접근 제어

역할 기반 접근 제어를 바탕으로 하는 접근 정책을 사용해 리소스 태그, 루트 실행 메타데이터, 루트 실행 소유자에 따라 LangSmith 리소스에 대한 접근을 부여하거나 제한합니다.

어트리뷰트 기반 접근 제어(ABAC)를 사용하면 조직 관리자가 리소스의 어트리뷰트에 따라 LangSmith 리소스에 대한 접근을 부여하거나 제한할 수 있습니다.

ABAC는 [역할 기반 접근 제어(RBAC)](rbac.md)를 바탕으로 합니다. 역할은 모든 프로젝트 읽기처럼 워크스페이스 전체에 걸친 권한을 부여합니다. 접근 정책은 `Environment=Development` 태그가 지정된 프로젝트처럼 어트리뷰트가 일치하는 리소스로 그 권한을 좁히거나 넓힙니다.

접근 정책은 다음 세 종류의 어트리뷰트와 일치시킬 수 있습니다.

- **리소스 태그**(`resource_tag_key`): 프로젝트, 데이터셋, 프롬프트와 그 밖의 워크스페이스 리소스에 지정된 [리소스 태그](set-up-resource-tags.md)입니다.
- **루트 실행 메타데이터**(`root_run_metadata`): 각 트레이스의 루트 실행에 있는 메타데이터입니다. 사용자가 프로젝트 안에서 어떤 트레이스를 읽을 수 있는지 제어할 때 사용합니다. 자세한 내용은 [루트 실행 메타데이터로 트레이스 접근 제어하기](#control-trace-access-with-root-run-metadata)를 참고하세요.
- **루트 실행 소유자**(`root_run_ls_user_id`): 각 트레이스의 루트 실행을 보낸 LangSmith 사용자입니다. 프로젝트에서 사용자에게 자신의 트레이스만 보여 줄 때 사용합니다. 자세한 내용은 [루트 실행 소유자로 트레이스 접근 제어하기](#control-trace-access-by-root-run-owner)를 참고하세요.

!!! note

    ABAC는 Enterprise 플랜에서 사용할 수 있습니다. 이 기능에 관심이 있다면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요. 다른 플랜은 기본적으로 모든 사용자에게 Admin 역할을 사용합니다.

## 시작하기 전에

다음이 필요합니다.

- **조직에 활성화된 ABAC**: LangSmith Cloud에서 ABAC는 Enterprise 플랜에 포함됩니다. 셀프 호스팅 배포에서는 [ABAC가 기본으로 활성화되는](#enable-abac-on-a-self-hosted-deployment) 경우를 확인하세요.
- **정책 관리 권한**: 정책을 만들거나 편집하거나 삭제하려면 `organization:access-control:manage`가 필요하며, [Organization Admin](rbac.md#organization-admin)과 [Organization Operator](rbac.md#organization-operator)가 이 권한을 가지고 있습니다.
- **리소스 태그**: 태그 기반 조건을 사용하려면 워크스페이스에 [리소스 태그를 설정](set-up-resource-tags.md)하세요. 루트 실행 메타데이터나 루트 실행 소유자 조건만 사용하는 정책에는 리소스 태그가 필요하지 않습니다.
- **API 자격 증명**: API로 정책을 관리하려면 `organization:access-control:manage`가 있는 사용자의 개인 액세스 토큰(PAT)이나 Organization Admin 권한이 있는 조직 범위 서비스 키를 사용하세요. 요청은 API URL로 보냅니다. LangSmith Cloud에서는 [리전 URL](cloud-regions.md#region-urls)에서 해당 리전의 API URL을 찾으세요. 셀프 호스팅 배포에서는 `https://<your-langsmith-domain>/api`를 사용하세요.

## 셀프 호스팅 배포에서 ABAC 활성화하기

[셀프 호스팅](self-hosted.md) 배포에서 ABAC를 사용하려면 Helm 차트 버전 0.11.28 이상이 필요합니다. 차트 버전 0.13.38부터 LangSmith는 개인 조직이 아닌 조직에 ABAC를 기본으로 활성화합니다. 해야 할 일은 차트 버전에 따라 다릅니다.

| 차트 버전 | ABAC 기본값 | 우선순위 | 조치 |
| --- | --- | --- | --- |
| 0.11.28~0.13.37 | 꺼짐 | 조직 설정 | 특정 조직에 활성화하거나 배포 기본값을 설정합니다. |
| 0.13.38~0.15.x | 켜짐 | 조직 설정 | 조직에 ABAC가 비활성화되어 있으면 그 조직에 활성화합니다. |
| 0.16.0 이상 | 켜짐 | 배포 기본값 | 없음. |

0.16.0보다 이전 차트 버전에서는 다음 옵션 중 하나로 ABAC를 활성화하세요. 0.16.0 이상에서는 배포 기본값이 개인 조직이 아닌 모든 조직에 적용되며, 조직별 설정은 효과가 없습니다.

- **특정 조직에 활성화하기**: `<organization_id>`를 UI의 조직 설정 페이지에서 복사한 ID로 바꾸고 LangSmith PostgreSQL 데이터베이스에 다음을 실행하세요.

    ```sql
    UPDATE organizations SET config = config || '{"can_use_abac": true}' WHERE id = '<organization_id>' AND NOT is_personal;
    ```

- **배포 기본값 설정하기**: `values.yaml`에 다음 환경 변수를 추가하세요.

    ```yaml
    commonEnv:
      - name: DEFAULT_ORG_FEATURE_CAN_USE_ABAC
        value: "true"
    ```

    이 차트 버전들에서 배포 기본값은 이미 명시적인 ABAC 설정이 있는 조직을 재정의하지 않습니다. 그런 조직을 변경하려면 조직별 옵션을 사용하세요.

    개인 조직에는 [RBAC](rbac.md)가 활성화되어 있지 않으므로 이 설정은 개인 조직에 효과가 없습니다.

## 접근 정책 구조

접근 정책은 서로 다른 두 가지 질문에 답합니다.

| 질문 | 설정하는 곳 |
| --- | --- |
| **누구의 접근이 바뀌는가?** | 정책을 워크스페이스 역할이나 사용자 그룹에 연결합니다. LangSmith는 그 역할을 가졌거나 그 그룹에 속한 사람에 대해 정책을 확인합니다. |
| **무엇에 접근할 수 있는가?** | 효과(**Allow** 또는 **Deny**)를 설정하고 규칙을 추가합니다. 각 규칙은 권한 하나와, 그 권한이 적용되는 리소스를 식별하는 조건을 선택합니다. |

예를 들어 People 팀이 에이전트의 트레이스를 `Team=People` 태그가 지정된 프로젝트로 보내고, 팀에서 승인된 리드만 이를 읽어야 한다고 합시다. 팀은 리드들을 사용자 그룹에 넣고 그 그룹에 **Allow** 정책을 연결합니다. 이것이 누구의 접근이 바뀌는지에 대한 답입니다. 정책의 `runs:read` 규칙은 `Team=People` 태그와 일치하며, 이것이 무엇에 접근할 수 있는지에 대한 답입니다.

허용 정책은 접근을 추가하기만 합니다. 역할이 이미 `runs:read`를 부여하는 구성원은 여전히 People 팀의 트레이스를 읽을 수 있습니다. 이들의 접근을 막으려면 [승인된 팀 리드로 트레이스 접근 제한하기](user-management.md#limit-trace-access-to-approved-team-leads)를 참고하세요.

API에서 접근 정책은 효과 하나와 하나 이상의 조건 그룹을 가진 JSON 객체입니다. 만들 때 워크스페이스 역할을 포함할 수 있습니다.

```json
{
  "name": "Policy Name",
  "description": "Optional description",
  "effect": "allow | deny",
  "condition_groups": [
    {
      "permission": "projects:read",
      "resource_type": "project",
      "conditions": [
        {
          "attribute_name": "resource_tag_key",
          "attribute_key": "Environment",
          "operator": "equals",
          "attribute_value": "Production"
        }
      ]
    }
  ],
  "role_ids": ["<role-uuid>"]
}
```

### 효과

`effect`는 조건이 일치할 때 어떤 일이 일어나는지 결정합니다.

- **`allow`**: 조건이 일치하면 접근을 부여합니다.
- **`deny`**: 조건이 일치하면 접근을 차단합니다.

!!! note

    거부 정책이 항상 우선합니다. 허용 정책과 거부 정책이 모두 일치하면 접근이 거부됩니다.

### 조건 그룹

`condition_groups` 배열에는 하나 이상의 조건 그룹이 들어 있습니다. LangSmith는 여러 조건 그룹을 **OR 논리**로 평가합니다. 어느 한 그룹이라도 일치하면 정책이 적용됩니다.

각 조건 그룹에는 다음 필드가 있습니다.

- **`permission`**: 이 그룹이 적용되는 권한입니다.
- **`resource_type`**: 일치시킬 리소스 유형입니다.
- **`conditions`**: 조건의 배열이며, 그룹 안에서 **AND 논리**로 평가됩니다.

#### 조건 그룹 제한

기본적으로 API는 접근 정책마다 조건 그룹을 최대 100개, 조건 그룹마다 조건을 최대 5개까지 허용합니다. 이 제한은 각 정책에 따로 적용됩니다.

셀프 호스팅 LangSmith에서는 API 제한이 배포 전체에 적용됩니다. 제한을 변경하려면 Helm 값의 `platformBackend.deployment.extraEnv`를 통해 플랫폼 백엔드에 `MAX_CONDITION_GROUPS_PER_ACCESS_POLICY`와 `MAX_CONDITIONS_PER_CONDITION_GROUP`을 설정하세요.

```yaml
platformBackend:
  deployment:
    extraEnv:
      - name: MAX_CONDITION_GROUPS_PER_ACCESS_POLICY
        value: "200"
      - name: MAX_CONDITIONS_PER_CONDITION_GROUP
        value: "10"
```

`extraEnv`가 동작하는 방식은 [Helm 차트에서 환경 변수 구성하기](self-host-environment-variables.md)를 참고하세요.

그룹이 더 필요하면 같은 역할에 연결된 여러 정책으로 나누세요.

#### 리소스 유형과 권한

| 리소스 유형 | 지원되는 권한 |
|---------------|----------------------|
| `project` | `projects:read`, `projects:update`, `projects:delete`, `runs:read`, `runs:read-inputs`, `runs:read-outputs`, `runs:share`, `runs:delete`, `projects:increase-trace-tier`, `projects:decrease-trace-tier` |
| `prompt` | `prompts:read`, `prompts:update`, `prompts:delete`, `prompts:share`, `prompts:tag` |
| `dataset` | `datasets:read`, `datasets:update`, `datasets:delete`, `datasets:share`, `datasets:download`, `datasets:clone` |
| `deployment` | `deployments:read`, `deployments:update`, `deployments:delete` |
| `queues` | `annotation-queues:create`, `annotation-queues:delete`, `annotation-queues:read`, `annotation-queues:update` |
| `mcp_server` | `mcp-servers:read`, `mcp-servers:invoke`, `mcp-servers:update`, `mcp-servers:delete`. [Fleet 도구 접근 제어](fleet/access-and-oversight.md#tool-access-control)를 참고하세요. |
| `fleet_integration` | `mcp-servers:read`, `mcp-servers:invoke`. [Fleet 도구 접근 제어](fleet/access-and-oversight.md#tool-access-control)를 참고하세요. |

일부 리소스 유형은 다르게 평가됩니다.

- **실행**: 실행에는 자체 태그가 없습니다. 실행 권한(`runs:read`, `runs:read-inputs`, `runs:read-outputs`, `runs:create`, `runs:share`, `runs:delete`)은 상위 프로젝트의 태그를 기준으로 평가됩니다. 입력 및 출력 권한이 응답에 미치는 영향은 [실행 입력과 출력에 대한 접근 제어하기](#control-access-to-run-inputs-and-outputs)를 참고하세요.
- **에이전트 환경**: `project` 리소스 유형은 에이전트 환경을 포괄합니다. 이 유형에 대한 정책은 에이전트 전체가 아니라 각 [환경](agent-environments.md)에 따로 적용됩니다.
- **데이터셋 복제**: 복제는 원본 데이터셋의 예제를 대상 데이터셋으로 복사합니다. LangSmith는 `datasets:clone`을 각 데이터셋의 태그에 대해 한 번씩, 모두 두 번 확인합니다. 정책은 두 데이터셋 모두에 `datasets:clone`을 부여해야 합니다.

#### 조건

`conditions` 배열의 각 조건에는 다음 필드가 있습니다.

- **`attribute_name`**: 리소스 태그와 일치시키려면 `resource_tag_key`, 루트 실행 메타데이터와 일치시키려면 `root_run_metadata`, 루트 실행 소유자와 일치시키려면 `root_run_ls_user_id`입니다.
- **`attribute_key`**: `Environment`나 `Application`처럼 일치시킬 태그 키 또는 메타데이터 키입니다. `root_run_ls_user_id`에는 빈 문자열을 사용하세요.
- **`operator`**: 비교 연산자입니다.
- **`attribute_value`**: 비교할 값입니다.

아래 연산자는 `resource_tag_key` 조건에 적용됩니다. `root_run_metadata`와 `root_run_ls_user_id` 조건은 `equals`만 지원합니다. 해당 규칙은 [루트 실행 메타데이터로 트레이스 접근 제어하기](#control-trace-access-with-root-run-metadata)와 [루트 실행 소유자로 트레이스 접근 제어하기](#control-trace-access-by-root-run-owner)를 참고하세요.

#### 연산자

| 연산자 | 설명 |
|----------|-------------|
| `equals` | 정확히 일치(대소문자 구분) |
| `not_equals` | 값이 다름(대소문자 구분) |
| `equals_ignore_case` | 정확히 일치(대소문자 구분 안 함) |
| `not_equals_ignore_case` | 값이 다름(대소문자 구분 안 함) |
| `matches` | `*`와 `?` 와일드카드를 사용한 glob 패턴 일치 |
| `not_matches` | 값이 glob 패턴과 일치하지 않을 때 일치 |

#### `_if_exists` 변형

각 연산자에는 `_if_exists` 변형이 있습니다. 이 변형은 태그 키가 없으면 기본으로 일치하고, 태그가 있으면 평소처럼 조건을 평가합니다.

| 연산자 | 설명 |
|----------|-------------|
| `equals_if_exists` | 정확히 일치(대소문자 구분)하거나 태그 키가 없는 경우 |
| `not_equals_if_exists` | 값이 다르거나(대소문자 구분) 태그 키가 없는 경우 |
| `equals_ignore_case_if_exists` | 정확히 일치(대소문자 구분 안 함)하거나 태그 키가 없는 경우 |
| `not_equals_ignore_case_if_exists` | 값이 다르거나(대소문자 구분 안 함) 태그 키가 없는 경우 |
| `matches_if_exists` | glob 패턴과 일치하거나 태그 키가 없는 경우 |
| `not_matches_if_exists` | 값이 glob 패턴과 일치하지 않거나 태그 키가 없는 경우에 일치 |

!!! tip

    **허용** 정책에서 `_if_exists` 변형은 조건과 일치하거나 지정한 태그 키가 없는 리소스에 대한 접근을 부여합니다. **거부** 정책에서는 조건과 일치하거나 태그 키가 없는 리소스를 차단합니다.

### 역할

`role_ids` 배열은 정책이 적용되는 워크스페이스 역할을 지정합니다. LangSmith는 사용자 그룹을 통해 역할을 받은 경우를 포함해, 사용자가 조직에서 그 역할을 가진 모든 곳에서 정책을 평가합니다.

정책은 만들 때 [워크스페이스 역할](rbac.md#workspace-roles)(내장 역할 또는 [사용자 지정](rbac.md#custom-roles) 역할)에 연결하거나, 나중에 UI나 API로 연결할 수 있습니다.

정책은 [사용자 그룹](user-groups.md#access-policies)에도 연결할 수 있습니다. 사용자 그룹의 정책은 사용자 그룹이 접근할 수 있는 워크스페이스에서 그 구성원에게 적용됩니다.

ID 제공자에서 사용자를 역할에 자동으로 프로비저닝하려면 [SCIM](user-management.md#set-up-scim-for-your-organization)을 참고하세요.

## 접근 정책 관리하기

접근 정책은 조직 설정에서 시각적 편집기로 관리하거나 [LangSmith API](https://docs.langchain.com/langsmith/smith-api/access_policies/list-access-policies)로 관리합니다. 둘 다 `organization:access-control:manage`가 필요합니다.

### UI에서 접근 정책 만들기

시각적 편집기에서 각 **규칙**은 [조건 그룹](#condition-groups)에 해당합니다.

접근 정책을 만들려면 다음과 같이 하세요.

1. **Settings** > **Organization** > **Access Policies (ABAC)**로 이동합니다.
2. **Policies** 탭에서 **Create policy**를 클릭합니다.
3. **Name**을 입력하고, 원하면 **Description**도 입력합니다.
4. **Effect**를 **Allow** 또는 **Deny**로 설정합니다.
5. **Add rule**을 클릭한 다음 **Resource Type**과 **Permission**을 선택합니다.
6. **Add condition**을 클릭하고 조건 소스를 선택합니다.

    - **Resource tag**: **Tag Key**, 연산자, **Tag Value**를 입력합니다. 정책에서 사용하기 전에 [리소스 태그를 만드세요](set-up-resource-tags.md).
    - **Root-run metadata**: 먼저 **Resource Type**으로 **Project**를, **Permission**으로 `runs:read`, `runs:read-inputs`, `runs:read-outputs` 중 하나를 선택합니다. **Metadata Key**와 **Metadata Value**를 입력합니다. 연산자는 `equals`로 고정되어 있고, **Metadata Value**에는 현재 사용자와 일치하는 `${user.ls_user_id}`가 미리 채워져 있습니다. 고정된 값과 일치시키려면 이를 리터럴 값으로 바꾸세요. 요구 사항과 예제는 [UI에서 루트 실행 메타데이터 정책 만들기](#create-a-root-run-metadata-policy-in-the-ui)를 참고하세요.
    - **Root-run owner**: 이 소스는 허용 정책에서만 사용하세요. 먼저 **Resource Type**으로 **Project**를, **Permission**으로 `runs:read`, `runs:read-inputs`, `runs:read-outputs` 중 하나를 선택합니다. 연산자는 `equals`로 고정되어 있고, **LangSmith user ID**에는 현재 사용자와 일치하는 `${user.ls_user_id}`가 미리 채워져 있습니다. 특정 사용자의 트레이스와 일치시키려면 이를 그 사용자의 LangSmith 사용자 ID로 바꾸세요. 예제는 [사용자에게 자신의 트레이스만 보여 주기](#show-users-only-their-own-traces)를 참고하세요.

7. **Save condition**을 클릭하고 조건이 더 있으면 추가한 다음, **Add rule**을 클릭해 정책 편집기로 돌아갑니다. 한 규칙 안의 조건은 모두 일치해야 하며, 여러 규칙에는 OR 논리가 사용됩니다.
8. (선택 사항) 정책이 만료되도록 [종료 시간](#set-an-end-time)을 설정합니다.
9. (선택 사항) **Roles**에서 **Add**를 클릭합니다. 워크스페이스 역할을 선택하고 **Add roles**를 클릭합니다. 역할을 추가하기 전에 각 역할의 권한을 살펴볼 수 있습니다. 이 단계를 건너뛰면 정책을 역할이나 [사용자 그룹](user-groups.md#access-policies)에 연결할 때까지 정책은 효과가 없습니다.
10. 마치려면 **Create policy**를 클릭합니다.

!!! tip

    정책을 JSON으로 작성하려면 정책 편집기에서 **UI** 옆에 있는 **JSON editor** 아이콘을 클릭하세요. JSON 편집기는 지금까지 만든 정책을 [접근 정책 구조](#access-policy-structure)로 보여 줍니다.

### 접근 정책 편집하거나 삭제하기

**Policies** 탭에서 정책의 **Actions** 열에 있는 아이콘을 사용합니다. 역할을 연결하거나 분리하는 것을 포함해 정책을 편집하려면 편집 아이콘을 클릭하고, 변경한 다음 **Save changes**를 클릭하세요. 정책을 삭제하려면 삭제 아이콘을 클릭하고, 확인을 위해 정책 이름을 입력한 다음 **Delete**를 클릭하세요.

!!! warning

    정책을 삭제하면 역할 및 사용자 그룹과의 연결도 제거됩니다. 거부 정책을 삭제하면 접근이 부여될 수 있습니다. 허용 정책을 삭제하면 접근이 제거될 수 있습니다.

### 종료 시간 설정하기

!!! note

    정책 종료 시간은 [BYOC](byoc.md)를 포함한 LangSmith Cloud에서 사용할 수 있습니다. 셀프 호스팅 LangSmith는 [Helm 차트 버전 0.19.0-rc.26](https://github.com/langchain-ai/helm/releases/tag/langsmith-0.19.0-rc.26) 이상에서 종료 시간을 지원합니다.

종료 시간을 설정하면 허용 정책이나 거부 정책이 일시적으로만 적용됩니다. 만료된 뒤에도 접근은 다른 정책과 RBAC 권한에 따라 결정됩니다. LangSmith는 정책과 그 연결을 유지하고 UI에 **Expired**로 표시합니다.

정책 편집기의 UI 모드나 JSON 모드에서 **End Time**을 미래의 날짜와 시간으로 설정하세요. 만료된 정책을 연장하려면 정책을 편집해 새로운 미래 시간을 선택하세요. 영구적으로 만들려면 **End Time**을 지우고 저장하세요.

API에서는 정책을 [만들거나](https://docs.langchain.com/langsmith/smith-api/access_policies/create-an-access-policy) [업데이트할](https://docs.langchain.com/langsmith/smith-api/access_policies/update-an-access-policy) 때 선택 필드인 `expires_at`을 미래의 RFC 3339 타임스탬프로 설정하세요. 업데이트할 때 이 필드를 생략하면 종료 시간이 바뀌지 않습니다. 종료 시간을 제거하려면 `null`을 보내세요. 종료 시간 없이 만든 정책은 만료되지 않습니다.

기본적으로 정책은 만료된 뒤에도 최대 1분 동안 접근에 계속 영향을 줄 수 있습니다. 기존 종료 시간을 변경하면 적용되기까지 약 2분이 걸릴 수 있습니다.

BYOC 배포에서, 종료 시간을 지원하도록 업그레이드되지 않은 데이터 플레인은 역할에 연결된 만료된 정책을 최대 1시간 동안 계속 적용할 수 있습니다.

### 사용자 그룹에 정책 연결하기

[사용자 그룹](user-groups.md)은 정책을 만들지 않습니다. 기존 정책을 연결합니다.

- 사용자 그룹에 정책을 연결하려면 `organization:user-groups:manage-policies`가 필요합니다.
- Workspace Admin은 `workspaces:user-groups:manage-policies`로 자신의 워크스페이스에서 기존 정책을 [워크스페이스 전용 정책](user-groups.md#add-workspace-only-members-and-policies)으로 사용자 그룹에 연결할 수 있습니다.

## ABAC가 RBAC와 함께 동작하는 방식

리소스에 대한 접근을 결정할 때 [RBAC](rbac.md) 권한과 ABAC 정책을 모두 고려합니다.

- ABAC **거부** 정책은 RBAC 권한보다 우선합니다.
- ABAC **허용** 정책은 RBAC 권한이 없어도 접근을 부여할 수 있습니다.
- 일치하는 ABAC 정책이 없으면 시스템은 RBAC로 폴백합니다.

사용자가 [사용자 그룹](user-groups.md)에 속해 있으면 LangSmith는 사용자의 역할과 모든 사용자 그룹에서 온 권한과 정책을 함께 평가합니다. 어느 출처에서 왔든 일치하는 거부 정책은 여전히 접근을 차단합니다.

접근 모델은 조직에 어떤 기능이 활성화되어 있는지에 따라 달라집니다.

| RBAC 활성화 | ABAC 활성화 | 동작 |
|--------------|--------------|----------|
| ✗ | ✗ | 모든 워크스페이스 구성원이 Admin 수준의 접근 권한을 가짐 |
| ✓ | ✗ | 표준 RBAC(역할 권한에 따른 접근) |
| ✓ | ✓ | RBAC + ABAC(세분화된 어트리뷰트 기반 접근 제어) |

RBAC와 ABAC가 모두 활성화되어 있으면 각 요청은 다음과 같이 처리됩니다.

| RBAC가 허용 | 허용 정책 일치 | 거부 정책 일치 | 결과 |
|--------------|---------------------|---------------------|--------|
| ✓ | ✓ | ✗ | **허용됨** |
| ✓ | ✗ | ✗ | **허용됨**(RBAC 폴백) |
| ✓ | ✓ | ✓ | **거부됨**(거부가 우선) |
| ✓ | ✗ | ✓ | **거부됨**(거부가 우선) |
| ✗ | ✓ | ✗ | **허용됨**(ABAC가 접근을 부여) |
| ✗ | ✗ | ✗ | **거부됨** |
| ✗ | ✓ | ✓ | **거부됨**(거부가 우선) |

## 실행 입력과 출력에 대한 접근 제어하기

`runs:read`는 사용자가 실행을 볼 수 있는지 제어합니다. `runs:read-inputs`와 `runs:read-outputs`는 사용자가 실행의 입력과 출력을 볼 수 있는지 제어합니다. 메시지 보기와 궤적 보기에는 두 권한이 모두 필요합니다.

이 권한에 대한 정책은 `resource_type: "project"`를 사용하며 각 실행의 상위 프로젝트에 있는 태그를 평가합니다. 워크스페이스의 다른 프로젝트는 그대로 두고 민감한 프로젝트에서만 입력이나 출력, 또는 둘 다를 숨길 때 사용하세요. [ABAC가 RBAC와 함께 동작하는 방식](#how-abac-works-with-rbac)에서 설명한 것처럼, 이 권한에서도 RBAC와 ABAC는 다른 권한과 같은 방식으로 결합됩니다. 예제는 [민감한 프로젝트에서 실행 입력과 출력 숨기기](#6-hide-run-inputs-and-outputs-in-sensitive-projects)를 참고하세요.

이 권한에는 루트 실행 메타데이터 조건과 루트 실행 소유자 조건도 사용할 수 있으며, 이 조건은 허용 정책과 일치하는 트레이스에서만 입력과 출력을 부여합니다. 규칙은 [루트 실행 메타데이터로 트레이스 접근 제어하기](#control-trace-access-with-root-run-metadata)를 참고하세요.

## 루트 실행 메타데이터로 트레이스 접근 제어하기

`root_run_metadata` 조건은 각 트레이스의 루트 실행 메타데이터에 있는 키를 기준으로, 사용자가 프로젝트에서 읽을 수 있는 트레이스를 제한합니다. 트레이스를 별도의 프로젝트로 옮기지 않고 프로젝트의 일부 트레이스를 숨기거나, 사용자에게 자신을 대상으로 레이블이 지정된 트레이스만 보여 줄 때 사용하세요.

`root_run_metadata` 조건은 `resource_type: "project"`이고 `permission`이 `runs:read`, `runs:read-inputs`, `runs:read-outputs` 중 하나인 조건 그룹에서만 유효합니다. 다음 필드를 받습니다.

- **`attribute_key`**: 루트 실행 메타데이터의 최상위 키입니다. 중첩 키는 지원되지 않으므로 키에 `.`를 포함할 수 없습니다.
- **`operator`**: `equals`만 가능합니다. 일치 여부는 대소문자를 구분합니다.
- **`attribute_value`**: 일치시킬 값 또는 자리 표시자 `${user.ls_user_id}`입니다. 자리 표시자는 요청을 보내는 사용자의 `ls_user_id`와 일치합니다. 이 값은 [`GET /auth/public`](https://docs.langchain.com/langsmith/smith-api/auth/get-public-auth-info)에서 가져옵니다. 응답의 `ls_user_id` 필드를 사용하세요. 이 필드는 `user_id`나 사용자 객체의 `id`와 다릅니다.

`attribute_key`와 `attribute_value`에는 큰따옴표나 백슬래시를 포함할 수 없으며, 각각 255바이트로 제한됩니다. `${`로 시작하는 값은 정확히 `${user.ls_user_id}`여야 합니다.

조건 그룹에서 `root_run_metadata` 조건을 `resource_tag_key` 조건과 결합할 수 있습니다. 태그 조건은 그룹이 적용되는 프로젝트를 선택하고, 메타데이터 조건은 그 프로젝트의 트레이스를 선택합니다. 그룹의 모든 조건이 일치해야 합니다.

읽기에는 `runs:read` 조건만 적용됩니다. 트레이스 조건이 있는 `runs:read-inputs` 또는 `runs:read-outputs` 그룹은 그 조건이 사용자가 읽을 수 있는 모든 트레이스를 포괄할 때만 해당 권한을 부여합니다. 허용 정책이 부여하는 트레이스의 입력과 출력을 보여 주려면, 정책에 `runs:read` 그룹과 같은 조건을 가진 `runs:read-inputs` 그룹과 `runs:read-outputs` 그룹을 넣으세요. 입력 또는 출력 그룹의 조건이 더 좁으면 프로젝트 전체에서 그 권한이 거부됩니다. 입력 또는 출력 권한에만 트레이스 조건을 둔 거부 정책도 마찬가지입니다.

조건은 루트 실행만 평가하므로 한 트레이스의 모든 실행은 함께 보이거나 함께 숨겨집니다. 수집되기 전에 루트 실행에 메타데이터 키와 값을 설정하세요. 루트 실행 메타데이터는 수집된 뒤에는 변경할 수 없으므로, 트레이스를 정책과 일치시키기 위해 나중에 추가하거나 바꿀 수 없습니다. 메타데이터를 추가하는 방법은 [트레이스에 메타데이터와 태그 추가하기](add-metadata-tags.md)를 참고하세요.

### UI에서 루트 실행 메타데이터 정책 만들기

!!! note

    **Root-run metadata** 옵션에는 **Project** 리소스 유형과 `runs:read`, `runs:read-inputs`, `runs:read-outputs` 중 하나의 권한이 필요합니다. 조직에 루트 실행 메타데이터 조건도 활성화되어 있어야 합니다. 이 옵션은 셀프 호스팅 UI에서는 사용할 수 없습니다. 셀프 호스팅 설치에서는 대신 [API](#7-hide-traces-by-root-run-metadata)로 루트 실행 메타데이터 정책을 만드세요. 클라우드에서 해당 리소스 유형과 권한을 선택한 뒤에도 옵션이 비활성화되어 있으면 LangChain 담당자에게 문의하세요.

다음 예제는 루트 실행의 `source`가 `customer`로 설정된 트레이스를 숨기는 거부 정책을 만듭니다.

정책을 만들려면 다음과 같이 하세요.

1. [UI에서 접근 정책 만들기](#create-an-access-policy-in-the-ui)의 1단계와 2단계처럼 정책 편집기를 엽니다. **Name**에 `Hide Customer Traces`를 입력하고 **Effect**를 **Deny**로 설정합니다.
2. **Add rule**을 클릭합니다. **Resource Type**으로 **Project**를, **Permission**으로 `runs:read`를 선택합니다.
3. **Add condition**을 클릭하고 소스를 **Resource tag**에서 **Root-run metadata**로 바꿉니다.
4. **Metadata Key**에 `source`를 입력합니다. 연산자는 `equals`로 고정되어 있습니다. **Metadata Value**에 미리 채워진 `${user.ls_user_id}`를 `customer`로 바꿉니다.
5. **Save condition**을 클릭한 다음 **Add rule**을 클릭합니다.
6. **Roles**에서 이 트레이스를 보면 안 되는 워크스페이스 역할을 추가합니다. **Create policy**를 클릭합니다.

이렇게 하면 [루트 실행 메타데이터로 트레이스 숨기기](#7-hide-traces-by-root-run-metadata) 예제 정책이 만들어집니다. 특정 프로젝트로 제한하려면 같은 규칙에 리소스 태그 조건을 추가하세요.

[사용자에게 자신을 대상으로 레이블이 지정된 트레이스만 보여 주려면](#8-show-users-only-the-traces-labeled-for-them) 대신 **Allow**를 사용하세요. **Metadata Key**를 `allowed_ls_user_id`로 설정하고 **Metadata Value**에는 미리 채워진 `${user.ls_user_id}`를 그대로 두세요. 정책은 `runs:read`가 없는 역할에 연결하세요. 역할에 `runs:read`가 있으면 RBAC 권한이 여전히 다른 트레이스에 대한 접근을 부여합니다.

### 메타데이터 조건이 RBAC와 결합되는 방식

메타데이터 조건은 다른 정책과 같은 우선순위를 따릅니다. 거부 정책이 먼저 적용되고, 그다음 RBAC, 그다음 허용 정책이 적용됩니다.

- **거부 정책**: 메타데이터 조건이 있는 거부 정책은 프로젝트 전체를 차단하는 대신 일치하는 트레이스를 숨깁니다. 사용자는 프로젝트의 다른 트레이스에 계속 접근할 수 있습니다. 여러 거부 정책이 적용되면 그중 하나라도 일치하는 트레이스는 숨겨집니다.
- **허용 정책**: 메타데이터 조건이 있는 허용 정책은 일치하는 트레이스에만 `runs:read`를 부여합니다. 여러 허용 정책이 적용되면 사용자는 그중 하나라도 일치하는 트레이스를 읽을 수 있습니다.
- **RBAC**: 사용자의 역할이 `runs:read`를 부여하면 사용자는 거부 정책이 숨기지 않은 모든 트레이스를 읽을 수 있으며, 허용 정책은 효과가 없습니다. 역할을 허용 정책과 일치하는 트레이스로 제한하려면 역할에서 `runs:read`를 제거하세요.

서비스 키로 인증된 요청에는 연결된 `ls_user_id`가 없으므로 `${user.ls_user_id}`를 사용하는 조건이 일치하지 않습니다. 개인 액세스 토큰(PAT)이나 로그인된 브라우저 세션으로 인증된 요청에는 사용자의 `ls_user_id`가 있습니다. PAT와 서비스 키에 대한 자세한 내용은 [API 키](create-account-api-key.md#api-keys)를 참고하세요.

### 메타데이터 조건이 적용될 때의 응답

루트 실행 메타데이터 조건이나 소유자 조건이 프로젝트의 `runs:read`를 제한하면 LangSmith는 사용자가 볼 수 있는 트레이스만 남도록 읽기 결과를 필터링합니다.

- 실행 목록, 트레이스 목록, 실행 분석에서 숨겨진 트레이스가 제외됩니다.
- 숨겨진 트레이스나 그 실행 중 하나를 ID로 요청하면 `404 Not Found`가 반환됩니다. 트레이스를 다운로드하거나 메시지나 궤적을 여는 경우도 포함됩니다.
- 프로젝트 목록에서 그 프로젝트의 실행 및 피드백 통계가 제외됩니다.
- 트레이스나 스레드의 공개 링크를 만들거나 실험을 비교하면 `403 Forbidden`이 반환됩니다.

#### 트레이스 조건이 적용될 때의 스레드

SmithDB를 사용하는 LangSmith Cloud에서 **Threads** 탭은 읽을 수 있는 트레이스가 하나 이상 있는 스레드를 나열합니다. 이 목록은 미리 보기, 트레이스 ID, 타임스탬프, 집계 지표 없이 스레드 ID만 반환합니다. 스레드를 열면 읽을 수 있는 트레이스만 원래의 턴 번호 없이 표시됩니다.

API로 스레드를 나열할 때는 원하면 `trace_filter`로 결과를 좁힐 수 있습니다. 조건이 적용된 스레드 목록에는 `filter`, `tree_filter`, `thread_filter`, `sem_filter` 매개변수가 지원되지 않습니다.

스레드 통계와 스레드 전체의 메시지 보기 및 궤적 보기는 여전히 사용할 수 없습니다. 볼 수 있는 개별 트레이스의 메시지와 궤적은 여전히 [입력 및 출력 권한](#control-access-to-run-inputs-and-outputs)에 따라 달라집니다.

레거시 쿼리 백엔드는 필터링된 스레드 목록이나 세부 정보를 지원하지 않습니다. 셀프 호스팅 LangSmith에서 차트 0.18.36은 SmithDB를 사용하더라도 이를 지원하지 않습니다. [Helm 차트 버전 0.19.0-rc.39](https://github.com/langchain-ai/helm/releases/tag/langsmith-0.19.0-rc.39) 이상은 SmithDB와 함께 사용할 때 이를 지원합니다.

## 루트 실행 소유자로 트레이스 접근 제어하기

`root_run_ls_user_id` 조건은 각 트레이스의 루트 실행을 보낸 LangSmith 사용자와 일치합니다. 트레이스에 메타데이터로 레이블을 지정하거나 트레이스를 별도의 프로젝트로 옮기지 않고, 공유 프로젝트에서 사용자가 자신이 보낸 트레이스를 읽을 수 있게 할 때 사용하세요.

!!! note

    루트 실행 소유자 조건은 LangSmith Cloud에서 사용할 수 있습니다. 아직 이를 지원하는 [셀프 호스팅](self-hosted.md) Helm 차트 릴리스는 없으며, 셀프 호스팅 설치는 이 조건이 포함된 정책을 거부합니다.

LangSmith는 루트 실행을 수집할 때 이를 보낸 자격 증명을 기준으로 소유자를 기록합니다.

- **개인 액세스 토큰(PAT)**: 소유자는 토큰을 만든 사용자입니다.
- **OAuth 로그인**: 소유자는 로그인한 사용자입니다. [Claude Code](trace-claude-code.md#sign-in)처럼 [`langsmith auth login`](langsmith-cli.md#authenticate)을 통해 추적하는 코딩 에이전트가 이 로그인을 사용합니다.
- **서비스 키**: 트레이스에 소유자가 없으며, 어떤 `root_run_ls_user_id` 조건도 이 트레이스와 일치하지 않습니다.

로그인된 브라우저 세션에서 보낸 트레이스도 로그인한 사용자의 소유입니다.

소유자는 트레이스의 메타데이터가 아니라 자격 증명에서 나오므로, 클라이언트는 트레이스에 아무것도 추가할 필요가 없습니다. PAT와 서비스 키에 대한 자세한 내용은 [API 키](create-account-api-key.md#api-keys)를 참고하세요.

`root_run_ls_user_id` 조건은 다음 필드를 받습니다.

- **`attribute_key`**: 빈 문자열입니다.
- **`operator`**: `equals`만 가능합니다.
- **`attribute_value`**: 자리 표시자 `${user.ls_user_id}` 또는 특정 LangSmith 사용자 ID입니다. 자리 표시자는 요청을 보내는 사용자의 `ls_user_id`와 일치합니다. 사용자의 ID는 [`GET /auth/public`](https://docs.langchain.com/langsmith/smith-api/auth/get-public-auth-info) 응답의 `ls_user_id` 필드에서 가져옵니다.

`root_run_ls_user_id` 조건에는 다음 요구 사항이 있습니다.

- **허용 정책만 가능**: LangSmith는 `root_run_ls_user_id` 조건이 포함된 거부 정책을 거부합니다.
- **범위**: 이 조건은 `resource_type: "project"`이고 `permission`이 `runs:read`, `runs:read-inputs`, `runs:read-outputs` 중 하나인 조건 그룹에서만 유효합니다.
- **조건 결합**: 조건 그룹에서 `root_run_ls_user_id` 조건을 `resource_tag_key` 및 `root_run_metadata` 조건과 결합할 수 있습니다. 그룹의 모든 조건이 일치해야 합니다.

소유자 조건은 [메타데이터 조건이 RBAC와 결합되는 방식](#how-metadata-conditions-combine-with-rbac)에서 설명한 대로, 메타데이터 조건이 있는 허용 정책과 같은 방식으로 RBAC와 결합됩니다. 읽기 결과는 [메타데이터 조건이 적용될 때의 응답](#responses-under-metadata-conditions)에서 설명한 대로 필터링됩니다.

### 사용자에게 자신의 트레이스만 보여 주기

다음 예제는 워크스페이스 구성원 그룹에 자신이 보낸 트레이스에 대한 접근만 부여합니다. `runs:read`를 부여하지 않는 사용자 지정 워크스페이스 역할과, 각 사용자가 소유한 트레이스에 `runs:read`, `runs:read-inputs`, `runs:read-outputs`를 부여하는 허용 정책을 결합합니다.

역할과 정책을 만들려면 `organization:access-control:manage`가 필요하며, [Organization Admin](rbac.md#organization-admin)과 [Organization Operator](rbac.md#organization-operator)가 이 권한을 가지고 있습니다.

자신의 트레이스에 대한 접근을 설정하려면 다음과 같이 하세요.

1. **Workspace** 범위로 [사용자 지정 역할을 만듭니다](rbac.md#create-a-custom-role). `workspaces:read`와 `projects:read`를 포함하세요. 사용자가 트레이스를 보낼 수 있게 하려면 `runs:create`도 포함하고, 트레이스가 새 프로젝트를 만들 수 있다면 `projects:create`도 포함하세요. `runs:read`는 포함하지 마세요. 역할이 `runs:read`를 부여하면 그 사용자는 모든 트레이스를 읽을 수 있고 허용 정책은 효과가 없습니다.
2. [UI에서 접근 정책 만들기](#create-an-access-policy-in-the-ui)의 1단계와 2단계처럼 정책 편집기를 엽니다. **Name**에 `Own Traces Only`를 입력하고 **Effect**를 **Allow**로 설정합니다.
3. **Add rule**을 클릭합니다. **Resource Type**으로 **Project**를, **Permission**으로 `runs:read`를 선택합니다.
4. **Add condition**을 클릭하고 소스를 **Resource tag**에서 **Root-run owner**로 바꿉니다. **LangSmith user ID**에는 미리 채워진 `${user.ls_user_id}`를 그대로 둡니다.
5. **Save condition**을 클릭한 다음 **Add rule**을 클릭합니다.
6. 정책에 같은 조건을 가진 규칙 세 개가 있도록 `runs:read-inputs`와 `runs:read-outputs`에 대해 각각 3~5단계를 반복합니다. 이 규칙들이 없으면 사용자에게 입력과 출력이 빠진 채로 자신의 실행이 표시됩니다.
7. **Roles**에서 1단계의 역할을 추가합니다. **Create policy**를 클릭합니다. 대신 [사용자 그룹](user-groups.md#access-policies)에 정책을 연결하려면 [사용자 그룹에 정책 연결하기](#attach-policies-to-user-groups)를 참고하세요.
8. 워크스페이스의 사용자에게 [역할을 할당합니다](user-management.md#assign-a-role-to-a-user).
9. 각 사용자가 자신의 [개인 액세스 토큰](create-account-api-key.md#create-a-pat-or-service-key)으로 트레이스를 보내거나 [`langsmith auth login`](langsmith-cli.md#authenticate)으로 로그인하게 합니다.

이제 각 사용자는 워크스페이스의 모든 프로젝트에서 자신이 보낸 트레이스만 읽을 수 있습니다. Workspace Admin처럼 역할이 `runs:read`를 부여하는 사용자는 여전히 모든 트레이스를 읽습니다. 이 설정으로 [사용자에게 자신의 트레이스만 보여 주기](#10-show-users-only-their-own-traces) 예제 정책이 만들어집니다.

정책을 특정 프로젝트로 제한하려면 [프로덕션 프로젝트의 팀 트레이스](#9-team-traces-in-production-projects)에서처럼 세 규칙 모두에 같은 리소스 태그 조건을 추가하세요. 그러면 이 역할을 가진 사용자에게는 다른 프로젝트의 트레이스가 보이지 않습니다.

## 예제 시나리오

### 1. 주석 작성자를 해당 데이터셋으로 제한하기

주석 작성자가 자신의 주석 그룹으로 태그가 지정된 데이터셋에만 접근할 수 있게 합니다.

```json
{
  "name": "Annotator Group A Access",
  "effect": "allow",
  "condition_groups": [{
    "permission": "datasets:read",
    "resource_type": "dataset",
    "conditions": [{
      "attribute_name": "resource_tag_key",
      "attribute_key": "Annotation-Group",
      "operator": "equals",
      "attribute_value": "Group-A"
    }]
  }]
}
```

### 2. 민감한 데이터 차단하기

PII가 포함된 데이터셋에 대한 접근을 거부합니다. 거부 정책은 허용 정책보다 우선하므로 RBAC 권한이 있는 사용자의 접근도 차단합니다.

```json
{
  "name": "Block PII Datasets",
  "effect": "deny",
  "condition_groups": [{
    "permission": "datasets:read",
    "resource_type": "dataset",
    "conditions": [{
      "attribute_name": "resource_tag_key",
      "attribute_key": "Contains-PII",
      "operator": "equals",
      "attribute_value": "true"
    }]
  }]
}
```

### 3. 와일드카드를 사용한 애플리케이션 기반 접근

glob 패턴을 사용해 엔지니어가 "chatbot" 계열의 모든 애플리케이션 프로젝트에 접근할 수 있게 합니다.

```json
{
  "name": "Chatbot Apps Access",
  "effect": "allow",
  "condition_groups": [{
    "permission": "projects:read",
    "resource_type": "project",
    "conditions": [{
      "attribute_name": "resource_tag_key",
      "attribute_key": "Application",
      "operator": "matches",
      "attribute_value": "chatbot-*"
    }]
  }]
}
```

### 4. 고객 및 용도별 격리(AND 논리)

데이터셋이 학습용이고, 동시에 특정 고객에 속한다는 두 조건이 모두 충족될 때만 접근을 부여합니다.

```json
{
  "name": "Client Training Data Access",
  "effect": "allow",
  "condition_groups": [{
    "permission": "datasets:read",
    "resource_type": "dataset",
    "conditions": [
      {
        "attribute_name": "resource_tag_key",
        "attribute_key": "Purpose",
        "operator": "equals",
        "attribute_value": "Training"
      },
      {
        "attribute_name": "resource_tag_key",
        "attribute_key": "Client",
        "operator": "equals",
        "attribute_value": "Acme-Corp"
      }
    ]
  }]
}
```

### 5. `_if_exists`를 사용한 고객 데이터와 `Client` 태그가 없는 리소스

컨설턴트에게는 RBAC `datasets:read` 권한이 없지만, 이 정책은 `Client=Acme-Corp` 태그가 지정된 데이터셋과 `Client` 태그가 아예 없는 데이터셋에 대한 접근을 부여합니다. 다른 고객으로 태그가 지정된 데이터셋(예: `Client=Other-Corp`)은 계속 차단됩니다.

```json
{
  "name": "Acme Consultant Access",
  "effect": "allow",
  "condition_groups": [{
    "permission": "datasets:read",
    "resource_type": "dataset",
    "conditions": [{
      "attribute_name": "resource_tag_key",
      "attribute_key": "Client",
      "operator": "equals_if_exists",
      "attribute_value": "Acme-Corp"
    }]
  }]
}
```

### 6. 민감한 프로젝트에서 실행 입력과 출력 숨기기

사용자가 PII가 포함된 프로젝트에서 실행을 계속 둘러볼 수 있게 하되, 실행의 입력과 출력은 숨깁니다. 권한마다 자체 조건 그룹이 있으며, 그룹은 OR 논리로 평가됩니다. 실행을 보려면 사용자에게 여전히 `runs:read`가 필요합니다.

```json
{
  "name": "Hide PII Run Payloads",
  "effect": "deny",
  "condition_groups": [
    {
      "permission": "runs:read-inputs",
      "resource_type": "project",
      "conditions": [{
        "attribute_name": "resource_tag_key",
        "attribute_key": "Contains-PII",
        "operator": "equals",
        "attribute_value": "true"
      }]
    },
    {
      "permission": "runs:read-outputs",
      "resource_type": "project",
      "conditions": [{
        "attribute_name": "resource_tag_key",
        "attribute_key": "Contains-PII",
        "operator": "equals",
        "attribute_value": "true"
      }]
    }
  ]
}
```

### 7. 루트 실행 메타데이터로 트레이스 숨기기

모든 프로젝트에서 루트 실행의 `source`가 `customer`로 설정된 트레이스를 숨깁니다. 역할이 `runs:read`를 부여하는 사용자는 다른 모든 트레이스를 계속 볼 수 있습니다.

```json
{
  "name": "Hide Customer Traces",
  "effect": "deny",
  "condition_groups": [{
    "permission": "runs:read",
    "resource_type": "project",
    "conditions": [{
      "attribute_name": "root_run_metadata",
      "attribute_key": "source",
      "operator": "equals",
      "attribute_value": "customer"
    }]
  }]
}
```

### 8. 사용자에게 자신을 대상으로 레이블이 지정된 트레이스만 보여 주기

각 사용자에게 루트 실행의 `allowed_ls_user_id`가 그 사용자의 LangSmith 사용자 ID로 설정된 트레이스만 보여 줍니다. RBAC 권한이 허용 정책보다 우선하므로, 이 정책은 `runs:read`를 부여하지 않는 역할에 연결하세요.

```json
{
  "name": "Traces Labeled for the Caller",
  "effect": "allow",
  "condition_groups": [{
    "permission": "runs:read",
    "resource_type": "project",
    "conditions": [{
      "attribute_name": "root_run_metadata",
      "attribute_key": "allowed_ls_user_id",
      "operator": "equals",
      "attribute_value": "${user.ls_user_id}"
    }]
  }]
}
```

### 9. 프로덕션 프로젝트의 팀 트레이스

`Environment=prod` 태그가 지정된 프로젝트에서만, 루트 실행의 `team`이 `payments`로 설정된 트레이스에 대한 접근을 부여합니다. 태그 조건은 프로젝트를 선택하고, 메타데이터 조건은 그 안의 트레이스를 선택합니다.

```json
{
  "name": "Payments Traces in Prod",
  "effect": "allow",
  "condition_groups": [{
    "permission": "runs:read",
    "resource_type": "project",
    "conditions": [
      {
        "attribute_name": "resource_tag_key",
        "attribute_key": "Environment",
        "operator": "equals",
        "attribute_value": "prod"
      },
      {
        "attribute_name": "root_run_metadata",
        "attribute_key": "team",
        "operator": "equals",
        "attribute_value": "payments"
      }
    ]
  }]
}
```

### 10. 사용자에게 자신의 트레이스만 보여 주기

각 사용자에게 자신의 개인 액세스 토큰이나 `langsmith auth login` 로그인으로 보낸 트레이스만 보여 줍니다. RBAC 권한이 허용 정책보다 우선하므로, 이 정책은 `runs:read`를 부여하지 않는 역할에 연결하세요. 입력 및 출력 그룹은 `runs:read` 그룹과 같은 조건을 사용하므로 사용자는 자신의 트레이스에 대한 전체 입력과 출력을 볼 수 있습니다. 서비스 키로 보낸 트레이스에는 소유자가 없으므로 이 정책과 일치하지 않습니다.

```json
{
  "name": "Own Traces Only",
  "effect": "allow",
  "condition_groups": [
    {
      "permission": "runs:read",
      "resource_type": "project",
      "conditions": [{
        "attribute_name": "root_run_ls_user_id",
        "attribute_key": "",
        "operator": "equals",
        "attribute_value": "${user.ls_user_id}"
      }]
    },
    {
      "permission": "runs:read-inputs",
      "resource_type": "project",
      "conditions": [{
        "attribute_name": "root_run_ls_user_id",
        "attribute_key": "",
        "operator": "equals",
        "attribute_value": "${user.ls_user_id}"
      }]
    },
    {
      "permission": "runs:read-outputs",
      "resource_type": "project",
      "conditions": [{
        "attribute_name": "root_run_ls_user_id",
        "attribute_key": "",
        "operator": "equals",
        "attribute_value": "${user.ls_user_id}"
      }]
    }
  ]
}
```

## 생성 시점에 리소스에 태그 지정하기

ABAC 정책이 활성화되어 있으면 리소스의 접근은 태그에 따라 제어됩니다. 리소스가 생성되는 즉시 보호되도록 하려면 `tag_value_ids` 매개변수를 사용해 생성 요청에 직접 태그를 제공할 수 있습니다.

이 기능은 프로젝트, 데이터셋, 프롬프트 생성 엔드포인트(포크와 복제 작업 포함)에서 지원됩니다. 태그는 리소스 생성과 같은 데이터베이스 트랜잭션에서 원자적으로 적용됩니다.

전체 세부 정보와 예제는 리소스 태그 가이드의 [생성 시점에 리소스에 태그 지정하기](set-up-resource-tags.md#tag-a-resource-at-creation-time)를 참고하세요.

!!! note

    트레이스를 수집하는 동안 LangSmith SDK가 추적 프로젝트를 자동으로 만들게 하는 경우, 이 자동 생성 경로에서는 `tag_value_ids` 매개변수를 사용할 수 없습니다. ABAC 정책이 처음부터 적용되게 하려면 트레이스 세션을 시작하기 전에 원하는 `tag_value_ids`와 함께 `POST /api/v1/sessions`로 프로젝트를 미리 만드세요.

## 문제 해결

### 접근이 예기치 않게 거부됨

- 일치하는 거부 정책이 있는지 확인하세요(거부가 항상 우선합니다)
- 사용자에게 RBAC 권한이나 일치하는 허용 정책이 있는지 확인하세요
- 리소스에 예상한 태그와 값이 있는지 확인하세요
- `_if_exists` 연산자를 사용하는 거부 정책은 해당 태그 키가 없는 리소스를 차단합니다
- 대소문자를 구분하는 연산자(`equals`, `not_equals`)는 대소문자가 다른 곳이 없는지 확인하세요
- 그룹에 조건이 여러 개 있으면 모두 일치해야 합니다(AND 논리)

### 접근이 예기치 않게 부여됨

- RBAC 권한을 검토하세요(사용자가 역할을 통해 접근할 수 있습니다)
- 허용 정책이 너무 넓은지 확인하세요(예: 와일드카드 사용)
- `_if_exists` 연산자는 해당 태그 키가 없는 리소스와 일치합니다

### 실행 입력이나 출력이 누락됨

- 사용자의 역할이 `runs:read-inputs`와 `runs:read-outputs`를 부여하는지, 또는 허용 정책이 해당 실행의 프로젝트에 이를 부여하는지 확인하세요
- `runs:read-inputs`나 `runs:read-outputs`에 대한 거부 정책 중 프로젝트의 태그와 일치하는 것이 있는지 확인하세요
- 허용 정책이 `root_run_metadata`나 `root_run_ls_user_id` 조건으로 이를 부여한다면, 그 조건이 정책의 `runs:read` 규칙에 있는 조건과 일치하는지 확인하세요
- 메시지 보기와 궤적 보기는 두 권한이 모두 부여되지 않으면 `403 Forbidden`을 반환합니다

### 트레이스가 누락되거나 `404 Not Found`를 반환함

- `root_run_metadata` 조건이 있는 거부 정책 중 트레이스의 루트 실행 메타데이터와 일치하는 것이 있는지 확인하세요
- 사용자의 접근이 `root_run_metadata` 조건이 있는 허용 정책에서 온다면, 루트 실행에 메타데이터 키와 대소문자까지 정확한 값이 있는지 확인하세요
- 조건은 하위 실행의 메타데이터가 아니라 루트 실행의 최상위 키와만 일치합니다
- `root_run_ls_user_id` 조건을 통한 접근이라면, 사용자가 자신의 PAT나 `langsmith auth login` 로그인으로 트레이스를 보냈는지 확인하세요
- 서비스 키로 보낸 트레이스에는 소유자가 없으므로 `root_run_ls_user_id` 조건과 절대 일치하지 않습니다

### 스레드나 스레드 세부 정보가 누락됨

루트 실행 조건이 `runs:read`를 제한하면 **Threads** 탭은 읽을 수 있는 트레이스가 포함된 스레드만 나열하고, 스레드를 열면 그 트레이스만 표시됩니다. 지원되는 배포, 필터, 보기는 [트레이스 조건이 적용될 때의 스레드](#threads-under-trace-conditions)를 참고하세요.

### 공개 공유나 실험 비교가 `403 Forbidden`을 반환함

루트 실행 조건이 `runs:read`를 제한하는 프로젝트에서는 트레이스나 스레드의 공개 링크를 만들거나 실험을 비교할 수 없습니다. [메타데이터 조건이 적용될 때의 응답](#responses-under-metadata-conditions)을 참고하세요.

### 정책이 적용되지 않음

- 정책이 올바른 역할에 연결되어 있는지 확인하세요
- 사용자가 워크스페이스에서 그 역할을 가지고 있는지 확인하세요
- `resource_type`과 `permission`이 접근하려는 리소스와 일치하는지 확인하세요
