<!-- 원문: https://docs.docker.com/security/access-tokens/organization-access-tokens/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 조직 액세스 토큰 생성 및 관리하기

**구독:** Team, Business<br>
**대상:** 관리자

조직 액세스 토큰(OAT)을 사용하면 자동화된 시스템이 개인이 아니라 조직으로 Docker Hub에 로그인할 수 있습니다. CI/CD 파이프라인, 배포 작업, 그리고 사람들이 조직에 참여하거나 떠나도 계속 작동해야 하는 그 밖의 자동화에 OAT를 사용하세요.

개인 액세스 토큰(PAT)과 달리 OAT는 조직에 속합니다. 모든 조직 소유자가 토큰을 보고, 편집하고, 비활성화하고, 삭제할 수 있습니다. 토큰마다 자체 범위가 있으므로 선택한 저장소와 조직 설정에만 접근할 수 있습니다.

!!! warning "Warning"

    OAT는 Docker Desktop이나 Image Access Management에서 작동하지 않습니다. 이 기능에는 대신 [PAT](personal-access-tokens.md)를 사용하세요.

## 모범 사례

- 만료 날짜를 설정하고 일정에 따라 토큰을 교체합니다.
- 각 작업에 필요한 저장소와 범위만 부여합니다.
- **Last used** 열을 검토하여 사용하지 않거나 의심스러운 토큰을 찾습니다.
- 토큰은 자격 증명 관리자에 저장하고, 평문이나 소스 코드에는 절대 저장하지 않습니다.
- 토큰이 유출되거나 더 이상 필요하지 않으면 즉시 비활성화하거나 삭제합니다.

## 사전 요구 사항

OAT를 생성하고 관리하려면 다음이 필요합니다.

- Docker Team 또는 Docker Business 구독
- 조직에서 다음 역할 중 하나

    - 조직 소유자
    - 회사 소유자(회사에 속한 조직의 경우)
    - **Manage organization access tokens** 권한이 포함된 [사용자 지정 역할](https://docs.docker.com/security/roles-and-permissions/custom-roles/permissions-reference/)

## 조직 액세스 토큰 생성하기

!!! important "Important"

    액세스 토큰은 비밀번호처럼 취급하고 안전하게 보관하세요. 토큰은 자격 증명 관리자에 저장하고 소스 코드에 절대 커밋하지 마세요.

OAT를 생성하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **Access tokens**를 선택합니다.
1. **Generate access token**을 선택합니다.
1. 토큰을 구성합니다.

    - **Label:** 토큰의 용도를 설명하는 이름입니다. 이 필드는 필수입니다.
    - **Access token description:** 선택 사항입니다. 최대 200자입니다.
    - **Expiration date:** **30 days**, **90 days**, **Custom** 중 하나를 선택합니다. **Custom**을 선택하면 오늘부터 최대 1년 이내의 날짜와 시각을 고릅니다. 기본값인 **None**은 만료되지 않는 토큰을 생성합니다. 토큰을 생성한 뒤에는 만료 날짜를 변경할 수 없습니다.

1. **Resources**에서 **Repository**를 펼쳐 토큰이 접근할 수 있는 저장소를 선택합니다.

    - 선택 사항입니다. 토큰이 모든 공개 저장소에서 풀할 수 있게 하려면 **Read public repositories**를 선택합니다.
    - **Add repository**를 선택한 다음 드롭다운에서 저장소 또는 **All `<organization>` repositories**를 선택합니다.
    - 해당 저장소의 범위를 하나 이상 선택합니다. [저장소 범위](reference.md#repository-scopes)를 참고하세요.
    - 최대 50개 저장소까지 반복합니다. 저장소마다 자체 범위가 있습니다.

1. 선택 사항입니다. **Organization**을 펼치고 구성원 읽기나 저장소 생성처럼 토큰에 필요한 조직 수준 범위를 선택합니다. [조직 범위](reference.md#organization-scopes)를 참고하세요.
1. 선택 사항입니다. **Docker Build Cloud** 또는 **Docker Governance**를 펼쳐 해당 제품에 대한 접근 권한을 부여합니다. [제품 범위](reference.md#product-scopes)를 참고하세요.
1. **Generate token**을 선택합니다. 토큰을 복사하여 저장합니다. Docker는 토큰을 한 번만 표시하고 저장하지 않습니다. 페이지를 벗어나면 토큰을 다시 확인할 수 없습니다.

## 로그인

조직 이름을 사용자 이름으로 하여 `docker login`을 실행합니다. CLI에서 비밀번호를 요구하면 OAT를 붙여 넣습니다.

```console
$ docker login --username <YOUR_ORGANIZATION_NAME>
Password: [paste your OAT here]
```

## 업데이트, 비활성화 또는 삭제하기

토큰의 이름을 바꾸거나, 설명이나 범위를 변경하거나, 비활성화하거나, 다시 활성화하거나, 삭제할 수 있습니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **Access tokens**를 선택합니다.

    목록에는 각 토큰의 레이블, 상태, 생성한 사람, 생성된 시각, 마지막으로 사용된 시각, 만료 시각이 표시됩니다.

1. 토큰 행의 끝에 있는 동작 메뉴를 선택한 다음 **Deactivate**, **Activate**, **Edit**, **Delete** 중 하나를 선택합니다.

    비활성화된 토큰은 다시 활성화할 때까지 작동하지 않습니다. 만료된 토큰은 삭제만 할 수 있습니다. 토큰을 삭제하면 되돌릴 수 없습니다.

1. **Edit**를 선택했다면 레이블, 설명 또는 리소스를 변경한 다음 **Update token**을 선택합니다.

## 토큰 한도

각 조직이 보유할 수 있는 토큰 수는 제한되어 있습니다.

- Docker Team: 토큰 최대 10개
- Docker Business: 토큰 최대 100개

만료되거나 비활성화된 토큰도 삭제할 때까지 한도에 포함됩니다. 한도에 도달하면 토큰을 삭제할 때까지 **Generate access token** 버튼이 비활성화됩니다.

## 다음 단계

- [PAT 또는 OAT 선택하기](index.md)
- [범위와 Docker Hub API 지원 찾아보기](reference.md)
- [PAT 생성하기](personal-access-tokens.md)
- [GitHub Actions용 OIDC 연결 설정하기](../authentication/oidc-connections/index.md)
- [사용자 지정 역할 권한 검토하기](https://docs.docker.com/security/roles-and-permissions/custom-roles/permissions-reference/)
