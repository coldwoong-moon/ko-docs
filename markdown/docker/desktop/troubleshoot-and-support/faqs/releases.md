<!-- 원문: https://docs.docker.com/desktop/troubleshoot-and-support/faqs/releases/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 릴리스 FAQ

### 새 릴리스는 얼마나 자주 나오나요?

더 빨리 릴리스해야 하는 중요한 수정 사항이 있는 경우를 제외하고 새 릴리스는 매주 제공됩니다.

**Software updates** 탭의 **Automatically check for updates** 설정은 기본적으로 켜져 있습니다. 따라서 새 버전을 사용할 수 있게 되면 Docker 메뉴에 알림이 표시되고 Docker Desktop Dashboard에 알림 배지가 표시됩니다.

Mac과 Windows에서는 **Always download updates** 확인란을 선택하여 Docker Desktop이 백그라운드에서 새 업데이트를 자동으로 다운로드하게 할 수도 있습니다.

새 버전이 며칠에 걸쳐 점진적으로 배포되는 경우도 있습니다. 따라서 기다리면 곧 나타납니다. 또는 Docker 메뉴에서 **Check for updates**를 선택하여 최신 버전을 즉시 받을 수 있습니다.

### 조직의 모든 사용자가 같은 버전을 사용하도록 하려면 어떻게 하나요?

이는 IT 관리자의 엔드포인트 관리 소프트웨어를 통해 관리합니다.

### 어떤 Docker Desktop 버전이 지원되나요?

!!! important "Important"

    최신 릴리스로부터 6개월이 넘은 Docker Desktop 버전은 다운로드할 수 없습니다. 이전 릴리스 노트는 [문서 저장소](https://github.com/docker/docs/tree/main/content/manuals/desktop/previous-versions)에서 볼 수 있습니다.

Docker 지원의 범위는 다음과 같습니다.

- Docker Business: 최신 버전보다 최대 6개월 오래된 버전까지.
    수정 사항은 최신 버전에만 적용됩니다.
- Docker Pro 및 Team: 최신 버전만.

자세한 내용은 [지원되는 버전](../../../support/index.md#supported-versions)을 참고하세요.

Docker는 최신 Docker Desktop 릴리스를 실행할 것을 권장합니다. 최신 버전과 다운로드 링크는 [릴리스 노트](https://docs.docker.com/desktop/release-notes/)를 참고하세요.

### 이전 버전을 설치하려면 어떻게 하나요?

설치 프로그램은 [6개월 다운로드 기간](#which-docker-desktop-versions-are-supported) 내의 것으로 제한됩니다.
[릴리스 노트](https://docs.docker.com/desktop/release-notes/)에 아직 **Download Docker Desktop** 링크가 포함되어 있는 버전을 선택하세요.

설치 명령은 버전 번호를 받지 않습니다. 해당 릴리스의 설치 프로그램을 다운로드하여 버전을 선택한 다음 운영 체제에 맞는 설치 단계를 실행하세요.

1. [릴리스 노트](https://docs.docker.com/desktop/release-notes/)를 엽니다.
1. 원하는 버전으로 이동합니다. 버전 제목과 날짜 아래에서 Windows, Mac, Linux용 링크가
    있는 **Download Docker Desktop** 섹션을
    찾습니다.
1. 해당 섹션이 없다면 Docker가 문서에서 그 항목의 설치 프로그램을 제공하지 않는
    것입니다. **Download Docker Desktop**이 포함된 다른 버전을
    선택하세요.
1. 플랫폼에 맞는 설치 프로그램을 다운로드합니다.
1. 더 최신 버전의 Docker Desktop이 이미 설치되어 있다면
    이전 버전을 설치하기 전에
    [제거](../../uninstall.md)합니다.
1. 다운로드한 버전을 설치합니다.

    - [Windows에 Docker Desktop 설치하기](../../setup/install/windows-install.md)
    - [Mac에 Docker Desktop 설치하기](../../setup/install/mac-install.md)
    - [Linux에 Docker Desktop 설치하기](../../setup/install/linux/index.md)

### 403 다운로드 오류가 발생하는 이유는 무엇인가요?

`403 Forbidden` 응답은 해당 빌드의 설치 프로그램을 다운로드할 수 없다는 의미입니다. 이는 보통 빌드가 [6개월 다운로드 기간](#which-docker-desktop-versions-are-supported)을 벗어났다는 뜻입니다.
브라우저, 패키지 관리자 또는 다른 다운로드 도구 중 무엇을 사용하든 Windows, Mac, Linux 모두에 적용됩니다. 실패는 설치 명령을 실행할 때가 아니라 설치 프로그램을 가져올 때 발생합니다.

[릴리스 노트](https://docs.docker.com/desktop/release-notes/)에 **Download Docker Desktop** 섹션이 포함된 버전을 다운로드하세요.
