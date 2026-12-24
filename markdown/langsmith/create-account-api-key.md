<!-- 원문: https://docs.langchain.com/langsmith/create-account-api-key | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 계정과 API 키 만들기

LangSmith를 시작하려면 계정을 만들어야 합니다. [LangSmith UI](https://smith.langchain.com)에서 무료 계정에 가입할 수 있습니다. LangSmith는 Google, GitHub, 이메일 로그인을 지원합니다.

## API 키

LangSmith는 권한과 수명 주기가 서로 다른 세 가지 유형의 API 키를 지원합니다.

- [**개인 액세스 토큰(PAT)**](administration-overview.md#personal-access-tokens-pats)은 만든 사용자의 권한을 상속합니다. 개인 스크립트나 도구에 PAT를 사용하세요.
- [**서비스 키**](administration-overview.md#service-keys)는 특정 [워크스페이스](administration-overview.md#workspaces)나 전체 [조직](administration-overview.md#organizations)으로 범위가 지정됩니다. 에이전트와 프로덕션 서비스에 서비스 키를 사용하세요.
- [**추적 키**](#tracing-keys)는 선택한 워크스페이스에 [트레이스](observability-concepts.md#traces)를 제출하기만 합니다. 트레이스를 보내지만 읽을 필요는 없는 에이전트에 추적 키를 사용하세요.

## PAT 또는 서비스 키 만들기

UI에서 PAT나 서비스 키를 만들려면 다음과 같이 합니다.

1. **API Keys 설정 열기**

    [**Settings** 페이지](https://smith.langchain.com/settings)로 이동해 **API Keys** 구역을 선택합니다.

2. **키 유형 설정하기**

    PAT의 경우 요청에 `X-Tenant-Id` 헤더가 없을 때 LangSmith가 사용할 **Default Workspace**를 선택할 수 있습니다. [PAT를 차단하는](administration-overview.md#control-pat-access-by-workspace) 워크스페이스는 선택할 수 없습니다. 비워 두면 LangSmith가 PAT를 허용하는, 사용자가 속한 워크스페이스를 선택합니다. PAT를 허용하는 워크스페이스가 없으면 그 조직에서 PAT를 만들 수 없습니다.

    서비스 키의 경우 **Full Organization** 또는 **Specific Workspaces**를 선택합니다. **Specific Workspaces**에서는 워크스페이스를 선택하고 조직 역할을 **Organization Viewer**(기본값) 또는 **Organization Restricted** 중에서 고릅니다. **Full Organization** 키는 [역할 배정 제한](rbac.md#restrict-roles)에 따라 내장 조직 역할을 사용할 수 있으며, Enterprise 플랜에서는 사용자 지정 조직 역할도 사용할 수 있습니다. 사용자 지정 조직 역할 자체는 워크스페이스 리소스에 대한 접근 권한을 부여하지 않습니다.

    [Enterprise](https://docs.langchain.com/langsmith/pricing-plans) 사용자는 서비스 키에 [특정 워크스페이스 역할을 배정](administration-overview.md#workspace-roles)할 수도 있으며, 이는 어떤 사용자와도 독립적으로 키의 권한을 조정합니다.

3. **만료 설정하기**

    적용되는 [만료 한도](#set-organization-wide-key-expiry-limits) 안에서 키의 만료를 설정합니다. 이 키에만 적용할 만료를 설정하려면 **Custom**을 선택합니다.

4. **키 만들기**

    **Create API Key.**를 클릭합니다. LangSmith는 API 키를 한 번만 표시하므로 복사해 안전한 곳에 보관하세요.

!!! tip

    [Enterprise](https://docs.langchain.com/langsmith/pricing-plans) 조직 관리자는 키를 교체하지 않고 기존 서비스 키의 [역할](administration-overview.md#workspace-roles)을 편집할 수 있습니다. [**Settings** 페이지](https://smith.langchain.com/settings)의 **API Keys** 구역에서 **Service** 탭으로 전환하고 서비스 키 행을 클릭해 편집 대화 상자를 엽니다. 워크스페이스 역할이나 조직 역할을 업데이트하고 **Save**를 클릭합니다. 워크스페이스 범위 키는 **Organization Viewer** 또는 **Organization Restricted**를 지원합니다. 기존 워크스페이스 범위 키는 바꿀 때까지 현재 조직 역할을 유지합니다. 키 문자열 자체는 바뀌지 않습니다.

## 조직 전체 키 만료 한도 설정하기

LangSmith Cloud에서 조직 전체 만료 한도는 새 키의 수명에 상한을 둡니다. 한도를 바꾸려면 Enterprise 조직에 키 만료 편집이 활성화되어 있어야 하며 `organization:security-policy:manage` 권한이 필요합니다.

**Settings** > **Organization** > **Security Policies** > **API Key Expiry**로 이동합니다. 개인 액세스 토큰, 서비스 키, 추적 키의 최대 일수를 입력하고 변경을 저장합니다. 추적 키 설정은 지원되는 배포에만 나타납니다. 조직 한도와 배포 한도가 모두 적용되면 더 낮은 한도가 우선합니다. 조직 한도를 제거해도 배포 한도는 그대로 적용됩니다.

## PAT와 서비스 키 관리하기

PAT는 비활성화하거나 삭제할 수 있지만 서비스 키는 삭제만 할 수 있습니다.

### 개인 액세스 토큰 비활성화 또는 삭제하기

비활성화는 PAT의 인증을 일시적으로 중지하고, 삭제는 영구적으로 제거합니다. 기록을 유지하고 나중에 다시 활성화해야 한다면 토큰을 비활성화하세요.

구성원은 자신의 PAT를 비활성화하고, 다시 활성화하고, 삭제할 수 있습니다. [조직 관리자](rbac.md#organization-admin)와 [조직 운영자](rbac.md#organization-operator)는 모든 구성원의 PAT도 관리할 수 있습니다.

| 작업 | 효과 | 되돌릴 수 있는지 여부 |
|--------|--------|------------|
| **Deactivate** | 인증을 중지하고 기록, 소유자, 마지막 사용 시각을 **Deactivated** 배지와 함께 계속 표시합니다. | 예. 같은 토큰을 다시 사용하려면 **Reactivate key**를 선택합니다. |
| **Reactivate** | 같은 토큰과 원래 만료일로 다시 인증할 수 있게 합니다. | 예. 언제든지 토큰을 다시 비활성화할 수 있습니다. |
| **Delete** | 토큰과 그 기록을 영구적으로 제거합니다. | 아니요. 다시 접근해야 하면 새 토큰을 만드세요. |

비활성화해도 토큰의 만료일은 바뀌지 않으며, 그 날짜가 지나면 **Reactivate key**를 사용할 수 없습니다. 대신 새 토큰을 만드세요.

PAT를 비활성화하거나 삭제하려면 다음과 같이 합니다.

1. [**Settings**](https://smith.langchain.com/settings) > **API Keys**로 이동해 **Personal** 탭을 엽니다.
2. **My keys**에서 토큰을 찾습니다. 다른 구성원의 토큰을 관리하려면 **All members**로 전환합니다.
3. **Actions** 열에서 **Deactivate key** 또는 **Delete key**를 선택합니다. 각 작업은 자체 확인 대화 상자를 엽니다.
4. 대화 상자에 표시된 토큰의 설명을 입력합니다. 설명이 없는 토큰은 대신 **Key** 열의 짧은 키를 입력합니다.
5. **Deactivate** 또는 **Delete**를 선택해 확인합니다. 성공 알림이 작업을 확인해 줍니다.

비활성화된 PAT를 다시 활성화하려면 **Actions** 열에서 **Reactivate key**를 선택합니다. 다시 활성화는 확인 대화 상자 없이 한 번의 클릭으로 이루어지며 성공 알림이 표시됩니다.

인증 결과는 캐시되므로 비활성화되거나 삭제된 토큰은 즉시가 아니라 1분 이내에 동작을 멈춥니다. 다시 활성화된 토큰은 캐시된 거부가 만료될 때까지 사용할 수 없을 수 있습니다.

[감사 로그](https://docs.langchain.com/langsmith/audit-logs)는 비활성화를 `revoke_personal_access_token`으로, 다시 활성화를 `reinstate_personal_access_token`으로 기록합니다.

### 서비스 키 삭제하기

서비스 키는 삭제만 할 수 있고 비활성화할 수 없습니다. 삭제하려면 [**Settings**](https://smith.langchain.com/settings) > **API Keys**로 이동해 **Service** 탭을 열고 **Actions** 열에서 **Delete key**를 선택합니다. PAT와 마찬가지로 키의 설명을 입력해 확인합니다.

## 추적 키

추적 키는 선택한 워크스페이스에 트레이스를 제출하기 위한 조직 소유의 자격 증명입니다. 에이전트의 접근을 `runs:create`와 `projects:create`로 제한합니다.

추적 키는 추적 수집 API를 통해 실행 업데이트를 제출합니다. 추적하기 전에 UI에서 또는 `projects:create`가 있는 PAT나 서비스 키로 [에이전트를 등록](create-an-agent.md)하세요. 추적 키는 에이전트 생성 API를 호출할 수 없습니다.

추적 키는 저장된 트레이스를 읽거나, 에이전트 환경 설정을 업데이트하거나, 저장된 보기를 만들거나, 실험을 실행하거나, 키를 관리할 수 없습니다. 이러한 권한이 필요한 작업에는 별도의 자격 증명을 사용하세요.

### 추적 키 만들기

추적 키를 만들려면 활성 조직 구성원이면서 선택한 모든 워크스페이스의 활성 구성원이어야 합니다. 각 워크스페이스에서 `workspaces:tracing-keys:create`가 필요하며, 사용자 그룹을 통해 부여된 권한도 포함됩니다. 내장된 워크스페이스 관리자와 워크스페이스 편집자 역할은 이 권한을 받지만 워크스페이스 뷰어는 받지 않습니다. 사용자 지정 역할에는 관리자가 명시적으로 부여해야 합니다. 자신에게 `runs:create`가 있을 필요는 없습니다.

LangSmith에서 키를 만들려면 다음과 같이 합니다.

1. **Settings** > **API Keys**로 이동해 **API Key**를 선택합니다.
2. **Tracing Only**를 선택하고 설명을 입력합니다.
3. 워크스페이스와 만료일을 선택한 다음 **Create API Key**를 선택합니다.
4. 대화 상자를 닫기 전에 키를 복사합니다.

추적 옵션을 사용하려면 지원되는 배포가 필요합니다. BYOC 워크스페이스의 경우 데이터 플레인도 추적 키를 지원해야 합니다. 만들기 권한이 있고 배포가 추적 키를 지원하는 워크스페이스만 선택할 수 있습니다.

`POST /api/v1/orgs/current/tracing-keys`로 키를 만들 수도 있습니다. 사용자로 인증하세요. 조직 정책이 API 키로 키를 만드는 것을 허용한다면 PAT를 통해서도 가능합니다. 서비스 계정 키로는 추적 키를 만들 수 없습니다.

요청은 다음을 받습니다.

- **`workspaces`**: 하나 이상의 워크스페이스 ID로 구성된 필수 리스트. 키에는 조직 전체 범위가 없습니다.
- **`description`**: 키의 선택적 레이블.
- **`expires_at`**: 만료 타임스탬프. 조직이나 배포의 만료 한도가 적용되면 필수입니다. 한도가 적용되는데 생략하면 LangSmith가 `400 Bad Request`를 반환합니다.

응답은 `201 Created`, `Location` 헤더, `key`에 담긴 비밀을 반환합니다. 목록 응답은 비밀을 반환하지 않으므로 만들 때 복사하세요. 추적 키의 접두사는 `lsv2_tr_`입니다.

아래의 [SDK 설정](#configure-the-sdk)에서 키를 `LANGSMITH_API_KEY`로 사용합니다. 여러 워크스페이스로 범위가 지정된 키라면 `LANGSMITH_WORKSPACE_ID`를 선택한 워크스페이스로 설정합니다. 직접 API 요청에는 `X-Tenant-Id`를 사용합니다.

### 범위와 수명 주기

추적 키는 선택한 워크스페이스 전체에서 고정된 권한을 갖습니다. 만든 사람의 역할이나 [어트리뷰트 기반 접근 제어(ABAC) 정책](https://docs.langchain.com/langsmith/abac)을 상속하지 않습니다. 워크스페이스 범위와 권한은 편집할 수 없습니다. 범위를 바꾸려면 대체 키를 만드세요.

만든 사람을 제거하거나 비활성화해도 그 키를 사용한 추적은 비활성화되지 않습니다. 선택한 워크스페이스를 삭제하면 그 워크스페이스에 대한 접근이 제거되며 다른 워크스페이스에 대한 접근이 추가되지는 않습니다. 만료와 키 삭제는 인증 캐싱의 영향을 받으며 인증을 중지합니다.

### 추적 키 나열과 삭제

**Settings** > **API Keys**에서 **Tracing**을 선택해 키를 봅니다. 키를 삭제하려면 삭제 작업을 선택하고 설명을 입력해 확인합니다. 삭제 작업은 그 키를 삭제할 권한이 있을 때만 나타납니다.

`GET /api/v1/orgs/current/tracing-keys`는 인증된 사용자에게 보이는 키를 나열합니다. `items`와 `next_cursor`를 반환합니다. `page_size`를 사용해 페이지당 키 1~100개를 요청하며 기본값은 50입니다. 다음 페이지를 요청하려면 `next_cursor`를 `cursor`로 전달합니다. 선택적 `workspace_ids` 필터는 결과를 일치하는 보이는 워크스페이스로 제한합니다.

키를 나열할 수 있다고 해서 반드시 삭제 권한이 있는 것은 아닙니다. 전체 범위에 접근할 수 없는 호출자에게는 숨겨진 워크스페이스의 ID와 이름이 생략됩니다. 삭제 권한은 `can_delete`를 확인하세요.

`DELETE /api/v1/orgs/current/tracing-keys/{api_key_id}`는 추적 키를 삭제합니다. 반복해서 삭제하면 `204 No Content`를 반환합니다. 다음의 경우 삭제가 허용됩니다.

- **만든 사람**: 만든 사람이 활성 조직 구성원으로 남아 있어야 합니다.
- **조직 키 관리자**: 서비스 계정 자동화를 포함해 `organization:service-key:manage`가 있는 호출자.
- **워크스페이스 키 관리자**: 남아 있는 모든 선택된 워크스페이스에서 `workspaces:manage-keys`가 있는 활성 구성원.

만들기, 나열, 삭제 엔드포인트는 HTTP로 사용할 수 있습니다. 생성된 SDK 키 관리 메서드는 이를 노출하지 않습니다. 발급된 추적 키는 SDK의 추적 API와 함께 동작합니다.

## SDK 설정하기

사용하는 언어의 SDK를 설치합니다.

=== "Python"

    === "pip"

        ```bash
        pip install langsmith
        ```

    === "uv"

        ```bash
        uv add langsmith
        ```

전체 세부 정보는 [Python SDK](https://docs.langchain.com/langsmith/smith-python-sdk) 또는 [JS/TS SDK](https://docs.langchain.com/langsmith/smith-js-ts-sdk) 레퍼런스를 참고하세요.

추적하기 전에 [에이전트를 등록](create-an-agent.md)합니다. 그런 다음 API 키를 설정하고, 추적을 활성화하고, 에이전트의 식별자와 환경을 선택합니다.

```bash
export LANGSMITH_API_KEY=<your-api-key>
export LANGSMITH_TRACING=true
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
```

다음 환경 변수가 추가로 필요할 수도 있습니다.

- `LANGSMITH_ENDPOINT`는 SDK가 데이터를 보낼 LangSmith 서버를 제어합니다. 기본값은 `https://api.smith.langchain.com`(GCP US)입니다. 다른 배포를 사용하는 경우에만 설정하세요. 리전별 SaaS라면 해당 리전의 API URL로 설정합니다.

    | LangSmith 리전 | URL |
    | --- | --- |
    | GCP US | `https://api.smith.langchain.com` |
    | GCP EU | `https://eu.api.smith.langchain.com` |
    | GCP APAC | `https://apac.api.smith.langchain.com` |
    | AWS US | `https://aws.api.smith.langchain.com` |
    | Azure US | `https://azure.api.smith.langchain.com` |

- `LANGSMITH_WORKSPACE_ID`는 API 키의 범위가 둘 이상의 [워크스페이스](administration-overview.md#workspaces)로 지정된 경우에만 필요합니다. 워크스페이스 ID는 [**Settings** 페이지](https://smith.langchain.com/settings)의 **General**에서 찾을 수 있습니다.

    `LANGSMITH_WORKSPACE_ID=<Workspace ID>`

로컬 셸이나 원격 런타임에서 엔드포인트, API 키, 워크스페이스 설정을 재사용하려면 [프로필 설정](profile-configuration.md)을 참고하세요.

## SDK 외부에서 API 키 사용하기

[API로 조직을 관리하는 방법](https://docs.langchain.com/langsmith/manage-organization-by-api)을 참고하세요.
