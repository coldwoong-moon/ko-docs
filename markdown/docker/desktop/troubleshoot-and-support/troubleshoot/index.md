<!-- 원문: https://docs.docker.com/desktop/troubleshoot-and-support/troubleshoot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 문제 해결

이 페이지에는 Docker Desktop을 진단하고 문제를 해결하는 방법과 로그를 확인하는 방법에 대한 정보가 있습니다.

## 문제 해결 메뉴

**Troubleshoot**로 이동하려면 다음 중 하나를 수행합니다.

- Docker 메뉴를 선택한 다음 **Troubleshoot**를 선택합니다.
- 버전 4.103.0 이상에서 사용할 수 있는 새 UI에서는 Docker Desktop Dashboard의 왼쪽 사이드바에서 **Troubleshoot**를 선택합니다.
- 클래식 UI에서는 Docker Desktop Dashboard의 오른쪽 상단 모서리 근처에 있는 **물음표** 아이콘을 선택합니다.

**Troubleshoot** 메뉴에는 다음 옵션이 있습니다.

- **Restart Docker Desktop**

- **Clean up data**. 디스크 이미지를 재설정하면 모든 설정은 유지되지만 머신에 로컬로 있는 모든 Docker 컨테이너와 이미지가 삭제됩니다.

- **Reset to factory defaults**: Docker Desktop의 모든 옵션을 Docker Desktop을 처음
    설치했을 때와 같은 초기 상태로 재설정하려면 이 옵션을 선택합니다.

클래식 UI에는 다음 옵션도 있습니다.

- **Reset Kubernetes cluster**. 모든 스택과 Kubernetes 리소스를 삭제합니다.
- **Support**에 문의합니다.
- Mac 사용자: 시스템에서 Docker Desktop을 제거(**Uninstall**)합니다.

## 진단

!!! note "Note"

    진단 정보를 수집하는 데 몇 분이 걸릴 수 있습니다. 진단 정보를 수집하는 동안 Docker Desktop을 닫지 마세요.

### 앱에서 진단하기

=== "New UI"

    1. **Troubleshoot**에서 **Gather diagnostics**를 선택합니다. 그러면 팝업 창이 열리고 진단 프로세스가 시작됩니다.
    2. 진단 정보 수집이 완료되면 **Submit to Docker**를 선택하여 Docker에 업로드하고 진단 ID를 받습니다. 보내기 전에 **View report**를 선택하여 번들의 내용을 확인할 수 있습니다.
    3. 진단 정보가 업로드되면 Docker Desktop이 진단 ID를 출력합니다. 이 ID를 복사합니다.
    4. 진단 ID를 사용하여 도움을 받습니다.

        - Docker 구독이 있고 로그인되어 있다면 Dashboard의 왼쪽 하단 모서리에서 프로필을 선택한 다음 **Support**를 선택합니다. 그러면 Docker Desktop 지원 양식이 열립니다. 필요한 정보를 입력하고 3단계에서 복사한 ID를 **Diagnostics ID field**에 추가합니다. 그런 다음 **Submit**을 선택하여 Docker Desktop 지원을 요청합니다.
        - Docker 구독이 없다면 **Report a Bug**를 선택하여 GitHub에 새 Docker Desktop 이슈를 엽니다. 필요한 정보를 작성하고 3단계에서 복사한 진단 ID를 반드시 추가하세요.

=== "Classic UI"

    1. **Troubleshoot**에서 **Get support**를 선택합니다. 그러면 앱 내 Support 페이지가 열리고 진단 정보 수집이 시작됩니다.
    2. 진단 정보 수집이 완료되면 **Upload to get a Diagnostic ID**를 선택합니다.
    3. 진단 정보가 업로드되면 Docker Desktop이 진단 ID를 출력합니다. 이 ID를 복사합니다.
    4. 진단 ID를 사용하여 도움을 받습니다.

        - Docker 구독이 있고 로그인되어 있다면 **Contact support**를 선택합니다. 그러면 Docker Desktop 지원 양식이 열립니다. 필요한 정보를 입력하고 3단계에서 복사한 ID를 **Diagnostics ID field**에 추가합니다. 그런 다음 **Submit**을 선택하여 Docker Desktop 지원을 요청합니다.
        - Docker 구독이 없다면 **Report a Bug**를 선택하여 GitHub에 새 Docker Desktop 이슈를 엽니다. 필요한 정보를 작성하고 3단계에서 복사한 진단 ID를 반드시 추가하세요.

### 오류 메시지에서 진단하기

