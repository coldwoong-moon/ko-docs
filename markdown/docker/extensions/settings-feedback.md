<!-- 원문: https://docs.docker.com/extensions/settings-feedback/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Extensions 설정과 피드백

!!! important "Important"

    Docker Extensions는 클래식 UI에서만 사용할 수 있습니다.

## 설정

### 확장 켜기 또는 끄기

Docker Extensions는 기본적으로 꺼져 있습니다. 설정을 변경하려면 다음과 같이 하세요.

1. **Settings**로 이동합니다.
2. **Extensions** 탭을 선택합니다.
3. **Enable Docker Extensions** 옆의 확인란을 선택하거나 선택 해제해 원하는 상태로 설정합니다.
4. 오른쪽 아래에서 **Apply**를 선택합니다.

!!! note "Note"

    [조직 소유자](../accounts/organization/manage/manage-a-team.md#what-is-an-organization-owner)라면 사용자의 확장을 끌 수 있습니다. `settings-store.json` 파일을 열고 `"extensionsEnabled"`를 `false`로 설정하세요.
    `settings-store.json` 파일의 위치는 다음과 같습니다.

    - Mac: `~/Library/Group Containers/group.com.docker/settings-store.json`
    - Windows: `C:\Users\[USERNAME]\AppData\Roaming\Docker\settings-store.json`

    [Hardened Docker Desktop](../desktop/enterprise/hardened-desktop/index.md)으로도 이 작업을 할 수 있습니다.

### Marketplace에 없는 확장 켜기 또는 끄기

Marketplace나 Extensions SDK 도구를 통해 확장을 설치할 수 있습니다. 게시된 확장만 허용하도록 선택할 수도 있습니다. 게시된 확장은 검토를 거쳐 Extensions Marketplace에 게시된 확장입니다.

1. **Settings**로 이동합니다.
2. **Extensions** 탭을 선택합니다.
3. **Allow only extensions distributed through the Docker Marketplace** 옆의 확인란을 선택하거나 선택 해제해 원하는 상태로 설정합니다.
4. 오른쪽 아래에서 **Apply**를 선택합니다.

### 확장이 만든 컨테이너 보기

기본적으로 확장이 만든 컨테이너는 Docker Desktop Dashboard와 Docker CLI의 컨테이너 목록에서 숨겨집니다. 이 컨테이너를 표시하려면 설정을 업데이트하세요.

1. **Settings**로 이동합니다.
2. **Extensions** 탭을 선택합니다.
3. **Show Docker Extensions system containers** 옆의 확인란을 선택하거나 선택 해제해 원하는 상태로 설정합니다.
4. 오른쪽 아래에서 **Apply**를 선택합니다.

!!! note "Note"

    확장을 활성화하는 것 자체는 컴퓨터 리소스(CPU / 메모리)를 사용하지 않습니다.

    각 확장의 기능과 구현에 따라 특정 확장이 컴퓨터 리소스를 사용할 수 있지만, 확장을 활성화하는 데 따르는 예약된 리소스나 사용 비용은 없습니다.

## 피드백 제출하기

전용 Slack 채널이나 GitHub를 통해 확장 작성자에게 피드백을 줄 수 있습니다. 특정 확장에 대한 피드백을 제출하려면 다음과 같이 하세요.

1. Docker Desktop Dashboard로 이동해 **Manage** 탭을 선택합니다.
    설치한 확장 목록이 표시됩니다.
2. 피드백을 제공하려는 확장을 선택합니다.
3. 확장 설명의 맨 아래로 스크롤한 다음, 확장에 따라 다음 중 하나를 선택합니다.

    - Support
    - Slack
    - Issues. 피드백을 제출할 수 있는 Docker Desktop 외부 페이지로 이동합니다.

확장에서 피드백을 줄 방법을 제공하지 않는다면 Docker에 문의하세요. 피드백을 대신 전달해 드립니다. 피드백을 제공하려면 **Extensions Marketplace** 오른쪽의 **Give feedback**을 선택하세요.
