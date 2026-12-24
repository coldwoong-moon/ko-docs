<!-- 원문: https://docs.docker.com/desktop/enterprise/enterprise-deployment/use-intune/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Intune으로 배포하기

**대상:** 관리자

Microsoft Intune을 사용하여 Windows 및 macOS 디바이스에 Docker Desktop을 배포하는 방법을 알아봅니다. 앱 생성, 설치 프로그램 구성, 사용자나 디바이스에 할당하는 방법을 다룹니다.

=== "Windows"

    1. Intune 관리 센터에 로그인합니다.
    2. 새 앱을 추가합니다. **Apps**, **Windows**, **Add**를 차례로 선택합니다.
    3. 앱 유형으로 **Windows app (Win32)** 항목을 선택합니다.
    4. `intunewin` 패키지를 선택합니다.
    5. 설명, 게시자, 앱 버전 등 필요한 세부 정보를 입력하고 **Next**를 선택합니다.
    6. 선택 사항: **Program** 탭에서 필요에 맞게 **Install command** 필드를 업데이트할 수 있습니다. 이 필드에는 `msiexec /i "DockerDesktop.msi" /qn`이 미리 입력되어 있습니다. 변경할 수 있는 내용의 예는 [일반적인 설치 시나리오](msi-install-and-configure.md)를 참고하세요.

        !!! tip "Tip"

            설치가 성공하면 머신을 재부팅하도록 Intune 배포를 구성하는 것이 좋습니다.

            Docker Desktop 설치 프로그램이 선택한 엔진에 따라 Windows 기능을 설치하고 `docker-users` 로컬 그룹의 구성원도 업데이트하기 때문입니다.

            반환 코드에 따라 동작을 결정하도록 Intune을 설정하고 반환 코드 `3010`을 감시하게 할 수도 있습니다. 반환 코드 3010은 설치에 성공했지만 재부팅이 필요하다는 뜻입니다.

    7. 나머지 탭을 완료한 다음 앱을 검토하고 만듭니다.

=== "Mac"

    먼저 패키지를 업로드합니다.

    1. Intune 관리 센터에 로그인합니다.
    2. 새 앱을 추가합니다. **Apps**, **macOS**, **Add**를 차례로 선택합니다.
    3. **Line-of-business app**을 선택한 다음 **Select**를 선택합니다.
    4. `Docker.pkg` 파일을 업로드하고 필요한 세부 정보를 입력합니다.

    다음으로 앱을 할당합니다.

    1. 앱이 추가되면 Intune에서 **Assignments**로 이동합니다.
    2. **Add group**을 선택하고 앱을 할당할 사용자 또는 디바이스 그룹을 선택합니다.
    3. **Save**를 선택합니다.

## 추가 자료

- [FAQ를 살펴보세요](faq.md).
- 사용자에게 [로그인을 강제](../enforce-sign-in/index.md)하는 방법을 알아보세요.
