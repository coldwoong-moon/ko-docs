<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/builds/link-source/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub와 BitBucket에서 자동 빌드 구성하기

!!! warning "Warning"

    Docker Hub 자동 빌드는 사용 중단된 기능입니다. 2027년 4월 1일에 완전히 폐기됩니다. 지원되는 CI/CD 워크플로로 옮기려면 [마이그레이션 안내](migrate.md)를 참고하세요.

!!! note "Note"

    자동 빌드를 사용하려면 Docker Pro, Team 또는 Business 구독이 필요합니다.

이미지의 빌드와 테스트를 자동화하려면 Docker Hub가 소스 코드 저장소에 접근할 수 있도록 호스팅된 소스 코드 서비스를 Docker Hub에 연결합니다. 이 연결은 사용자 계정이나 조직에 대해 구성할 수 있습니다.

팀의 자동 빌드를 만들기 위해 소스 코드 제공자를 연결하는 경우, 아래 설명대로 계정을 연결하기 전에 안내에 따라 팀의 [서비스 계정을 만드세요](setup.md#service-users-for-team-autobuilds).

## GitHub 사용자 계정에 연결하기

1. Docker Hub에 로그인합니다.

2. **My Hub** > **Settings** > **Linked accounts**를 선택합니다.

3. 연결하려는 소스 제공자의 **Link provider**를 선택합니다.

    현재 GitHub 계정의 연결을 해제하고 새 GitHub 계정에 다시 연결하려면, Docker Hub를 통해 연결하기 전에 [GitHub](https://github.com/)에서 완전히 로그아웃했는지 확인하세요.

4. **Docker Hub Builder** OAuth 애플리케이션의 설정을 검토합니다.

    ![GitHub 계정에 대한 접근 권한 부여](../../../../../../docker/docker-hub/repos/manage/builds/images/authorize-builder.png.webp)

    !!! note "Note"

        GitHub 조직의 소유자라면 이 화면에서 Docker Hub에 조직 접근 권한을 부여하는 옵션이 보일 수 있습니다. 조직의 서드 파티 접근 설정을 개별적으로 편집해 Docker Hub의 접근 권한을 부여하거나 취소할 수도 있습니다. 자세한 내용은 [GitHub 조직에 대한 접근 권한 부여하기](#grant-access-to-a-github-organization)를 참고하세요.

5. **Authorize docker**를 선택해 연결을 저장합니다.

### GitHub 조직에 대한 접근 권한 부여하기

GitHub 조직의 소유자라면 조직의 저장소에 대한 Docker Hub의 접근 권한을 부여하거나 취소할 수 있습니다. GitHub 조직의 설정에 따라 조직 소유자여야 할 수도 있습니다.

이전에 조직에 특정 접근 권한을 부여하거나 취소한 적이 없다면, 사용자 계정을 연결할 때 함께 접근 권한을 부여할 수 있는 경우가 많습니다. 이 경우 아래와 같이 계정 연결 화면에서 조직 이름 옆에 **Grant access** 버튼이 나타납니다. 이 버튼이 나타나지 않으면 애플리케이션의 접근 권한을 수동으로 부여해야 합니다.

GitHub 조직에 대한 접근 권한을 Docker Hub에 수동으로 부여하는 방법은 다음과 같습니다.

1. 위의 안내에 따라 사용자 계정을 연결합니다.

2. GitHub Account 설정의 왼쪽 아래에서 **Organization settings** 섹션을 찾습니다.

3. Docker Hub에 접근 권한을 부여하려는 조직을 선택합니다.

4. **Third-party access**를 선택합니다.

    페이지에 서드 파티 애플리케이션과 그 접근 상태의 목록이 표시됩니다.

5. **Docker Hub Builder** 옆의 연필 아이콘을 선택합니다.

6. 조직 옆의 **Grant access**를 선택합니다.

### GitHub 조직에 대한 접근 권한 취소하기

조직의 GitHub 저장소에 대한 Docker Hub의 접근 권한을 취소하는 방법은 다음과 같습니다.

1. GitHub Account 설정의 왼쪽 아래에서 **Organization settings** 섹션을 찾습니다.

2. Docker Hub의 접근 권한을 취소하려는 조직을 선택합니다.

3. Organization Profile 메뉴에서 **Third-party access**를 선택합니다. 페이지에 서드 파티 애플리케이션과 그 접근 상태의 목록이 표시됩니다.

4. Docker Hub Builder 옆의 연필 아이콘을 선택합니다.

5. 다음 페이지에서 **Deny access**를 선택합니다.

### GitHub 사용자 계정 연결 해제하기

GitHub 계정에 대한 Docker Hub의 접근 권한을 취소하려면 Docker Hub와 GitHub 계정 양쪽에서 연결을 해제해야 합니다.

1. **My Hub** > **Settings** > **Linked accounts**를 선택합니다.

2. 제거하려는 소스 제공자 옆의 **Unlink provider**를 선택합니다.

3. GitHub 계정의 **Settings** 페이지로 이동합니다.

4. 왼쪽 탐색 모음에서 **Applications**를 선택합니다.

5. Docker Hub Builder 애플리케이션 오른쪽의 `...` 메뉴를 선택하고 **Revoke**를 선택합니다.

!!! note "Note"

    자동 빌드 소스로 구성된 각 저장소에는 저장소의 변경 사항을 Docker Hub에 알리는 웹훅이 있습니다. 이 웹훅은 소스 코드 제공자에 대한 접근 권한을 취소해도 자동으로 제거되지 않습니다.

## Bitbucket 사용자 계정에 연결하기

1. Docker ID를 사용해 Docker Hub에 로그인합니다.

2. **My Hub** > **Settings** > **Linked accounts**를 선택합니다.

3. 연결하려는 소스 제공자의 **Link provider**를 선택합니다.

4. 필요하다면 Bitbucket에 로그인합니다.

5. 나타나는 페이지에서 **Grant access**를 선택합니다.

### Bitbucket 사용자 계정 연결 해제하기

Bitbucket 계정에 대한 Docker Hub의 접근 권한을 영구적으로 취소하려면 Docker Hub에서 연결을 해제하고 Bitbucket 계정에서 권한 부여도 취소해야 합니다.

1. Docker Hub에 로그인합니다.

2. **My Hub** > **Settings** > **Linked accounts**를 선택합니다.

3. 제거하려는 소스 제공자 옆의 **Unlink provider**를 선택합니다.

!!! important "Important"

    Docker Hub에서 계정 연결을 해제한 후 Bitbucket 쪽에서도 권한 부여를 취소해야 합니다.

Bitbucket 계정에서 권한 부여를 취소하는 방법은 다음과 같습니다.

1. Bitbucket 계정으로 이동해 [**Bitbucket settings**](https://bitbucket.org/account/settings/app-authorizations/)로 이동합니다.

2. 나타나는 페이지에서 **OAuth**를 선택합니다.

3. Docker Hub 줄 옆의 **Revoke**를 선택합니다.

![Bitbucket 권한 부여 취소 페이지](../../../../../../docker/docker-hub/repos/manage/builds/images/bitbucket-revoke.png.webp)

!!! note "Note"

    자동 빌드 소스로 구성된 각 저장소에는 저장소의 변경 사항을 Docker Hub에 알리는 웹훅이 있습니다. 이 웹훅은 소스 코드 제공자에 대한 접근 권한을 취소해도 자동으로 제거되지 않습니다.
