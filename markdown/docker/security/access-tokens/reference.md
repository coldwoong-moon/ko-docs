<!-- 원문: https://docs.docker.com/security/access-tokens/reference/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 액세스 토큰 레퍼런스

액세스 토큰으로 할 수 있는 일을 찾아봅니다. 권한이나 범위 집합은 토큰을 생성할 때 선택합니다.

## 개인 액세스 토큰 권한

개인 액세스 토큰(PAT)에는 저장소 권한과 Cloud Sandboxes 접근 권한이라는 두 가지 별도의 접근 설정이 있습니다. 둘 다 [토큰을 생성](personal-access-tokens.md#create)할 때 설정합니다. 권한을 하나 이상 선택하세요.

### 저장소 권한

저장소 권한은 계정이 접근할 수 있는 모든 저장소에 적용됩니다. 토큰을 저장소 하나로 제한할 수는 없습니다. 토큰이 저장소에 접근하지 않아야 한다면 **No repository access**를 선택하세요.

- **Repo Public Read-only:** 공개 저장소의 이미지를 보고, 검색하고, 풀합니다. 기본값입니다.
- **Repo Read-only:** 공개 저장소와 접근 권한이 있는 비공개 저장소의 이미지를 보고, 검색하고, 풀합니다.
- **Repo Read & Write:** **Repo Read-only**의 모든 권한에 더해, 계정이 관리하는 모든 저장소에 이미지를 푸시합니다.
- **Repo Read, Write, Delete:** **Repo Read & Write**의 모든 권한에 더해, 이미지를 삭제하고 저장소를 관리합니다.

토큰이 해야 하는 일을 포함하는 가장 낮은 저장소 권한을 선택하세요. 예를 들어 비공개 기본 이미지를 풀하기만 하는 CI 작업에는 **Repo Read-only**가 필요합니다. PAT 권한은 PAT가 활성 또는 비활성 상태이면 언제든지 변경할 수 있지만, 만료된 경우에는 변경할 수 없습니다.

### Cloud Sandboxes 접근 권한

Cloud Sandboxes 접근 권한은 저장소 권한과 별개입니다.

- **Allow Cloud Sandboxes access:** 토큰으로 Docker Cloud Sandboxes를 생성하고 사용할 수 있게 하려면 Docker Home에서 선택합니다. 목록에 있는 어느 저장소 권한에든 추가할 수 있으며, **No repository access**와 함께 사용할 수도 있습니다.
- `sandbox:use`: PAT가 Cloud Sandboxes에 인증하는 데 필요한 범위입니다. **Allow Cloud Sandboxes access**를 선택하면 이 범위가 토큰에 추가됩니다. [Cloud Sandboxes 인증](../../sandboxes-api/authentication.md)을 참고하세요.

## 조직 액세스 토큰 범위

범위는 조직 액세스 토큰(OAT)으로 할 수 있는 일을 제어합니다. 범위는 토큰을 [생성](organization-access-tokens.md#create-an-organization-access-token)하거나 [편집](organization-access-tokens.md#update-deactivate-or-delete)할 때 선택합니다. Docker Home에서는 각 범위의 이름과 짧은 설명이 표시되며, 표의 값은 토큰에 실제로 담기는 값입니다. OAT 범위는 OAT가 활성 또는 비활성 상태이면 언제든지 변경할 수 있지만, 만료된 경우에는 변경할 수 없습니다.

서로 관련된 작업 집합 안에서 더 많은 기능을 제공하는 범위를 선택하면 더 적은 기능을 제공하는 범위도 함께 부여됩니다. 예를 들면 다음과 같습니다.

- **Image Delete**에는 **Image Push**가 포함됩니다.
- **Image Push**에는 **Image Pull**이 포함됩니다.

**Image Delete**를 선택하면 나머지 둘은 선택할 필요가 없습니다. 포함 관계는 부여하는 권한 열에 표시되어 있습니다.

### 저장소 범위

저장소 범위는 추가하는 각 저장소에 적용되며, **All `<organization>` repositories**를 선택하면 조직의 모든 저장소에 적용됩니다.

| 범위 | 값 | 부여하는 권한 |
| --- | --- | --- |
| Image Pull | `scope-image-pull` | 이미지 풀 |
| Image Push | `scope-image-push` | 이미지 푸시. Image Pull 포함 |
| Image Delete | `scope-image-delete` | 레지스트리 엔드포인트를 통한 이미지와 태그 삭제. Image Push 포함 |
| Repository Read | `scope-repository-read` | 저장소 메타데이터, Dockerfile, 별표 읽기 |
| Repository Edit | `scope-repository-edit` | 공개 범위, 범주, Dockerfile, 설명, 별표 편집. Repository Read 포함 |
| Repository Admin | `scope-repository-admin` | 저장소 삭제. Repository Edit 포함 |
| Tag Read | `scope-tag-read` | 태그, 이미지 목록, 증명, compose 파일의 목록 표시와 읽기 |
| Tag Admin | `scope-tag-admin` | 태그 삭제. Tag Read 포함 |
| Webhook Read | `scope-webhook-read` | 웹훅 파이프라인과 전달 기록 목록 표시 |
| Webhook Edit | `scope-webhook-edit` | 웹훅 파이프라인 생성. Webhook Read 포함 |
| Webhook Admin | `scope-webhook-admin` | 웹훅 파이프라인 삭제. Webhook Edit 포함 |
| Repository Group Read | `scope-repo-group-read` | 저장소 그룹 할당 목록 표시와 읽기 |
| Repository Group Edit | `scope-repo-group-edit` | 저장소 그룹 할당 생성과 업데이트. Repository Group Read 포함 |
| Repository Group Admin | `scope-repo-group-admin` | 저장소 그룹 할당 삭제. Repository Group Edit 포함 |
| Repository Settings Admin | `scope-repository-settings-admin` | 불변 태그 규칙 구성 |

### 조직 범위

조직 범위는 조직 전체에 적용됩니다.

| 범위 | 값 | 부여하는 권한 |
| --- | --- | --- |
| Member Read | `scope-member-read` | 조직 구성원 읽기 |
| Member Edit | `scope-member-edit` | 조직 구성원 편집. Member Read 포함 |
| Invite Read | `scope-invite-read` | 초대 읽기 |
| Invite Edit | `scope-invite-edit` | 초대 편집. Invite Read 포함 |
| Group Read | `scope-group-read` | 조직의 그룹(팀) 읽기 |
| Group Edit | `scope-group-edit` | 조직의 그룹(팀) 편집. Group Read 포함 |
| Audit Log Read | `scope-activity-read` | 조직의 활동 로그 읽기 |
| SIEM Credentials Read | `scope-siem_credentials-read` | 자격 증명을 포함한 SIEM 대상 설정 읽기 |
| Registry Access Management Read | `scope-ram-read` | Registry Access Management 설정 읽기 |
| Registry Access Management Edit | `scope-ram-write` | Registry Access Management 설정 편집. Registry Access Management Read 포함 |
| Report Read | `scope-report-read` | 조직 사용량 보고서 다운로드 |
| Repository Create | `scope-repository-create` | 조직 네임스페이스에 저장소 생성 |
| Repository List | `scope-repository-list` | 비공개 저장소를 포함해 네임스페이스의 모든 저장소 목록 표시 |
| Registry Usage Read | `scope-registry-usage-read` | 네임스페이스 수준의 레지스트리 사용량 지표 읽기 |

저장소를 생성하려면 조직 수준의 **Repository Create** 범위가 필요합니다. 기존 저장소의 **Repository Admin**을 포함해 어떤 저장소 범위로도 이 권한은 부여되지 않습니다.

### 제품 범위

다음 섹션은 토큰의 리소스에서 **Repository** 및 **Organization**과 함께 표시됩니다.

| 섹션 | 범위 | 값 | 부여하는 권한 |
| --- | --- | --- | --- |
| Docker Build Cloud | Cloud Connect | `scope-cloud-connect` | Docker Build Cloud에 연결, 빌드, 실행 |
| Docker Governance | Audit Events Read | `scope-audit_events-read` | 거버넌스 감사 이벤트 읽기 |
| Docker Governance | Governance Policy Read | `scope-governance-policy-read` | 거버넌스 정책 읽기 |
| Docker Governance | Governance Policy Write | `scope-governance-policy-write` | 거버넌스 정책 쓰기. Governance Policy Read 포함 |

## Docker Hub API

OAT는 `/v2/namespaces/{namespace}/repositories/` 아래의 Docker Hub API 엔드포인트 대부분에 인증할 수 있습니다. 먼저 [OAT를 생성](organization-access-tokens.md#create-an-organization-access-token)한 다음 [액세스 토큰 생성](https://docs.docker.com/reference/api/hub/latest/operations/AuthCreateAccessToken/) API를 사용하여 수명이 짧은 베어러 토큰으로 교환합니다. 조직 이름을 식별자로, OAT를 시크릿으로 사용하세요.

```console
$ TOKEN=$(curl -s -X POST "https://hub.docker.com/v2/auth/token" \
    -H "Content-Type: application/json" \
    -d '{"identifier": "<YOUR_ORGANIZATION_NAME>", "secret": "<YOUR_OAT>"}' \
    | jq -r .access_token)
```

베어러 토큰은 `Authorization` 헤더로 전달합니다.

```console
$ curl -s -H "Authorization: Bearer $TOKEN" \
    "https://hub.docker.com/v2/namespaces/<YOUR_ORGANIZATION_NAME>/repositories"
```

### 지원하는 엔드포인트

다음 엔드포인트 그룹은 OAT 인증을 허용합니다.

- 저장소: 목록 표시, 생성, 조회, 업데이트, 삭제
- 태그: 목록 표시, 조회, 삭제. 태그의 이미지, 증명, compose 파일 조회
- Dockerfile: 저장소에 연결된 Dockerfile 조회와 업데이트
- 저장소 그룹: 할당 목록 표시, 조회, 생성, 업데이트, 삭제
- 별표: 목록 표시, 개수 확인, 추가, 제거
- 불변 태그: 정책 업데이트와 확인
- 저장소 범주, 공개 범위, 웹훅 파이프라인 설정
- 네임스페이스 지표

### 목록 표시 동작

`GET /v2/namespaces/{namespace}/repositories`는 토큰의 범위에 따라 결과를 필터링합니다.

- **Repository List**(`scope-repository-list`)가 있으면 비공개 저장소를 포함한 모든 저장소가 응답에 포함됩니다.
- 없으면 공개 저장소만 응답에 포함됩니다.

필터링은 별도 알림 없이 이루어집니다. 비공개 저장소가 제외되었다는 표시 없이 정상적인 `200` 응답이 반환됩니다.

### 지원하지 않는 레거시 엔드포인트

OAT는 위에서 설명한 네임스페이스 범위 경로에서만 작동합니다. 다음 레거시 경로는 범위와 관계없이 모든 OAT를 `403 token issued from organization access token is not allowed`로 거부합니다. 대신 대체 엔드포인트를 사용하세요.

- `GET /v2/repositories/{namespace}/{repository}`: [저장소 조회](https://docs.docker.com/reference/api/hub/latest/operations/GetRepository/)를 사용합니다.
- `GET /v2/repositories/{namespace}`: [저장소 목록 표시](https://docs.docker.com/reference/api/hub/latest/operations/listNamespaceRepositories/)를 사용합니다.
- `GET /v2/users/{username}/repositories`: [저장소 목록 표시](https://docs.docker.com/reference/api/hub/latest/operations/listNamespaceRepositories/)를 사용합니다.

## 다음 단계

- [PAT 생성하기](personal-access-tokens.md#create)
- [OAT 생성하기](organization-access-tokens.md#create-an-organization-access-token)
- [PAT 또는 OAT 선택하기](index.md)