1. 오류 메시지가 나타나면 **Gather diagnostics**를 선택합니다. 진단 정보를 수집하는 데 몇 분이 걸릴 수 있습니다. 진단 정보를 수집하는 동안 Docker Desktop을 닫지 마세요.
2. 진단 정보가 업로드되면 Docker Desktop이 진단 ID를 출력합니다. 이 ID를 복사합니다.
3. 진단 ID를 사용하여 도움을 받습니다.

    - Docker 구독이 있고 로그인되어 있다면 **Contact support**를 선택합니다. 그러면 Docker Desktop 지원 양식이 열립니다. 필요한 정보를 입력하고 3단계에서 복사한 ID를 **Diagnostics ID field**에 추가합니다. 그런 다음 **Submit**을 선택하여 Docker Desktop 지원을 요청합니다.
    - Docker 구독이 없다면 [GitHub에 새 Docker Desktop 이슈](https://github.com/docker/desktop-feedback)를 열 수 있습니다. 필요한 정보를 작성하고 2단계에서 출력된 진단 ID를 반드시 추가하세요.

### 터미널에서 진단하기

Docker Desktop Dashboard를 시작할 수 없는 경우처럼 진단을 직접 실행하는 것이 유용할 때가 있습니다.

[`docker desktop diagnose`](../../features/desktop-cli.md) 명령을 실행하여 진단 정보를 만들고 업로드합니다.

```console
$ docker desktop diagnose --upload
```

진단 정보를 수집하는 데 몇 분이 걸릴 수 있습니다. 터미널을 닫기 전에 프로세스가 완료될 때까지 기다리세요.

진단이 끝나면 터미널에 진단 ID와 진단 파일의 경로가 표시됩니다. 진단 ID는 사용자 ID와 타임스탬프로 구성됩니다. 예를 들면 `BE9AFAAF-F68B-41D0-9D12-84760E6B8740/20190905152051`입니다.

또는 `com.docker.diagnose` 도구를 사용할 수 있습니다.

=== "Windows"

    1. `com.docker.diagnose` 도구를 찾습니다.

        ```console
        # For all-user installations
        $ C:\Program Files\Docker\Docker\resources\com.docker.diagnose.exe

        # For per-user installations
        $ %LOCALAPPDATA%\Programs\DockerDesktop\resources\com.docker.diagnose.exe
        ```

    2. 진단 ID를 만들고 업로드합니다. PowerShell에서 다음을 실행합니다.

        ```console
        # For all-user installations
        $ & "C:\Program Files\Docker\Docker\resources\com.docker.diagnose.exe" gather -upload

        # For per-user installations
        $ & %LOCALAPPDATA%\Programs\DockerDesktop\resources\com.docker.diagnose.exe" gather -upload
        ```

    진단이 끝나면 터미널에 진단 ID와 진단 파일의 경로가 표시됩니다. 진단 ID는 사용자 ID와 타임스탬프로 구성됩니다. 예를 들면 `BE9AFAAF-F68B-41D0-9D12-84760E6B8740/20190905152051`입니다.

=== "Mac"

    1. `com.docker.diagnose` 도구를 찾습니다.

        ```console
        $ /Applications/Docker.app/Contents/MacOS/com.docker.diagnose
        ```

    2. 진단 ID를 만들고 업로드합니다. 다음을 실행합니다.

        ```console
        $ /Applications/Docker.app/Contents/MacOS/com.docker.diagnose gather -upload
        ```

    진단이 끝나면 터미널에 진단 ID와 진단 파일의 경로가 표시됩니다. 진단 ID는 사용자 ID와 타임스탬프로 구성됩니다. 예를 들면 `BE9AFAAF-F68B-41D0-9D12-84760E6B8740/20190905152051`입니다.

=== "Linux"

    1. `com.docker.diagnose` 도구를 찾습니다.

        ```console
        $ /opt/docker-desktop/bin/com.docker.diagnose
        ```

    2. 진단 ID를 만들고 업로드합니다. 다음을 실행합니다.

        ```console
        $ /opt/docker-desktop/bin/com.docker.diagnose gather -upload
        ```

    진단이 끝나면 터미널에 진단 ID와 진단 파일의 경로가 표시됩니다. 진단 ID는 사용자 ID와 타임스탬프로 구성됩니다. 예를 들면 `BE9AFAAF-F68B-41D0-9D12-84760E6B8740/20190905152051`입니다.

진단 파일의 내용을 보려면 다음과 같이 합니다.

=== "Windows"

    1. 파일의 압축을 풉니다. PowerShell에서 진단 파일의 경로를 복사하여 다음 명령에 붙여 넣은 다음 실행합니다. 다음 예와 유사해야 합니다.

        ```powershell
        $ Expand-Archive -LiteralPath "C:\Users\testUser\AppData\Local\Temp\5DE9978A-3848-429E-8776-950FC869186F\20230607101602.zip" -DestinationPath "C:\Users\testuser\AppData\Local\Temp\5DE9978A-3848-429E-8776-950FC869186F\20230607101602"
        ```

    2. 선호하는 텍스트 편집기에서 파일을 엽니다. 다음을 실행합니다.

        ```powershell
        $ code <path-to-file>
        ```

=== "Mac"

    다음을 실행합니다.

    ```console
    $ open /tmp/<your-diagnostics-ID>.zip
    ```

=== "Linux"

    다음을 실행합니다.

    ```console
    $ unzip –l /tmp/<your-diagnostics-ID>.zip
    ```

#### 진단 ID를 사용하여 도움받기

Docker 구독이 있다면 [지원팀에 문의](https://app.docker.com/support/contact)하세요. 필요한 정보를 입력하고 진단 ID를 추가하세요.

Docker 구독이 없다면 [GitHub](https://github.com/docker/desktop-feedback)에 이슈를 만드세요.

## 로그 확인하기

진단 옵션을 사용하여 로그를 제출하는 것 외에도 직접 로그를 살펴볼 수 있습니다.

Docker Desktop 로그에 접근하려면 다음을 실행합니다.

```console
$ docker desktop diagnose
```

## Docker 데몬 로그 보기

Docker 데몬 로그를 보는 방법을 알아보려면 [데몬 로그 읽기](../../../engine/daemon/logs.md) 섹션을 참고하세요.

## 추가 자료

- 구체적인 [문제 해결 주제](topics.md)를 확인하세요.
- [Docker 제품에 대한 지원 받기](../../../support/index.md)
