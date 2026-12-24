<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/access/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 접근 관리

이 주제에서는 저장소에 대한 접근을 관리하는 데 사용할 수 있는 기능을 알아봅니다. 공개 여부, 협력자, 역할, 팀, 조직 접근 토큰이 포함됩니다.

## 저장소 공개 여부

가장 기본적인 저장소 접근은 공개 여부로 제어됩니다. 저장소의 공개 여부는 공개 또는 비공개일 수 있습니다.

공개로 설정하면 저장소가 Docker Hub 검색 결과에 나타나며 누구나 가져올 수 있습니다. 공개 개인 저장소에 대한 푸시 접근을 관리하려면 협력자를 사용할 수 있습니다. 공개 조직 저장소에 대한 푸시 접근을 관리하려면 역할, 팀, 조직 접근 토큰을 사용할 수 있습니다.

비공개로 설정하면 저장소가 Docker Hub 검색 결과에 나타나지 않으며 권한을 부여받은 사람만 접근할 수 있습니다. 비공개 개인 저장소에 대한 푸시와 풀 접근을 관리하려면 협력자를 사용할 수 있습니다. 비공개 조직 저장소에 대한 푸시와 풀 접근을 관리하려면 역할, 팀, 조직 접근 토큰을 사용할 수 있습니다.

### 저장소 공개 여부 변경하기

Docker Hub에서 저장소를 만들 때 저장소의 공개 여부를 설정할 수 있습니다. 또한 개인 저장소 설정에서 저장소를 만들 때의 기본 공개 여부를 설정할 수 있습니다. 다음은 저장소를 만든 뒤 공개 여부를 변경하는 방법을 설명합니다.

저장소 공개 여부를 변경하려면 다음과 같이 합니다.

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
2. **My Hub** > **Repositories**를 선택합니다.
3. 저장소를 선택합니다.

    저장소의 **General** 페이지가 나타납니다.

4. **Settings** 탭을 선택합니다.
5. **Visibility settings** 아래에서 다음 가운데 하나를 선택합니다.

    - **Make public**: 저장소가 Docker Hub 검색 결과에 나타나며 누구나 가져올 수 있습니다.
    - **Make private**: 저장소가 Docker Hub 검색 결과에 나타나지 않으며 본인과 협력자만 접근할 수 있습니다. 또한 저장소가 조직의 네임스페이스에 있으면 해당하는 역할이나 권한이 있는 사람도 저장소에 접근할 수 있습니다.

6. 저장소 이름을 입력해 변경을 확인합니다.
7. **Make public**이나 **Make private**을 선택합니다.

## 협력자

협력자는 개인 저장소에 대한 `push`와 `pull` 접근 권한을 주려는 사람입니다. 협력자는 저장소를 삭제하거나 공개 여부를 비공개에서 공개로 변경하는 것과 같은 관리 작업을 수행할 수 없습니다. 또한 협력자는 다른 협력자를 추가할 수 없습니다.

개인 저장소만 협력자를 사용할 수 있습니다. 공개 저장소에는 협력자를 무제한으로 추가할 수 있고, Docker Pro 계정은 비공개 저장소에 협력자를 최대 1명까지 추가할 수 있습니다.

조직 저장소는 협력자를 사용할 수 없지만 구성원 역할, 팀, 조직 접근 토큰을 사용해 접근을 관리할 수 있습니다.

### 협력자 관리하기

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.

2. **My Hub** > **Repositories**를 선택합니다.

    저장소 목록이 나타납니다.

3. 저장소를 선택합니다.

    저장소의 **General** 페이지가 나타납니다.

4. **Collaborators** 탭을 선택합니다.

5. Docker 사용자 이름을 기준으로 협력자를 추가하거나 제거합니다.

비공개 저장소의 **Settings** 페이지에서 협력자를 선택하고 그 저장소에 대한 접근을 관리할 수 있습니다.

## 조직 역할

