<!-- 원문: https://docs.docker.com/desktop/enterprise/enterprise-deployment/pkg-install-and-configure/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# PKG 설치 프로그램

**구독:** Business<br>
**대상:** 관리자

PKG 패키지는 다양한 MDM(모바일 디바이스 관리) 솔루션을 지원하므로 대량 설치에 이상적이며, 개별 사용자가 수동으로 설정할 필요가 없습니다. IT 관리자는 이 패키지를 사용하여 표준화된 정책 기반의 Docker Desktop 설치를 보장하고, 조직 전체의 효율성과 소프트웨어 관리를 개선할 수 있습니다.

## 대화형으로 설치하기

1. [Docker Home](http://app.docker.com)에서 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Deploy**를 선택합니다.
1. **macOS** 탭에서 **Download PKG installer** 버튼을 선택합니다.
1. 다운로드가 완료되면 `Docker.pkg`를 두 번 클릭하여 설치 프로그램을 실행합니다.
1. 설치 마법사의 안내에 따라 설치 프로그램에 권한을 부여하고 설치를 진행합니다.

    - **Introduction**: **Continue**를 선택합니다.
    - **License**: 라이선스 계약을 검토하고 **Agree**를 선택합니다.
    - **Destination Select**: 이 단계는 선택 사항입니다. 기본 설치 대상(보통 `Macintosh HD`)을 유지하는 것이 좋습니다. **Continue**를 선택합니다.
    - **Installation Type**: **Install**을 선택합니다.
    - **Installation**: 관리자 암호나 Touch ID로 인증합니다.
    - **Summary**: 설치가 완료되면 **Close**를 선택합니다.

!!! note "Note"

    PKG로 Docker Desktop을 설치하면 앱 내 업데이트가 자동으로 비활성화됩니다. 이를 통해 조직은 버전 일관성을 유지하고 승인되지 않은 업데이트를 방지할 수 있습니다. `.dmg` 설치 프로그램으로 설치한 Docker Desktop에서는 앱 내 업데이트가 계속 지원됩니다.

    업데이트를 사용할 수 있으면 Docker Desktop이 알려 줍니다. Docker Desktop을 업데이트하려면 Docker Home에서 최신 설치 프로그램을 다운로드하세요. **Deploy** 페이지로 이동하면 됩니다.

    새 릴리스에 대한 최신 정보는 [릴리스 노트](https://docs.docker.com/desktop/release-notes/) 페이지를 확인하세요.

## 명령줄에서 설치하기

1. [Docker Home](http://app.docker.com)에서 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Deploy**를 선택합니다.
1. **macOS** 탭에서 **Download PKG installer** 버튼을 선택합니다.
1. 터미널에서 다음 명령을 실행합니다.

    ```console
    $ sudo installer -pkg "/path/to/Docker.pkg" -target /Applications
    ```

## 추가 자료

- [Intune](use-intune.md) 또는 [Jamf Pro](use-jamf-pro.md)를 사용하여 Mac용 Docker Desktop을 배포하는 방법을 확인하세요.
- 사용자에게 [로그인을 강제](../enforce-sign-in/methods.md#mac-plist-file-method)하는 방법을 살펴보세요.
