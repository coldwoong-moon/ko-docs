<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/installation/windows/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Windows에 Grafana 설치하기

다음 동영상은 이 문서에 설명된 대로 Windows 독립 실행형 설치 프로그램을 사용하여 Grafana를 설치하는 방법을 보여 줍니다.

[동영상](https://www.youtube.com/watch?v=js2bZijbhJM)

Windows 설치 프로그램이나 독립 실행형 Windows 바이너리 파일을 사용하여 Grafana를 설치합니다.

1. [Grafana 다운로드 페이지](https://grafana.com/grafana/download)로 이동합니다.
1. 설치하려는 Grafana 버전을 선택합니다.
    - 기본적으로 최신 Grafana 버전이 선택됩니다.
    - **Version** 필드에는 태그가 지정된 릴리스만 표시됩니다. 나이틀리 빌드를 설치하려면 **Nightly Builds**를 클릭한 다음 버전을 선택합니다.
1. **Edition**을 선택합니다.
    - **Enterprise:** 권장 버전입니다. 기능은 오픈 소스 버전과 동일하지만, 원하는 경우 라이선스로 잠금 해제할 수 있는 기능이 포함되어 있습니다.
    - **Open Source:** 이 버전은 기능이 Enterprise 버전과 동일하지만, Enterprise 기능을 원하면 Enterprise 버전을 다운로드해야 합니다.
1. **Windows**를 클릭합니다.
1. Windows 설치 프로그램을 사용하려면 다음 단계를 완료하세요.

    a. **Download the installer**를 클릭합니다.

    b. 설치 프로그램을 열고 실행합니다.

1. 독립 실행형 Windows 바이너리를 설치하려면 다음 단계를 완료하세요.

    a. **Download the zip file**을 클릭합니다.

    b. 다운로드한 파일을 마우스 오른쪽 버튼으로 클릭하고 **Properties**를 선택한 다음 `unblock` 확인란을 선택하고 `OK`를 클릭합니다.

    c. ZIP 파일의 압축을 원하는 폴더에 풉니다.

`bin` 디렉터리에 있는 `grafana-server.exe`를 가급적 명령줄에서 실행하여 Grafana를 시작합니다. Grafana를 Windows 서비스로 실행하려면
[NSSM](https://nssm.cc/)을 다운로드합니다. 이 도구를 사용하면 Grafana를 Windows 서비스로 매우 쉽게 추가할 수 있습니다.

1. Grafana를 실행하려면 브라우저를 열고 Grafana 포트(http://localhost:3000/ 이 기본값)로 이동한 다음 [시작하기](../../../fundamentals/getting-started/first-dashboards/index.md)의 방법을 따릅니다.

    > **참고:** 기본 Grafana 포트는 `3000`입니다. 이 포트에는 Windows에서 추가 권한이 필요할 수 있습니다. 기본 포트에 나타나지 않으면 포트 번호를 변경할 수 있습니다.

1. 포트를 변경하려면 다음 단계를 수행합니다.

    a. `conf` 디렉터리를 열고 `sample.ini`를 `custom.ini`로 복사합니다.

    > **참고:** `defaults.ini`가 아니라 `custom.ini`를 편집해야 합니다.

    b. `custom.ini`를 편집하고 `http_port` 설정 옵션의 주석 처리를 해제합니다.

    `;`은 ini 파일의 주석 문자입니다.

    c. 포트를 `8080`이나 비슷한 값으로 변경합니다.

    포트 `8080`에는 추가 Windows 권한이 필요하지 않습니다.

## 다음 단계

- [Grafana 서버 시작하기](../../start-restart-grafana.md)
