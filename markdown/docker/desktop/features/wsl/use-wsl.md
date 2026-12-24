<!-- 원문: https://docs.docker.com/desktop/features/wsl/use-wsl/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Windows에서 WSL 2를 사용하여 Docker Desktop으로 개발하기

다음 섹션에서는 Docker와 WSL 2를 사용하여 애플리케이션 개발을 시작하는 방법을 설명합니다.

최상의 개발 경험을 위해 코드를 기본 Linux 배포판 안에 저장하세요. Docker Desktop에서 WSL 2 기능을 켜고 나면 Linux 배포판 안에서 코드 작업을 시작할 수 있으며, 이상적으로는 IDE를 Windows에 그대로 둘 수 있습니다. [VS Code](https://code.visualstudio.com/download)를 사용한다면 이 워크플로는 간단합니다.

## Docker와 WSL 2로 개발하기

시작하기 전에 Docker Desktop의 **Settings** > **VM resources**에서 WSL 2 통합을 활성화했는지 확인하세요.

1. VS Code를 열고 [WSL](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-wsl) 확장을 설치합니다. 이 확장을 사용하면 IDE 클라이언트를 Windows에 둔 채 Linux 배포판의 원격 서버에서 작업할 수 있습니다.
2. 터미널을 열고 다음을 입력합니다.

    ```console
    $ wsl
    ```

3. 프로젝트 디렉터리로 이동한 다음 다음을 입력합니다.

    ```console
    $ code .
    ```

    그러면 기본 Linux 배포판에 원격으로 연결된 새 VS Code 창이 열리며, 화면 하단 모서리에서 연결을 확인할 수 있습니다.

또는 **Start** 메뉴에서 기본 Linux 배포판을 열고 프로젝트 디렉터리로 이동한 다음 `code .`을 실행할 수도 있습니다.
