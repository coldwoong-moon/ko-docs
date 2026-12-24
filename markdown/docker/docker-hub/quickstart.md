<!-- 원문: https://docs.docker.com/docker-hub/quickstart/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hub 빠른 시작

Docker Hub는 미리 빌드된 이미지와 자원의 방대한 라이브러리를 제공해 개발 워크플로를 가속하고 설정 시간을 줄입니다. Docker Hub의 미리 빌드된 이미지를 기반으로 빌드한 다음, 저장소를 사용해 팀이나 수백만 명의 다른 개발자와 직접 만든 이미지를 공유하고 배포할 수 있습니다.

이 가이드에서는 미리 빌드된 이미지를 찾아 실행하는 방법을 보여 줍니다. 그런 다음 사용자 지정 이미지를 만들고 Docker Hub를 통해 공유하는 과정을 안내합니다.

## 사전 요구 사항

- [Docker를 다운로드해 설치](https://docs.docker.com/get-docker/)합니다.
- 인증된 [Docker](https://app.docker.com/signup) 계정이 필요합니다.

## 1단계: Docker Hub 라이브러리에서 이미지 찾기

Docker Hub 자체, Docker Desktop Dashboard, CLI에서 콘텐츠를 검색할 수 있습니다.

Docker Hub에서 콘텐츠를 검색하거나 둘러보려면 다음과 같이 합니다.

=== "Docker Hub"

    1. [Docker Hub Explore 페이지](https://hub.docker.com/explore)로 이동합니다.

        **Explore** 페이지에서는 카탈로그나 카테고리별로 둘러보거나 검색을 사용해 콘텐츠를 빠르게 찾을 수 있습니다.

    2. **Categories** 아래에서 **Web servers**를 선택합니다.

        결과가 표시된 뒤 페이지 왼쪽의 필터를 사용해 결과를 더 필터링할 수 있습니다.

    3. 필터에서 **Docker Official Image**를 선택합니다.

        Trusted Content로 필터링하면 Docker와 검증된 게시 파트너가 선별한 고품질의 안전한 이미지만 볼 수 있습니다.

    4. 결과에서 **nginx** 이미지를 선택합니다.

        이미지를 선택하면 이미지 사용 방법을 자세히 알아볼 수 있는 이미지 페이지가 열립니다. 이 페이지에서 이미지를 가져오는 `docker pull` 명령도 찾을 수 있습니다.

=== "Docker Desktop"

    1. Docker Desktop Dashboard를 엽니다.
    2. **Docker Hub** 보기를 선택합니다.

        **Docker Hub** 보기에서는 카탈로그나 카테고리별로 둘러보거나 검색을 사용해 콘텐츠를 빠르게 찾을 수 있습니다.

    3. 검색 상자를 비워 두고 **Search**를 선택합니다.

        검색 상자 옆에 추가 필터가 있는 검색 결과가 표시됩니다.

    4. 검색 필터 아이콘을 선택한 다음 **Docker Official Image**와 **Web Servers**를 선택합니다.
    5. 결과에서 **nginx** 이미지를 선택합니다.

=== "CLI"

    1. 터미널 창을 엽니다.

        !!! tip "Tip"

            Docker Desktop Dashboard에는 내장 터미널이 있습니다. Dashboard 하단에서 **>_ Terminal**을 선택해 엽니다.

    2. 터미널에서 다음 명령을 실행합니다.

        ```console
        $ docker search --filter is-official=true nginx
        ```

        Docker Hub와 Docker Desktop 인터페이스와 달리 `docker search` 명령으로는 카테고리별로 둘러볼 수 없습니다. 이 명령에 대한 자세한 내용은 [docker search](https://docs.docker.com/reference/cli/docker/search/)를 참고하세요.

이제 이미지를 찾았으니 장치에서 이미지를 가져와 실행할 차례입니다.

## 2단계: Docker Hub에서 이미지를 가져와 실행하기

CLI나 Docker Desktop Dashboard를 사용해 Docker Hub의 이미지를 실행할 수 있습니다.

=== "Docker Desktop"

    1. Docker Desktop Dashboard의 **Docker Hub** 보기에서 **nginx** 이미지를 선택합니다. 자세한 내용은 [1단계: Docker Hub 라이브러리에서 이미지 찾기](#step-1-find-an-image-in-docker-hubs-library)를 참고하세요.

    2. **nginx** 화면에서 **Run**을 선택합니다.

        이미지가 장치에 없으면 Docker Hub에서 자동으로 가져옵니다. 이미지를 가져오는 데는 연결 상태에 따라 몇 초에서 몇 분이 걸릴 수 있습니다. 이미지를 가져온 뒤 Docker Desktop에 창이 나타나며 실행 옵션을 지정할 수 있습니다.

    3. **Host port** 옵션에 `8080`을 지정합니다.
    4. **Run**을 선택합니다.

        컨테이너가 시작된 뒤 컨테이너 로그가 나타납니다.

    5. **8080:80** 링크를 선택해 서버를 열거나 웹 브라우저에서 [http://localhost:8080](http://localhost:8080)을 방문합니다.

    6. Docker Desktop Dashboard에서 **Stop** 버튼을 선택해 컨테이너를 중지합니다.

=== "CLI"

    1. 터미널 창을 엽니다.

        !!! tip "Tip"

            Docker Desktop Dashboard에는 내장 터미널이 있습니다. Dashboard 하단에서 **>_ Terminal**을 선택해 엽니다.

    2. 터미널에서 다음 명령을 실행해 Nginx 이미지를 가져와 실행합니다.

        ```console
        $ docker run -p 8080:80 --rm nginx
        ```

        `docker run` 명령은 먼저 `docker pull`을 실행할 필요 없이 이미지를 자동으로 가져와 실행합니다. 이 명령과 옵션에 대해 자세히 알아보려면 [`docker run` CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/container/run/)를 참고하세요. 명령을 실행하면 다음과 비슷한 출력이 표시됩니다.

        ```console
        Unable to find image 'nginx:latest' locally
        latest: Pulling from library/nginx
        a480a496ba95: Pull complete
        f3ace1b8ce45: Pull complete
        11d6fdd0e8a7: Pull complete
        f1091da6fd5c: Pull complete
        40eea07b53d8: Pull complete
        6476794e50f4: Pull complete
        70850b3ec6b2: Pull complete
        Digest: sha256:28402db69fec7c17e179ea87882667f1e054391138f77ffaf0c3eb388efc3ffb
        Status: Downloaded newer image for nginx:latest
        /docker-entrypoint.sh: /docker-entrypoint.d/ is not empty, will attempt to perform configuration
        /docker-entrypoint.sh: Looking for shell scripts in /docker-entrypoint.d/
        /docker-entrypoint.sh: Launching /docker-entrypoint.d/10-listen-on-ipv6-by-default.sh
        10-listen-on-ipv6-by-default.sh: info: Getting the checksum of /etc/nginx/conf.d/default.conf
        10-listen-on-ipv6-by-default.sh: info: Enabled listen on IPv6 in /etc/nginx/conf.d/default.conf
        /docker-entrypoint.sh: Sourcing /docker-entrypoint.d/15-local-resolvers.envsh
        /docker-entrypoint.sh: Launching /docker-entrypoint.d/20-envsubst-on-templates.sh
        /docker-entrypoint.sh: Launching /docker-entrypoint.d/30-tune-worker-processes.sh
        /docker-entrypoint.sh: Configuration complete; ready for start up
        2024/11/07 21:43:41 [notice] 1#1: using the "epoll" event method
        2024/11/07 21:43:41 [notice] 1#1: nginx/1.27.2
        2024/11/07 21:43:41 [notice] 1#1: built by gcc 12.2.0 (Debian 12.2.0-14)
        2024/11/07 21:43:41 [notice] 1#1: OS: Linux 6.10.11-linuxkit
        2024/11/07 21:43:41 [notice] 1#1: getrlimit(RLIMIT_NOFILE): 1048576:1048576
        2024/11/07 21:43:41 [notice] 1#1: start worker processes
        2024/11/07 21:43:41 [notice] 1#1: start worker process 29
        ...
        ```

    3. [http://localhost:8080](http://localhost:8080)을 방문해 기본 Nginx 페이지를 보고 컨테이너가 실행 중인지 확인합니다.

    4. 터미널에서 <kdb>Ctrl+C</kbd>를 눌러 컨테이너를 중지합니다.

설정이나 구성 없이 웹 서버를 실행했습니다. Docker Hub는 바로 사용할 수 있는 미리 빌드된 컨테이너 이미지를 즉시 제공하므로, 소프트웨어를 수동으로 설치하거나 구성할 필요 없이 애플리케이션을 빠르게 가져와 실행할 수 있습니다. Docker Hub의 방대한 이미지 라이브러리를 사용하면 애플리케이션을 손쉽게 실험하고 배포할 수 있어 생산성이 높아지고, 새 도구를 사용해 보거나 개발 환경을 설정하거나 기존 소프트웨어를 기반으로 빌드하기가 쉬워집니다.

Docker Hub의 이미지를 확장해 특정 요구에 맞는 자체 이미지를 빠르게 빌드하고 사용자 지정할 수도 있습니다.

## 3단계: 이미지를 빌드해 Docker Hub에 푸시하기

1. 애플리케이션을 지정하는 [Dockerfile](../reference/dockerfile.md)을 만듭니다.

    ```dockerfile
    FROM nginx
    RUN echo "<h1>Hello world from Docker!</h1>" > /usr/share/nginx/html/index.html
    ```

    이 Dockerfile은 Docker Hub의 Nginx 이미지를 확장해 간단한 웹사이트를 만듭니다. 몇 줄만으로 Docker를 사용해 정적 웹사이트를 쉽게 설정하고, 사용자 지정하고, 공유할 수 있습니다.

2. 다음 명령을 실행해 이미지를 빌드합니다. `<YOUR-USERNAME>`을 Docker ID로 바꾸세요.

    ```console
    $ docker build -t <YOUR-USERNAME>/nginx-custom .
    ```

    이 명령은 이미지를 빌드하고, Docker가 Docker Hub의 어느 저장소에 푸시할지 알 수 있도록 태그를 지정합니다. 이 명령과 옵션에 대해 자세히 알아보려면 [`docker build` CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/build/)를 참고하세요. 명령을 실행하면 다음과 비슷한 출력이 표시됩니다.

    ```console
    [+] Building 0.6s (6/6) FINISHED                      docker:desktop-linux
     => [internal] load build definition from Dockerfile                  0.0s
     => => transferring dockerfile: 128B                                  0.0s
     => [internal] load metadata for docker.io/library/nginx:latest       0.0s
     => [internal] load .dockerignore                                     0.0s
     => => transferring context: 2B                                       0.0s
     => [1/2] FROM docker.io/library/nginx:latest                         0.1s
     => [2/2] RUN echo "<h1>Hello world from Docker!</h1>" > /usr/share/  0.2s
     => exporting to image                                                0.1s
     => => exporting layers                                               0.0s
     => => writing image sha256:f85ab68f4987847713e87a95c39009a5c9f4ad78  0.0s
     => => naming to docker.io/mobyismyname/nginx-custom                  0.0s
    ```

3. 다음 명령을 실행해 이미지를 테스트합니다. `<YOUR-USERNAME>`을 Docker ID로 바꾸세요.

    ```console
    $ docker run -p 8080:80 --rm <YOUR-USERNAME>/nginx-custom
    ```

4. [http://localhost:8080](http://localhost:8080)을 방문해 페이지를 봅니다. `Hello world from Docker!`가 표시됩니다.

5. 터미널에서 CTRL+C를 눌러 컨테이너를 중지합니다.

6. Docker Desktop에 로그인합니다. Docker Hub에 이미지를 푸시하려면 먼저 로그인해야 합니다.

7. 다음 명령을 실행해 이미지를 Docker Hub에 푸시합니다. `<YOUR-USERNAME>`을 Docker ID로 바꾸세요.

    ```console
    $ docker push <YOUR-USERNAME>/nginx-custom
    ```

    !!! note "Note"

        Docker Desktop이나 명령줄을 통해 Docker Hub에 로그인해야 하며, 위 단계에 따라 이미지 이름도 올바르게 지정해야 합니다.

    이 명령은 이미지를 Docker Hub에 푸시하고 저장소가 없으면 자동으로 만듭니다. 이 명령에 대해 자세히 알아보려면 [`docker push` CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/image/push/)를 참고하세요. 명령을 실행하면 다음과 비슷한 출력이 표시됩니다.

    ```console
    Using default tag: latest
    The push refers to repository [docker.io/mobyismyname/nginx-custom]
    d0e011850342: Pushed
    e4e9e9ad93c2: Mounted from library/nginx
    6ac729401225: Mounted from library/nginx
    8ce189049cb5: Mounted from library/nginx
    296af1bd2844: Mounted from library/nginx
    63d7ce983cd5: Mounted from library/nginx
    b33db0c3c3a8: Mounted from library/nginx
    98b5f35ea9d3: Mounted from library/nginx
    latest: digest: sha256:7f5223ae866e725a7f86b856c30edd3b86f60d76694df81d90b08918d8de1e3f size: 1985
    ```

    이제 저장소를 만들고 이미지를 푸시했으니 저장소를 보고 옵션을 살펴볼 차례입니다.

## 4단계: Docker Hub에서 저장소를 보고 옵션 살펴보기

Docker Hub나 Docker Desktop 인터페이스에서 Docker Hub 저장소를 볼 수 있습니다.

=== "Docker Hub"

    1. [Docker Hub](https://hub.docker.com)로 이동해 로그인합니다.

        로그인하면 **Repositories** 페이지가 표시됩니다. 그렇지 않으면 [**Repositories**](https://hub.docker.com/repositories/) 페이지로 이동하세요.

    2. **nginx-custom** 저장소를 찾아 해당 행을 선택합니다.

        저장소를 선택하면 저장소에 대한 더 많은 세부 정보와 옵션이 표시됩니다.

=== "Docker Desktop"

    1. Docker Desktop에 로그인합니다.
    2. **Images** 보기를 선택합니다.
    3. **Hub repositories** 탭을 선택합니다.

        Docker Hub 저장소 목록이 나타납니다.

    4. **nginx-custom** 저장소를 찾아 행 위에 마우스를 올린 다음 **View in Hub**를 선택합니다.

        Docker Hub가 열리고 이미지에 대한 더 많은 세부 정보를 볼 수 있습니다.

저장소가 Docker Hub에 존재하는지 확인하고 저장소의 더 많은 옵션을 알아보았습니다. 이 옵션 가운데 일부에 대해 자세히 알아보려면 다음 단계를 확인하세요.

## 다음 단계

[저장소 정보](repos/manage/information.md)를 추가해 사용자가 이미지를 찾고 사용하는 데 도움을 주세요.
