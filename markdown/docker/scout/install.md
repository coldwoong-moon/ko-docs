<!-- 원문: https://docs.docker.com/scout/install/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout 설치

Docker Scout CLI 플러그인은 Docker Desktop에 미리 설치되어 있습니다.

Docker Desktop 없이 Docker Engine을 실행한다면 Docker Scout가 미리 설치되어 있지 않지만, 독립 실행형 바이너리로 설치할 수 있습니다.

## 설치 스크립트

플러그인의 최신 버전을 설치하려면 다음 명령을 실행하세요.

```console
$ curl -fsSL https://raw.githubusercontent.com/docker/scout-cli/main/install.sh -o install-scout.sh
$ sh install-scout.sh
```

!!! note "Note"

    인터넷에서 다운로드한 스크립트는 로컬에서 실행하기 전에 항상 내용을 살펴보세요. 설치하기 전에 이 편의 스크립트의 잠재적 위험과 제한 사항을 숙지하세요.

## 수동 설치

=== "Linux"

    1. [릴리스 페이지](https://github.com/docker/scout-cli/releases)에서 최신 릴리스를 다운로드합니다.
    2. `$HOME/.docker` 아래에 `scout`라는 하위 디렉터리를 생성합니다.

        ```console
        $ mkdir -p $HOME/.docker/scout
        ```

    3. 아카이브의 압축을 풀고 `docker-scout` 바이너리를 `$HOME/.docker/scout` 디렉터리로 옮깁니다.
    4. 바이너리를 실행 가능하게 만듭니다: `chmod +x $HOME/.docker/scout/docker-scout`.
    5. `scout` 하위 디렉터리를 `.docker/config.json`에 플러그인 디렉터리로 추가합니다.

        ```json
        {
          "cliPluginsExtraDirs": [
            "/home/<USER>/.docker/scout"
          ]
        }
        ```

        `<USER>`를 시스템의 사용자 이름으로 바꾸세요.

        !!! note "Note"

            `cliPluginsExtraDirs`의 경로는 절대 경로여야 합니다.

=== "macOS"

    1. [릴리스 페이지](https://github.com/docker/scout-cli/releases)에서 최신 릴리스를 다운로드합니다.
    2. `$HOME/.docker` 아래에 `scout`라는 하위 디렉터리를 생성합니다.

        ```console
        $ mkdir -p $HOME/.docker/scout
        ```

    3. 아카이브의 압축을 풀고 `docker-scout` 바이너리를 `$HOME/.docker/scout` 디렉터리로 옮깁니다.
    4. 바이너리를 실행 가능하게 만듭니다.

        ```console
        $ chmod +x $HOME/.docker/scout/docker-scout
        ```

    5. macOS에서 바이너리를 실행할 수 있도록 승인합니다.

        ```console
        xattr -d com.apple.quarantine $HOME/.docker/scout/docker-scout
        ```

    6. `scout` 하위 디렉터리를 `.docker/config.json`에 플러그인 디렉터리로 추가합니다.

        ```json
        {
          "cliPluginsExtraDirs": [
            "/Users/<USER>/.docker/scout"
          ]
        }
        ```

        `<USER>`를 시스템의 사용자 이름으로 바꾸세요.

        !!! note "Note"

            `cliPluginsExtraDirs`의 경로는 절대 경로여야 합니다.

=== "Windows"

    1. [릴리스 페이지](https://github.com/docker/scout-cli/releases)에서 최신 릴리스를 다운로드합니다.
    2. `%USERPROFILE%/.docker` 아래에 `scout`라는 하위 디렉터리를 생성합니다.

        ```console
        % mkdir %USERPROFILE%\.docker\scout
        ```

    3. 아카이브의 압축을 풀고 `docker-scout.exe` 바이너리를 `%USERPROFILE%\.docker\scout` 디렉터리로 옮깁니다.
    4. `scout` 하위 디렉터리를 `.docker\config.json`에 플러그인 디렉터리로 추가합니다.

        ```json
        {
          "cliPluginsExtraDirs": [
            "C:\Users\<USER>\.docker\scout"
          ]
        }
        ```

        `<USER>`를 시스템의 사용자 이름으로 바꾸세요.

        !!! note "Note"

            `cliPluginsExtraDirs`의 경로는 절대 경로여야 합니다.

## 컨테이너 이미지

Docker Scout CLI 플러그인은 [컨테이너 이미지](https://hub.docker.com/r/docker/scout-cli)로도 제공됩니다. `docker/scout-cli`를 사용하면 호스트에 CLI 플러그인을 설치하지 않고도 `docker scout` 명령을 실행할 수 있습니다.

```console
$ docker run -it \
  -e DOCKER_SCOUT_HUB_USER=<your Docker Hub user name> \
  -e DOCKER_SCOUT_HUB_PASSWORD=<your Docker Hub PAT>  \
  docker/scout-cli <command>
```

## GitHub Action

Docker Scout CLI 플러그인은 [GitHub 액션](https://github.com/docker/scout-action)으로도 제공됩니다. GitHub 워크플로에서 사용하면 푸시할 때마다 자동으로 이미지를 분석하고 정책 준수 여부를 평가할 수 있습니다.

Docker Scout는 Jenkins, GitLab, Azure DevOps 등 더 많은 CI/CD 도구와도 통합됩니다. Docker Scout에서 사용할 수 있는 [통합](integrations/index.md)에 대해 자세히 알아보세요.
