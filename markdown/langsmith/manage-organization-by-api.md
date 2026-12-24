<!-- 원문: https://docs.langchain.com/langsmith/manage-organization-by-api | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# API로 조직 관리하기

LangSmith API를 사용하면 UI에서 할 수 있는 모든 작업에 API 키로 프로그래밍 방식으로 접근할 수 있습니다. 몇 가지 예외는 [사용자 전용 엔드포인트](#user-only-endpoints)에 정리되어 있습니다.

!!! tip

    코드형 인프라(infrastructure-as-code)를 선호하나요? [LangSmith Terraform 프로바이더](manage-with-terraform.md)를 사용하면 워크스페이스, 역할, 구성원, 평가자, 알림을 선언적으로 관리할 수 있습니다.

!!! note

    이 내용을 살펴보기 전에 다음을 읽어 두면 도움이 됩니다.

    * [조직과 워크스페이스 개념 안내](administration-overview.md)
    * [조직 설정 방법 안내](set-up-hierarchy.md#set-up-an-organization)

!!! note

    곧 해소될 몇 가지 제한 사항이 있습니다.

    * LangSmith SDK는 아직 이러한 조직 관리 작업을 지원하지 않습니다.
    * Organization Admin 권한이 있는 조직 범위 [서비스 키](administration-overview.md#service-keys)를 이러한 작업에 사용할 수 있습니다.

!!! warning

    대상 워크스페이스를 지정하려면 `X-Tenant-Id` 헤더를 사용하세요. 헤더가 없으면, 키가 조직 범위가 아닌 경우 작업은 기본적으로 키가 처음 만들어진 워크스페이스에 적용됩니다.

    **조직 범위 서비스 키로 워크스페이스 범위 리소스에 접근할 때 `X-Tenant-Id`를 지정하지 않으면 요청이 `403 Forbidden`으로 실패합니다.**

자주 사용하는 엔드포인트와 사용 사례는 아래와 같습니다. 사용할 수 있는 엔드포인트의 전체 목록은 [API 문서](smith-api-ref.md)를 참고하세요. **`X-Organization-Id` 헤더는 모든 요청에 있어야 하며, `X-Tenant-Id` 헤더는 특정 워크스페이스로 범위가 한정된 요청에 있어야 합니다.**

## 워크스페이스

* [워크스페이스 목록 조회](https://docs.langchain.com/langsmith/smith-api/workspaces/list-workspaces)
* [워크스페이스 만들기](https://docs.langchain.com/langsmith/smith-api/workspaces/create-workspace)
* [워크스페이스 이름 업데이트](https://docs.langchain.com/langsmith/smith-api/workspaces/patch-workspace)

## 사용자 관리

### RBAC

* [역할 목록 조회](https://docs.langchain.com/langsmith/smith-api/orgs/list-organization-roles)
* [권한 목록 조회](https://docs.langchain.com/langsmith/smith-api/orgs/update-organization-roles)
* [역할 만들기](https://docs.langchain.com/langsmith/smith-api/orgs/create-organization-roles)
* [역할 업데이트](https://docs.langchain.com/langsmith/smith-api/orgs/update-organization-roles)

### 구성원 자격 관리

이 작업들에 쓸 역할 ID를 가져오려면 [RBAC](#rbac)의 `List roles`를 사용해야 합니다. 이 작업들의 `identity_id`에는 아래 `List [organization|workspace] members` 엔드포인트 응답의 `"id"` 값을 사용해야 합니다.

조직 수준은 다음과 같습니다.

* [활성 조직 구성원 목록 조회](https://docs.langchain.com/langsmith/smith-api/orgs/get-current-active-org-members)
* [대기 중인 조직 구성원 목록 조회](https://docs.langchain.com/langsmith/smith-api/orgs/get-current-pending-org-members)
* [조직과 하나 이상의 워크스페이스에 사용자 초대](https://docs.langchain.com/langsmith/smith-api/orgs/add-members-to-current-org-batch). 사용자가 아직 조직의 구성원이 아닐 때 사용해야 합니다.
* [사용자의 조직 역할 업데이트](https://docs.langchain.com/langsmith/smith-api/workspaces/add-member-to-current-workspace)
* [조직에서 사용자 제거](https://docs.langchain.com/langsmith/smith-api/orgs/remove-member-from-current-org)

워크스페이스 수준은 다음과 같습니다.

* [워크스페이스 구성원 목록 조회](https://docs.langchain.com/langsmith/smith-api/workspaces/get-current-workspace-members)
* [이미 조직에 속한 구성원을 워크스페이스에 추가](https://docs.langchain.com/langsmith/smith-api/workspaces/add-member-to-current-workspace)
* [사용자의 워크스페이스 역할 업데이트](https://docs.langchain.com/langsmith/smith-api/workspaces/add-member-to-current-workspace)
* [워크스페이스에서 사용자 제거](https://docs.langchain.com/langsmith/smith-api/workspaces/delete-current-workspace-member)

!!! note

    다음 매개변수는 생략해야 합니다. `read_only`(사용 중단), `password`와 `full_name`([기본 인증](authentication-methods.md) 전용)

## API 키

추적 전용 자격 증명은 [추적 키 만들기, 목록 조회, 삭제](create-account-api-key.md#tracing-keys)를 참고하세요. 만들려면 전용 워크스페이스 권한이 필요하며, 조직 키 관리자는 서비스 계정 자격 증명으로 삭제할 수 있습니다.

* [서비스 키 만들기](https://docs.langchain.com/langsmith/smith-api/api-key/generate-api-key)
* [서비스 키 역할 업데이트](https://docs.langchain.com/langsmith/smith-api/orgs/update-org-service-key)
* [서비스 키 삭제](https://docs.langchain.com/langsmith/smith-api/api-key/delete-api-key)

## 보안 설정

!!! note

    이러한 변경을 하려면 Organization Admin 권한이 필요합니다.

!!! note

    여기서 "공유 리소스"는 [공개 프롬프트](create-a-prompt.md#save-your-prompt), [공유 실행](manage-trace.md#share-a-trace), [공유 데이터셋](manage-datasets.md#share-a-dataset)을 가리킵니다.

!!! warning

    이 설정을 업데이트하면 **조직의 모든 리소스**에 영향을 줍니다.

이 설정은 워크스페이스의 **Settings > Shared** 탭이나 API로 업데이트할 수 있습니다.

* [조직 공유 설정 업데이트](https://docs.langchain.com/langsmith/smith-api/orgs/update-current-organization-info)

    * 선택한 워크스페이스의 **모든** 공유 리소스를 공유 해제하려면 `unshare_all`을 사용합니다 - 앞으로 리소스를 공유하지 못하게 하려면 `disable_public_sharing`을 사용합니다

다음 설정은 API로만 편집할 수 있습니다.

* [PAT 생성 비활성화/활성화](https://docs.langchain.com/langsmith/smith-api/orgs/update-current-organization-info)(셀프 호스팅에서는 Helm 차트 버전 0.11.25 이상에서 사용 가능)

    * 조직 전체에서 PAT 생성을 비활성화하려면 `pat_creation_disabled`를 사용합니다. 대신 기존 토큰이 인증할 수 있는 곳을 제한하려면 [워크스페이스별 PAT 접근 제어하기](administration-overview.md#control-pat-access-by-workspace)를 참고하세요.
    * PAT를 만들 수 없는 Organization Viewer 역할에 대한 정보는 [관리자 안내](administration-overview.md#organization-roles)를 참고하세요.
    * 셀프 호스팅 배포에서는 환경 변수를 사용해 모든 조직에서 [PAT 생성을 전역으로 비활성화](self-host-user-management.md#disabling-personal-access-token-creation)할 수도 있습니다.

## 사용자 전용 엔드포인트

다음 엔드포인트는 사용자 범위이며 로그인한 사용자의 JWT가 필요하므로 UI를 통해서만 실행해야 합니다.

* `/api-key/current` 엔드포인트: 사용자의 PAT와 관련된 엔드포인트입니다
* `/sso/email-verification/send`(Cloud 전용): [SAML SSO](user-management.md)와 관련된 엔드포인트입니다

## 샘플 코드

아래 샘플 코드는 조직 관리와 관련된 몇 가지 일반적인 워크플로를 살펴봅니다. 코드에서 `<replace_me>`가 있는 곳은 모두 필요한 값으로 바꾸세요.

```python
import os
import requests

def main():
    api_key = os.environ["LANGSMITH_API_KEY"]
    # LANGSMITH_ORGANIZATION_ID is not a standard environment variable in the SDK, just used for this example
    organization_id = os.environ["LANGSMITH_ORGANIZATION_ID"]
    base_url = os.environ.get("LANGSMITH_ENDPOINT")  # or "https://api.smith.langchain.com". Update appropriately for self-hosted installations or regional SaaS
    headers = {
        "Content-Type": "application/json",
        "X-API-Key": api_key,
        "X-Organization-Id": organization_id,
    }
    session = requests.Session()
    session.headers.update(headers)
    workspaces_path = f"{base_url}/api/v1/workspaces"
    orgs_path = f"{base_url}/api/v1/orgs/current"
    api_keys_path = f"{base_url}/api/v1/api-key"

    # Create a workspace
    workspace_res = session.post(workspaces_path, json={"display_name": "My Workspace"})
    workspace_res.raise_for_status()
    workspace = workspace_res.json()
    workspace_id = workspace["id"]
    new_workspace_headers = {
        "X-Tenant-Id": workspace_id,
    }

    # Grab roles - this includes both organization and workspace roles
    roles_res = session.get(f"{orgs_path}/roles")
    roles_res.raise_for_status()
    roles = roles_res.json()
    # system org roles are 'Organization Admin', 'Organization User'
    # system workspace roles are 'Admin', 'Editor', 'Viewer'
    org_roles_by_name = {role["display_name"]: role for role in roles if role["access_scope"] == "organization"}
    ws_roles_by_name = {role["display_name"]: role for role in roles if role["access_scope"] == "workspace"}

    # Invite a user to the org and the new workspace, as an Editor.
    # workspace_role_id is only allowed if RBAC is enabled (an enterprise feature).
    new_user_email = "<replace_me>"
    new_user_res = session.post(
        f"{orgs_path}/members",
        json={
            "email": new_user_email,
            "role_id": org_roles_by_name["Organization User"]["id"],
            "workspace_ids": [workspace_id],
            "workspace_role_id": ws_roles_by_name["Editor"]["id"],
        },
    )
    new_user_res.raise_for_status()

    # Add a user that already exists in the org to the new workspace, as a Viewer.
    # workspace_role_id is only allowed if RBAC is enabled (an enterprise feature).
    existing_user_email = "<replace_me>"
    org_members_res = session.get(f"{orgs_path}/members")
    org_members_res.raise_for_status()
    org_members = org_members_res.json()
    existing_org_member = next(
        (member for member in org_members["members"] if member["email"] == existing_user_email), None
    )
    existing_user_res = session.post(
        f"{workspaces_path}/current/members",
        json={
            "user_id": existing_org_member["user_id"],
            "workspace_ids": [workspace_id],
            "workspace_role_id": ws_roles_by_name["Viewer"]["id"],
        },
        headers=new_workspace_headers,
    )
    existing_user_res.raise_for_status()

    # List all members of the workspace
    members_res = session.get(f"{workspaces_path}/current/members", headers=new_workspace_headers)
    members_res.raise_for_status()
    members = members_res.json()
    workspace_member = next(
        (member for member in members["members"] if member["email"] == existing_user_email), None
    )

    # Update the user's workspace role to Admin (enterprise-only)
    existing_user_id = workspace_member["id"]
    update_res = session.patch(
        f"{workspaces_path}/current/members/{existing_user_id}",
        json={"role_id": ws_roles_by_name["Admin"]["id"]},
        headers=new_workspace_headers,
    )
    update_res.raise_for_status()

    # Update the user's organization role to Organization Admin
    update_res = session.patch(
        f"{orgs_path}/members/{existing_org_member['id']}",
        json={"role_id": org_roles_by_name["Organization Admin"]["id"]},
    )
    update_res.raise_for_status()

    # Create a new Service key
    api_key_res = session.post(
        api_keys_path,
        json={"description": "my key"},
        headers=new_workspace_headers,
    )
    api_key_res.raise_for_status()
    api_key_json = api_key_res.json()
    api_key = api_key_json["key"]

if __name__ == "__main__":
    main()
```
