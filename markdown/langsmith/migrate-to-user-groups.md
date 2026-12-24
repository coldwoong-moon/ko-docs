<!-- 원문: https://docs.langchain.com/langsmith/migrate-to-user-groups | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 그룹 이름 규칙에서 사용자 그룹으로 마이그레이션하기

이름 규칙을 따르는 SCIM 또는 SSO Groups Sync 그룹의 워크스페이스 접근 권한을 ID 제공자에서 동기화되는 사용자 그룹으로 옮깁니다.

이 안내에서는 워크스페이스 접근 권한을 IdP에서 동기화되는 [사용자 그룹](user-groups.md#sync-user-group-members-from-your-identity-provider)으로 옮깁니다. [그룹 이름 규칙](user-management.md#group-naming-convention)을 따르는 [SCIM](user-management.md#set-up-scim-for-your-organization) 및 [SSO Groups Sync](user-management.md#sso-groups-sync-alternative) 그룹에 적용됩니다.

마이그레이션 후에는 IdP 그룹에 어떤 이름이든 사용할 수 있습니다.

!!! note

    **사용자 그룹은 [조직 역할](rbac.md#organization-roles)을 설정하지 않습니다.** `LS:Organization Admins`처럼 조직 역할만 설정하는 그룹은 유지하세요.

## 마이그레이션 동작 방식

1. **스크립트가 레거시 그룹마다 사용자 그룹을 만듭니다.** 사용자 그룹은 [워크스페이스 역할](rbac.md#workspace-roles)을 가지며 이름으로 IdP 그룹을 가리킵니다.
2. **다음 [동기화](user-groups.md#sync-behavior) 때 IdP가 사용자 그룹을 채웁니다.** 전환 전까지 각 구성원은 역할을 이중으로 갖습니다. 접근 권한은 바뀌지 않습니다.
3. **IdP 그룹의 이름을 바꿉니다.** 이름 규칙은 더 이상 적용되지 않고, 사용자 그룹이 접근 권한을 유지합니다.

```mermaid
flowchart TB
  subgraph p1["Before"]
    direction LR
    a1["IdP group<br/>LS:Organization User<br/>:Prod:Editor"] -- "Editor via SCIM or SSO" --> m1["Member"]
  end
  subgraph p2["After the script runs"]
    direction LR
    a2["IdP group<br/>LS:Organization User<br/>:Prod:Editor"] -- "Editor via SCIM or SSO" --> m2["Member"]
    u2["User group<br/>LS:Organization User<br/>:Prod:Editor"] -. "no members yet" .-> m2
  end
  subgraph p3["After a sync"]
    direction LR
    a3["IdP group<br/>LS:Organization User<br/>:Prod:Editor"] -- "Editor via SCIM or SSO" --> m3["Member"]
    a3 -- "name matches" --> u3["User group"] -- "Editor via user group" --> m3
  end
  subgraph p4["After you rename the IdP group"]
    direction LR
    a4["IdP group<br/>prod-editors"] -- "name matches" --> u4["User group"] -- "Editor via user group" --> m4["Member"]
  end
  p1 -- "run migrate_to_user_groups.py" --> p2 -- "wait for a sync" --> p3 -- "rename in the IdP" --> p4
```

## 스크립트가 사용자 그룹 이름을 정하는 방식

스크립트는 레거시 그룹마다 그 그룹의 이름과 워크스페이스 역할로 사용자 그룹을 하나씩 만듭니다. 구성원이 같은 레거시 그룹들은 대신 하나의 사용자 그룹이 됩니다. 이때 이름은 그 그룹이 부여하는 `workspace:role` 쌍이며, 예를 들면 `Prod:Editor Staging:Admin`입니다. 보고서는 이러한 이름을 `idp_groups_to_create`에 나열하며, 이 그룹들은 IdP에서 직접 만듭니다. 병합을 건너뛰려면 `--one-per-group`을 전달하세요.

스크립트는 두 가지 방법으로 레거시 그룹 이름을 찾습니다.

- **SCIM**: LangSmith가 각 구성원의 IdP 그룹 이름을 저장하며, 스크립트는 이를 사용합니다.
- **SSO Groups Sync**: LangSmith가 그룹 클레임을 저장하지 않으므로, 스크립트가 조직의 [구분자](user-management.md#configure-custom-separator)를 사용해 각 이름을 `LS:<organization role>:<workspace>:<workspace role>`로 다시 구성합니다. 그룹 이름이 `LS`와 구분자로 시작하지 않으면 시작 텍스트를 `--prefix`로 전달하세요. 예를 들면 `--prefix "Groups-"`입니다.

## 사전 요구 사항

- 조직에 사용자 그룹이 활성화되어 있어야 합니다. 셀프 호스팅에서는 LangSmith 0.18 이상이 필요합니다. [사용자 그룹 활성화하기](user-groups.md#enable-user-groups-for-self-hosted-deployments)를 참고하세요.
- [Organization Admin](rbac.md#organization-admin)의 [API 키](create-account-api-key.md)
- **Settings** > **Organization**에서 확인한 조직 ID
- Python 3과 [jq](https://jqlang.org/download/). 스크립트는 추가 Python 패키지를 사용하지 않습니다.

[스크립트](#scripts)의 두 스크립트를 `migrate_to_user_groups.py`와 `verify_access.py`로 저장하세요. 그런 다음 아래 환경 변수를 설정하세요.

```bash
export LANGSMITH_ENDPOINT="https://api.smith.langchain.com"  # or your self-hosted or regional URL
export LANGSMITH_API_KEY="<api-key>"
export LANGSMITH_ORGANIZATION_ID="<organization-id>"
```

**조직 역할**: `LS:Organization User:Prod:Editor` 같은 워크스페이스 그룹은 구성원의 조직 역할도 설정합니다. 전환 후에도 그 역할을 유지하려면 전환 전에 해당 구성원을 `LS:Organization User`처럼 조직 역할만 설정하는 그룹에 넣으세요.

=== "SCIM"

    조직 역할만 설정하는 그룹이 없으면 전환 후 SCIM이 구성원을 [Organization User](rbac.md#organization-user)로 설정합니다. 2단계의 `plan.json`은 영향을 받는 역할을 `org_roles_without_own_group`에 나열합니다.

=== "SSO Groups Sync"

    조직 역할만 설정하는 그룹이 없으면 전환 후 SSO Groups Sync가 구성원을 [Organization Viewer](rbac.md#organization-viewer)로 설정합니다.

## 마이그레이션하기

1. **현재 접근 권한의 스냅샷 만들기**

    ```bash
    python3 verify_access.py > access-before.json
    ```

    스냅샷은 사용자 그룹에서 받은 역할을 포함해 각 구성원의 워크스페이스 역할을 기록합니다.

2. **마이그레이션 미리 보기**

    ```bash
    python3 migrate_to_user_groups.py > plan.json
    ```

    스크립트는 두 가지 옵션을 받습니다.

    - `--one-per-group`: [병합](#how-the-script-names-user-groups)을 건너뜁니다.
    - `--prefix`: [SSO 그룹 이름](#how-the-script-names-user-groups)이 시작하는 텍스트입니다. 기본값은 `LS:`처럼 `LS`와 구분자입니다.

    SSO Groups Sync를 사용하는 경우 `plan.json`의 이름을 IdP 그룹 이름과 비교하세요.

3. **마이그레이션 실행하기**

    ```bash
    python3 migrate_to_user_groups.py --plan plan.json --execute > migration-report.json
    ```

    스크립트가 `plan.json`에 있는 사용자 그룹을 만듭니다. 사용자 그룹을 변경하려면 먼저 해당 그룹의 `name`, `idp_group_name` 또는 `grants`를 편집하세요.

4. **바뀐 것이 없는지 확인하기**

    ```bash
    python3 verify_access.py --before access-before.json
    ```

    `access unchanged`가 있는지 확인하세요. 그렇지 않으면 접근 권한이 스냅샷과 다른 구성원이 각각 출력에 나열됩니다. 스크립트는 구성원을 추가하지 않습니다. 여기서 나타나는 차이는 실행 중에 일어난 동기화나 수동 변경 같은 다른 원인에서 비롯된 것입니다. 계속하기 전에 원인을 조사하세요.

5. **동기화 기다리기**

    `migration-report.json`의 `idp_groups_to_create`에 나열된 각 IdP 그룹을 표시된 구성원으로 만드세요. `--one-per-group`을 사용하면 이 목록은 비어 있습니다.

    === "SCIM"

        SCIM은 예약되었거나 변경 시 발생하는 IdP의 다음 푸시 때 각 사용자 그룹을 채웁니다.

    === "SSO Groups Sync"

        SSO Groups Sync는 각 구성원이 다음에 로그인할 때 각 사용자 그룹을 채웁니다.

    계속하기 전에 LangSmith에서 각 사용자 그룹에 구성원이 나열되는지 확인하세요.

6. **그룹 전환하기**

    각 IdP 그룹에 사용할 새 이름을 자유롭게 정하세요(예: `prod-editors`). 모든 그룹을 한 번에 전환하거나, 시범으로 한 그룹을 먼저 전환할 수 있습니다.

    먼저 사용자 그룹이 새 이름을 가리키게 하세요. 새 이름이 필요한 사용자 그룹을 나열합니다.

    ```bash
    jq -r '.user_groups[] | select(.merged_from == []) | .name' migration-report.json
    ```

    각 그룹에 대해 Organization **Settings** > **User Groups**에서 사용자 그룹을 열고 **IdP group**을 새 이름으로 설정하세요.

    그런 다음 IdP를 업데이트하세요. 전환은 다음 동기화 때 적용됩니다.

    === "SCIM"

        1. 위 목록의 각 사용자 그룹에 대해 새 이름과 같은 구성원으로 IdP 그룹을 만듭니다. 이전 그룹은 삭제합니다.
        2. IdP에서 다음 그룹을 제거합니다.

            ```bash
            jq -r '.user_groups[].merged_from[]' migration-report.json
            ```

        3. IdP에서 푸시를 트리거하거나 다음 푸시를 기다립니다.

    === "SSO Groups Sync"

        1. 위 목록의 각 사용자 그룹에 대해 IdP 그룹의 이름을 새 이름으로 바꿉니다.
        2. IdP에서 다음 그룹을 제거합니다.

            ```bash
            jq -r '.user_groups[].merged_from[]' migration-report.json
            ```

        3. 각 구성원이 로그인하게 합니다.

7. **검증하기**

    ```bash
    python3 verify_access.py --before access-before.json
    ```

    `access unchanged`가 있는지 확인하세요. 그렇지 않으면 접근 권한이 스냅샷과 다른 구성원이 각각 출력에 나열됩니다. 워크스페이스 역할이 누락되었다면 사용자 그룹이 이름을 바꾼 IdP 그룹과 일치하지 않은 것입니다. 사용자 그룹의 **IdP group** 이름을 수정하고 동기화를 기다린 다음 확인을 다시 실행하세요.

    접근 권한을 즉시 복원하려면 이전 IdP 그룹을 되돌리세요. 다음 동기화 때 이름 규칙이 부여하는 역할이 복원됩니다.

    === "SCIM"

        이전 이름과 같은 구성원으로 IdP 그룹을 만드세요.

    === "SSO Groups Sync"

        IdP 그룹의 이름을 이전 이름으로 되돌리세요.

    사용자가 무엇을 할 수 있는지도 확인하려면 시범 사용자가 로그인하여 마이그레이션된 워크스페이스에서 작업해 보게 하세요. 예를 들어 Editor가 추적 프로젝트를 만들어 봅니다.

## 알아둘 동작

### 계획 파일과 보고서 파일

`plan.json`은 만들 각 사용자 그룹과 그 워크스페이스 역할을 나열하고, IdP 그룹에서 올 것으로 예상되는 구성원을 `members_from_idp_group`에 나열합니다. SSO Groups Sync를 사용하는 경우 이 목록은 IdP가 아니라 현재 역할에서 가져옵니다. `affected_members`는 같은 데이터를 사람별로 나열합니다.

### 재실행

다시 실행하면 같은 이름이 이미 있는 사용자 그룹은 건너뜁니다. 이전 실행이 워크스페이스 역할이나 IdP 연결을 추가하기 전에 중단된 경우에도 건너뜁니다. 중단된 실행을 마치려면 LangSmith에서 불완전한 사용자 그룹을 삭제하고 다시 실행하세요. 각 실행의 보고서에는 그 실행이 만든 항목이 나열됩니다.

### 동기화된 구성원

동기화된 사용자 그룹에 구성원을 수동으로 추가하지 마세요. 다음 동기화 때 구성원이 IdP 그룹에 맞게 재설정됩니다.

## 스크립트

### migrate_to_user_groups.py

```python
#!/usr/bin/env python3
"""Create one IdP-synced user group per legacy workspace-role group.

SCIM: group names come from each member's stored SCIM groups.
SSO Groups Sync: names are rebuilt from each member's current workspace roles.
Org-role-only groups are not part of the migration. No members are added;
the next SCIM change or SSO login fills each user group.

Legacy groups whose members are identical become one user group that holds
all of their workspace roles. Its name and IdP group name are the
workspace:role pairs sorted and joined by spaces, cut to 255 characters;
create that IdP group with the listed members before it can sync. With
--one-per-group, every legacy group becomes its own user group instead.

Without --execute the script only reports. To change the first cut, edit that
report and pass it back with --plan:
the user groups in that file are created as written.
"""

import argparse
import json
import os
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

PAGE_SIZE = 500
TIMEOUT = 30
BASE_URL = os.environ["LANGSMITH_ENDPOINT"].rstrip("/")
HEADERS = {
    "X-API-Key": os.environ["LANGSMITH_API_KEY"],
    "X-Organization-Id": os.environ["LANGSMITH_ORGANIZATION_ID"],
    "Content-Type": "application/json",
}
USER_GROUPS = "/api/v1/platform/orgs/current/user-groups"
MAX_NAME_LENGTH = 255
BUILTIN_ORG_ROLES = {
    "organizationadmin",
    "organizationoperator",
    "organizationuser",
    "organizationviewer",
    "organizationrestricted",
}

def request(method, path, body=None, query=None):
    url = BASE_URL + path + ("?" + urlencode(query) if query else "")
    data = json.dumps(body).encode() if body is not None else None
    with urlopen(
        Request(url, data=data, headers=HEADERS, method=method), timeout=TIMEOUT
    ) as response:
        raw = response.read()
        return (json.loads(raw) if raw else None), response.headers

def get_members():
    members, offset = [], 0
    while True:
        page, headers = request(
            "GET",
            "/api/v1/platform/orgs/current/members",
            query={"active_is": "true", "limit": PAGE_SIZE, "offset": offset},
        )
        if headers.get("X-Members-List-All-Workspaces") != "true":
            raise RuntimeError(
                "Partial member list. Use an API key with organization:members:manage."
            )
        members.extend(page)
        if len(page) < PAGE_SIZE:
            return members
        offset += len(page)

def list_all(path):
    """Follow next_cursor until the user-group endpoint has no more pages."""
    results, cursor = [], None
    while True:
        query = {"page_size": 100}
        if cursor:
            query["cursor"] = cursor
        page, _ = request("GET", path, query=query)
        results.extend(page["items"])
        cursor = page.get("next_cursor")
        if not cursor:
            return results

def normalize(name):
    return "".join(name.lower().split())

def parse_scim_name(name, sep, org_roles, workspaces, ws_roles):
    """Return (workspace_id, role_id) for a workspace-bearing group name, else None."""
    parts = name.split(sep)
    for k in range(1, len(parts) - 1):
        head = normalize(sep.join(parts[:k]))
        if not any(head.endswith(role) for role in org_roles):
            continue
        workspace = sep.join(parts[k:-1])
        role = normalize(parts[-1])
        if workspace in workspaces and role in ws_roles:
            return workspaces[workspace], ws_roles[role]
    return None

def org_roles_without_own_group(members, sep, org_roles):
    """SCIM only: org roles that workspace groups grant but no org-only group does."""
    names = {g["name"] for m in members for g in m.get("scim_groups") or []}
    granted, covered = set(), set()
    for name in names:
        parts = name.split(sep)
        for k in range(1, len(parts) + 1):
            head = normalize(sep.join(parts[:k]))
            role = next((r for r in org_roles if head.endswith(r)), None)
            if role:
                (covered if k == len(parts) else granted).add(role)
                break
    return sorted(org_roles[r] for r in granted - covered)

def legacy_groups(mode, prefix, sep, members, org_roles, workspaces, ws_roles):
    """Return {legacy name: (workspace_id, role_id, member emails)} and skipped names."""
    groups, skipped = {}, []
    if mode == "scim":
        names = sorted({g["name"] for m in members for g in m.get("scim_groups") or []})
        for name in names:
            target = parse_scim_name(name, sep, org_roles, workspaces, ws_roles)
            if target:
                emails = sorted(
                    m["email"]
                    for m in members
                    if name in {g["name"] for g in m.get("scim_groups") or []}
                )
                groups[name] = (*target, emails)
            elif len(name.split(sep)) > 2:
                skipped.append(name)
    else:
        for m in members:
            org_role = normalize(m["role_name"])
            if org_role in ("organizationadmin", "organizationadmins"):
                continue
            head = (
                prefix
                if prefix is not None and org_role in BUILTIN_ORG_ROLES
                else "LS" + sep
            )
            for w in m.get("workspace_memberships", []):
                name = head + sep.join(
                    [m["role_name"], w["workspace_name"], w["role_name"]]
                )
                entry = groups.setdefault(name, (w["workspace_id"], w["role_id"], []))
                entry[2].append(m["email"])
        for entry in groups.values():
            entry[2].sort()
    return groups, skipped

def plan_user_groups(groups, consolidate, sep, workspace_names, role_names):
    """Turn legacy groups into the user groups to create, merging identical member sets."""
    clusters = {}
    for name, (workspace_id, role_id, emails) in sorted(groups.items()):
        key = tuple(emails) if consolidate else name
        clusters.setdefault(key, []).append((name, workspace_id, role_id, emails))

    planned = []
    for cluster in clusters.values():
        merged = len(cluster) > 1
        grants = sorted(
            (workspace_names[w], role_names[r], w, r) for _, w, r, _ in cluster
        )
        name = (
            " ".join(f"{w}{sep}{r}" for w, r, _, _ in grants)[:MAX_NAME_LENGTH]
            if merged
            else cluster[0][0]
        )
        planned.append(
            {
                "name": name,
                "idp_group_name": name,
                "grants": [
                    {"workspace": w, "role": r, "workspace_id": wid, "role_id": rid}
                    for w, r, wid, rid in grants
                ],
                "members_from_idp_group": cluster[0][3],
                "merged_from": [legacy for legacy, _, _, _ in cluster]
                if merged
                else [],
                "idp_group_to_create": merged,
            }
        )
    return sorted(planned, key=lambda g: g["name"])

def generate_report(planned, existing, args, mode, sep, skipped, members, org_roles):
    """Mark each planned user group's status and derive the per-member and IdP views."""
    report = {
        "mode": mode,
        "separator": sep,
        "consolidate": not args.one_per_group,
        "plan": args.plan,
        "dry_run": not args.execute,
        "user_groups": planned,
        "idp_groups_to_create": [],
        "skipped": skipped,
        "org_roles_without_own_group": org_roles_without_own_group(
            members, sep, org_roles
        )
        if mode == "scim"
        else [],
        "affected_members": {},
    }
    for entry in planned:
        if entry["name"] in existing:
            entry["status"] = "exists"
        else:
            entry["status"] = "created" if args.execute else "planned"
        if entry["idp_group_to_create"]:
            report["idp_groups_to_create"].append(
                {
                    "name": entry["idp_group_name"],
                    "members": entry["members_from_idp_group"],
                }
            )
        for email in entry["members_from_idp_group"]:
            report["affected_members"].setdefault(email, []).append(
                {
                    "user_group": entry["name"],
                    "grants": [
                        g["workspace"] + " / " + g["role"] for g in entry["grants"]
                    ],
                }
            )
    return report

def create_user_group(entry):
    """Create the user group, add its workspace roles, link its IdP group, and return its id."""
    group, _ = request(
        "POST",
        USER_GROUPS,
        {
            "name": entry["name"],
            "description": "Migrated from IdP group "
            + ", ".join(entry["merged_from"] or [entry["name"]]),
        },
    )
    for g in entry["grants"]:
        request(
            "POST",
            f"{USER_GROUPS}/{group['id']}/workspaces",
            {"workspace_id": g["workspace_id"], "role_id": g["role_id"]},
        )
    request(
        "PATCH",
        f"{USER_GROUPS}/{group['id']}",
        {"idp_group_name": entry["idp_group_name"], "idp_sync_enabled": True},
    )
    return group["id"]

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["scim", "sso", "auto"], default="auto")
    parser.add_argument(
        "--prefix",
        help="text before the organization role in your SSO group names, including its delimiter; default LS plus the separator",
    )
    parser.add_argument(
        "--one-per-group",
        action="store_true",
        help="create one user group per legacy group instead of merging identical member lists",
    )
    parser.add_argument(
        "--execute",
        action="store_true",
        help="make changes; without it the script only reports what it would do",
    )
    parser.add_argument(
        "--plan",
        help="report from an earlier dry run; its user groups are created as written",
    )
    args = parser.parse_args()
    info, _ = request("GET", "/api/v1/orgs/current/info")
    sep = info.get("scim_group_name_separator") or ":"
    roles, _ = request("GET", "/api/v1/orgs/current/roles")
    org_roles = {
        normalize(r["display_name"]): r["display_name"]
        for r in roles
        if r["access_scope"] == "organization"
    }
    ws_roles = {
        normalize(r["display_name"]): r["id"]
        for r in roles
        if r["access_scope"] == "workspace"
    }
    role_names = {
        r["id"]: r["display_name"] for r in roles if r["access_scope"] == "workspace"
    }
    tenants, _ = request("GET", "/api/v1/workspaces")
    workspaces = {t["display_name"]: t["id"] for t in tenants}
    workspace_names = {v: k for k, v in workspaces.items()}
    members = get_members()

    mode = args.mode
    if mode == "auto":
        mode = "scim" if any(m.get("scim_groups") for m in members) else "sso"
    groups, skipped = legacy_groups(
        mode, args.prefix, sep, members, org_roles, workspaces, ws_roles
    )
    planned = plan_user_groups(
        groups, not args.one_per_group, sep, workspace_names, role_names
    )
    if args.plan:
        with open(args.plan) as f:
            planned = json.load(f)["user_groups"]
        for entry in planned:
            entry.pop("status", None)
            entry.pop("user_group_id", None)

    existing = {g["name"] for g in list_all(USER_GROUPS)}
    report = generate_report(
        planned, existing, args, mode, sep, skipped, members, org_roles
    )

    for entry in report["user_groups"]:
        summary = ", ".join(g["workspace"] + " / " + g["role"] for g in entry["grants"])
        count = len(entry["members_from_idp_group"])
        verb = "creating" if entry["status"] == "created" else entry["status"] + ":"
        print(f"{verb} {entry['name']} -> {summary} ({count} members)", file=sys.stderr)
        if entry["status"] == "created":
            entry["user_group_id"] = create_user_group(entry)

    json.dump(report, sys.stdout, indent=2)
    print()

if __name__ == "__main__":
    try:
        main()
    except (HTTPError, URLError, ValueError, RuntimeError, KeyError) as error:
        detail = (
            error.read().decode(errors="replace")[:500]
            if isinstance(error, HTTPError)
            else ""
        )
        print(f"Error: {error} {detail}", file=sys.stderr)
        sys.exit(1)
```

### verify_access.py

```python
#!/usr/bin/env python3
import argparse
import json
import os
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

PAGE_SIZE = 500
TIMEOUT = 30
MEMBER_ONLY_ROLE = "Workspace Member Only"
BASE_URL = os.environ["LANGSMITH_ENDPOINT"].rstrip("/")
HEADERS = {
    "X-API-Key": os.environ["LANGSMITH_API_KEY"],
    "X-Organization-Id": os.environ["LANGSMITH_ORGANIZATION_ID"],
}
USER_GROUPS = "/api/v1/platform/orgs/current/user-groups"

def get(path, query=None):
    url = BASE_URL + path + ("?" + urlencode(query) if query else "")
    with urlopen(Request(url, headers=HEADERS), timeout=TIMEOUT) as response:
        return json.load(response), response.headers

def list_all(path):
    """Follow next_cursor until the user-group endpoint has no more pages."""
    results, cursor = [], None
    while True:
        query = {"page_size": 100}
        if cursor:
            query["cursor"] = cursor
        page, _ = get(path, query)
        results.extend(page["items"])
        cursor = page.get("next_cursor")
        if not cursor:
            return results

def get_members():
    members, offset = [], 0
    while True:
        page, headers = get(
            "/api/v1/platform/orgs/current/members",
            {"active_is": "true", "limit": PAGE_SIZE, "offset": offset},
        )
        if headers.get("X-Members-List-All-Workspaces") != "true":
            raise RuntimeError(
                "Partial member list. Use an API key with organization:members:manage."
            )
        members.extend(page)
        if len(page) < PAGE_SIZE:
            return members
        offset += len(page)

def snapshot():
    members = get_members()
    roles = {r["id"]: r["display_name"] for r in get("/api/v1/orgs/current/roles")[0]}
    workspaces = {t["id"]: t["display_name"] for t in get("/api/v1/workspaces")[0]}
    group_roles = {}
    for group in list_all(USER_GROUPS):
        grants = [
            (workspaces[g["workspace_id"]], roles[g["role_id"]])
            for g in list_all(f"{USER_GROUPS}/{group['id']}/workspaces")
        ]
        for member in list_all(f"{USER_GROUPS}/{group['id']}/members"):
            for workspace, role in grants:
                group_roles.setdefault(member["identity_id"], {}).setdefault(
                    workspace, set()
                ).add(role)

    access = {}
    for m in members:
        per_workspace = {}
        for w in m["workspace_memberships"]:
            own = set() if w["role_name"] == MEMBER_ONLY_ROLE else {w["role_name"]}
            per_workspace[w["workspace_name"]] = own
        for workspace, group_set in group_roles.get(m["id"], {}).items():
            per_workspace.setdefault(workspace, set()).update(group_set)
        access[m["email"]] = {
            "org_role": m["role_name"],
            "workspaces": {w: sorted(r) for w, r in sorted(per_workspace.items())},
        }
    return access

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--before",
        help="snapshot JSON written by an earlier run; prints a diff and exits 1 on change",
    )
    args = parser.parse_args()

    now = snapshot()
    json.dump(now, sys.stdout, indent=2)
    print()
    if not args.before:
        return
    before = json.load(open(args.before))
    changed = False
    for email in sorted(set(before) | set(now)):
        if before.get(email) != now.get(email):
            changed = True
            print(
                f"CHANGED {email}: {before.get(email)} -> {now.get(email)}",
                file=sys.stderr,
            )
    print("access unchanged" if not changed else "access changed", file=sys.stderr)
    sys.exit(1 if changed else 0)

if __name__ == "__main__":
    try:
        main()
    except (HTTPError, URLError, ValueError, RuntimeError, KeyError) as error:
        print(f"Error: {error}", file=sys.stderr)
        sys.exit(1)
```

## 함께 보기

- [사용자 그룹](user-groups.md)
- [그룹 이름 규칙](user-management.md#group-naming-convention)
- [SSO Groups Sync](user-management.md#sso-groups-sync-alternative)