조직은 개인에게 역할을 사용해 조직 안에서 서로 다른 권한을 부여할 수 있습니다. 자세한 내용은 [역할과 권한](https://docs.docker.com/security/roles-and-permissions/)을 참고하세요.

## 조직 팀

조직은 팀을 사용할 수 있습니다. 팀에는 세밀한 저장소 접근 권한을 할당할 수 있습니다.

### 팀 저장소 권한 구성하기

저장소 권한을 구성하려면 먼저 팀을 만들어야 합니다. 자세한 내용은 [팀 만들고 관리하기](https://docs.docker.com/accounts/organization/manage/manage-a-team/)를 참고하세요.

팀 저장소 권한을 구성하려면 다음과 같이 합니다.

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.

2. **My Hub** > **Repositories**를 선택합니다.

    저장소 목록이 나타납니다.

3. 저장소를 선택합니다.

    저장소의 **General** 페이지가 나타납니다.

4. **Permissions** 탭을 선택합니다.

5. 팀의 저장소 권한을 추가하거나, 수정하거나, 제거합니다.

    - 추가: **Team**을 지정하고 **Permission**을 선택한 다음 **Add**를 선택합니다.
    - 수정: 팀 옆에 새 권한을 지정합니다.
    - 제거: 팀 옆의 **Remove permission** 아이콘을 선택합니다.

## 조직 접근 토큰(OAT)

조직은 OAT를 사용할 수 있습니다. OAT를 사용하면 토큰에 세밀한 저장소 접근 권한을 할당할 수 있습니다. 자세한 내용은 [조직 접근 토큰](https://docs.docker.com/security/access-tokens/organization-access-tokens/)을 참고하세요.

## 제한된 배포

**제공 상태:** 얼리 액세스

제한된 배포(gated distribution)를 사용하면 게시자가 외부 고객이나 파트너에게 전체 조직 접근 권한을 주거나 팀, 협력자, 다른 저장소를 보여 주지 않고도 비공개 컨테이너 이미지를 안전하게 공유할 수 있습니다. 콘텐츠는 비공개 저장소에 유지되며, 외부 사용자는 내부 조직에 추가되지 않고도 이미지를 가져올 수 있습니다.

이 기능은 내부 사용자와 외부 소비자를 깔끔하게 분리하면서 특정 이미지를 가져올 수 있는 사람을 제어하려는 상용 소프트웨어 게시자에게 이상적입니다.

제한된 배포에 관심이 있다면 자세한 내용은 <a
href="https://www.docker.com/pricing/contact-sales/"
id="dkr_docs_cs_hub_gated_distribution" class="link" rel="noopener">Docker 영업팀</a>에 문의하세요.

### 배포자 구성원

제한된 배포 자격이 있는 조직에 사용자를 초대할 때 접근 수준을 결정하는 역할을 할당합니다. 제한된 배포의 경우 외부 사용자는 직접 만든 특정 팀 안에 **배포자 구성원**으로 초대됩니다. 이 역할은 해당 팀에 할당된 저장소에 대한 풀 전용 접근 권한만 부여하며, 조직의 다른 것에 대한 권한은 부여하지 않습니다. 다른 역할의 접근 권한에 대한 자세한 내용은 [역할과 권한](https://docs.docker.com/security/roles-and-permissions/)을 참고하세요.

배포자 구성원은 팀이나 조직의 다른 구성원을 볼 수 없으며, 팀에 접근 권한이 부여된 저장소 이외의 저장소도 볼 수 없습니다. 이런 격리 덕분에 내부 협력자, 팀, 저장소를 노출하지 않고 외부 사용자, 파트너, 고객에게 제한된 이미지를 배포하는 데 이 역할이 적합합니다.

배포자 구성원은 그 역할에 할당된 라이선스를 소비하므로, 주 조직에 배포자 구성원을 추가하는 대신 제한된 배포를 위한 별도의 조직을 마련하는 것을 고려하세요. 그러면 일반 구성원이 외부 배포용으로 따로 둔 라이선스를 의도치 않게 소비하는 것을 막을 수 있습니다.

### API로 배포자 구성원 초대하기

배포자 구성원은 Docker Hub API를 통해서만 초대할 수 있습니다. 이 역할에는 UI 기반 초대가 지원되지 않습니다.

배포자 구성원을 초대하려면 다음과 같이 합니다.

1. [인증 API](https://docs.docker.com/reference/api/hub/latest/operations/AuthCreateAccessToken/)를 사용해 Docker Hub 계정의 bearer 토큰을 생성합니다. 이 토큰은 초대를 보내는 데 사용하는 API 요청을 인가합니다. `myusername`과 `dckr_pat_...`를 Docker ID와 [개인 접근 토큰](https://docs.docker.com/security/access-tokens/)으로 바꾸세요.

    ```console
    $ TOKEN=$(curl -s -X POST "https://hub.docker.com/v2/auth/token" \
        -H "Content-Type: application/json" \
        -d '{"identifier": "myusername", "secret": "dckr_pat_..."}' \
        | jq -r .access_token)
    ```

2. 배포자 구성원을 묶고 공통 저장소 권한 집합을 할당할 팀을 만듭니다.

    === "Hub"

        1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
        2. **Teams**를 선택합니다.
        3. **Create team**을 선택합니다.
        4. 팀의 정보를 입력한 다음 **Create**를 선택합니다.

        자세한 내용은 [팀 만들고 관리하기](https://docs.docker.com/accounts/organization/manage/manage-a-team/)를 참고하세요.

    === "API"

        [팀 API](https://docs.docker.com/reference/api/hub/latest/operations/postV2OrgsByOrgNameGroups/)를 사용합니다.

        ```console
        $ curl -s -X POST "https://hub.docker.com/v2/orgs/example-org/groups" \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            -d '{"name": "customer-team", "description": "External distributor members"}'
        ```

        응답에는 새 팀의 `id`가 포함됩니다. 다음 단계를 위해 저장합니다. 예를 들면 `GROUP_ID=12345`입니다.

3. 배포자 구성원이 접근하게 하려는 저장소에 대한 읽기 전용 접근 권한을 팀에 부여합니다.

    === "Hub"

        1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
        2. **My Hub** > **Repositories**를 선택합니다.
        3. 저장소를 선택합니다.
        4. **Permissions** 탭을 선택합니다.
        5. **Team**을 지정하고 **Permission**으로 **Read-only**를 선택한 다음 **Add**를 선택합니다.

    === "API"

        [저장소 팀 API](https://docs.docker.com/reference/api/hub/latest/operations/CreateRepositoryGroup/)를 사용해 앞 단계의 팀 `id`를 `group_id`로 전달합니다.

        ```console
        $ curl -s -X POST "https://hub.docker.com/v2/repositories/example-org/example-repo/groups" \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            -d "{\"group_id\": $GROUP_ID, \"permission\": \"read\"}"
        ```

4. [대량 초대 만들기 엔드포인트](https://docs.docker.com/reference/api/hub/latest/operations/postV2InvitesBulk/)를 사용해 이메일 초대를 보냅니다. 요청 본문에서 `role`을 `distributor_member`로 설정하고, `team`을 지정하고, 초대할 사람의 이메일 주소를 나열합니다.

    ```console
    $ curl -s -X POST "https://hub.docker.com/v2/invites/bulk" \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -d '{
              "org": "example-org",
              "team": "customer-team",
              "role": "distributor_member",
              "invitees": ["user@example.com"]
            }'
    ```

    그러면 지정한 사용자에게 이메일 초대가 전송되고 자동으로 팀에 할당됩니다.

5. 초대받은 사용자는 Docker Hub에서 이메일 초대를 받습니다. 이메일의 링크를 선택하면 Docker ID로 로그인해(필요하면 새로 만들어) 초대를 수락합니다. 수락하면 팀에 할당된 저장소에 대한 풀 전용 접근 권한을 가진 배포자 구성원으로 조직에 추가됩니다.
