<!-- 원문: https://github.com/docker/docs/blob/445b3c4fbb0c103749f699fa2e1a3eda2da7e1c6/content/get-started/workshop/02_our_app.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 애플리케이션 컨테이너화하기

이 가이드의 나머지 부분에서는 Node.js에서 실행되는 간단한 할 일 목록 관리자를 다룹니다. Node.js에 익숙하지 않아도 걱정하지 마세요. 이 가이드에는 JavaScript 경험이 필요하지 않습니다.

## 사전 요구 사항

- [Docker Desktop](../get-docker.md) 최신 버전을 설치했습니다.
- [Git 클라이언트](https://git-scm.com/downloads)를 설치했습니다.
- 파일을 편집할 IDE나 텍스트 편집기가 있습니다. Docker는 [Visual Studio Code](https://code.visualstudio.com/) 사용을 권장합니다.

## 앱 가져오기

애플리케이션을 실행하려면 먼저 애플리케이션 소스 코드를 머신으로 가져와야 합니다.

1. 다음 명령으로 [getting-started-app 저장소](https://github.com/docker/getting-started-app/tree/main)를 복제합니다.

    ```console
    $ git clone https://github.com/docker/getting-started-app.git
    ```

2. 복제한 저장소의 내용을 확인합니다. 다음 파일과 하위 디렉터리가 보여야 합니다.

    ```text
    ├── getting-started-app/
    │ ├── .dockerignore
    │ ├── package.json
    │ ├── package-lock.json   
    │ ├── README.md
    │ ├── spec/
    │ ├── src/
    ```

## 앱의 이미지 빌드하기

이미지를 빌드하려면 Dockerfile을 사용해야 합니다. Dockerfile은 지침 스크립트를 담은, 파일 확장자가 없는 텍스트 기반 파일입니다. Docker는 이 스크립트를 사용해 컨테이너 이미지를 빌드합니다.

1. `package.json` 파일과 같은 위치인 `getting-started-app` 디렉터리에 다음 내용으로 `Dockerfile`이라는 파일을 만듭니다.

    ```dockerfile
    # syntax=docker/dockerfile:1

    FROM node:24-alpine
    WORKDIR /app
    COPY . .
    RUN npm install --omit=dev
    CMD ["node", "src/index.js"]
    EXPOSE 3000
    ```

    이 Dockerfile은 다음과 같은 일을 합니다.

    - Node.js가 미리 설치된 가벼운 Linux 이미지인 `node:24-alpine`을 베이스 이미지로 사용합니다.
    - `/app`을 작업 디렉터리로 설정합니다.
    - 소스 코드를 이미지로 복사합니다.
    - 필요한 의존성을 설치합니다.
    - 애플리케이션을 시작하는 명령을 지정합니다.
    - 앱이 포트 3000에서 수신한다는 것을 기록합니다.

2. 다음 명령으로 이미지를 빌드합니다.

    터미널에서 현재 위치가 `getting-started-app` 디렉터리인지 확인합니다. `/path/to/getting-started-app`을 `getting-started-app` 디렉터리의 경로로 바꿉니다.

    ```console
    $ cd /path/to/getting-started-app
    ```

    이미지를 빌드합니다.

    ```console
    $ docker build -t getting-started .
    ```

    `docker build` 명령은 Dockerfile을 사용해 새 이미지를 빌드합니다. Docker가 많은 "레이어"를 내려받는 것을 알아챘을 수 있습니다. 빌더에게 `node:24-alpine` 이미지에서 시작하라고 지시했기 때문입니다. 머신에 그 이미지가 없었으므로 Docker가 이미지를 내려받아야 했습니다.

    Docker가 이미지를 내려받은 뒤 Dockerfile의 지시어가 애플리케이션을 복사하고 `npm`으로 애플리케이션의 의존성을 설치했습니다.

    마지막으로 `-t` 플래그는 이미지에 태그를 붙입니다. 최종 이미지에 붙이는 사람이 읽을 수 있는 이름이라고 생각하면 됩니다. 이미지 이름을 `getting-started`로 지정했으므로 컨테이너를 실행할 때 이 이름으로 이미지를 가리킬 수 있습니다.

    `docker build` 명령 끝의 `.`는 Docker가 현재 디렉터리에서 `Dockerfile`을 찾게 합니다.

## 앱 컨테이너 시작하기

이제 이미지가 있으니 `docker run` 명령으로 컨테이너에서 애플리케이션을 실행할 수 있습니다.

1. `docker run` 명령에 방금 만든 이미지의 이름을 지정해 컨테이너를 실행합니다.

    ```console
    $ docker run -d -p 127.0.0.1:3000:3000 getting-started
    ```

    `-d` 플래그(`--detach`의 줄임)는 컨테이너를 백그라운드에서 실행합니다. 즉 Docker가 컨테이너를 시작하고 터미널 프롬프트로 돌아옵니다. 또한 터미널에 로그를 표시하지 않습니다.

    `-p` 플래그(`--publish`의 줄임)는 호스트와 컨테이너 사이에 포트 매핑을 만듭니다. `-p` 플래그는 `HOST:CONTAINER` 형식의 문자열 값을 받으며, `HOST`는 호스트의 주소이고 `CONTAINER`는 컨테이너의 포트입니다. 이 명령은 컨테이너의 포트 3000을 호스트의 `127.0.0.1:3000`(`localhost:3000`)에 게시합니다. 포트 매핑이 없으면 호스트에서 애플리케이션에 접근할 수 없습니다.

2. 몇 초 뒤 웹 브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다. 앱이 보여야 합니다.

    ![빈 할 일 목록](../../../../docker/get-started/workshop/images/todo-list-empty.webp)

3. 항목을 한두 개 추가하고 예상대로 동작하는지 확인합니다. 항목을 완료로 표시하고 제거할 수 있습니다. 프런트엔드가 항목을 백엔드에 성공적으로 저장하고 있습니다.

이제 항목이 몇 개 있는 할 일 목록 관리자가 실행 중입니다.

컨테이너를 살펴보면 `getting-started` 이미지를 사용하고 포트 `3000`에서 실행 중인 컨테이너가 하나 이상 보여야 합니다. 컨테이너를 보려면 CLI나 Docker Desktop의 그래픽 인터페이스를 사용할 수 있습니다.

=== "CLI"

    터미널에서 `docker ps` 명령을 실행해 컨테이너를 나열합니다.

    ```console
    $ docker ps
    ```

    다음과 비슷한 출력이 나타나야 합니다.

    ```console
    CONTAINER ID        IMAGE               COMMAND                  CREATED             STATUS              PORTS                      NAMES
    df784548666d        getting-started     "docker-entrypoint.s…"   2 minutes ago       Up 2 minutes        127.0.0.1:3000->3000/tcp   priceless_mcclintock
    ```

=== "Docker Desktop"

    Docker Desktop에서 **Containers** 탭을 선택해 컨테이너 목록을 확인합니다.

    ![get-started 컨테이너가 실행 중인 Docker Desktop](../../../../docker/get-started/workshop/images/dashboard-two-containers.webp)

## 요약

이 절에서는 이미지를 빌드하기 위한 Dockerfile을 만드는 기초를 배웠습니다. 이미지를 빌드한 다음 컨테이너를 시작하고 실행 중인 앱을 확인했습니다.

관련 정보:

- [Dockerfile 레퍼런스](../../reference/dockerfile.md)
- [docker CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/)

## 다음 단계

다음으로 앱을 수정하고 실행 중인 애플리케이션을 새 이미지로 업데이트하는 방법을 배웁니다. 그 과정에서 유용한 명령 몇 가지도 더 배웁니다.

[애플리케이션 업데이트하기](03_updating_app.md)
