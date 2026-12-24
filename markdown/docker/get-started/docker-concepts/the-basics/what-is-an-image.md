<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/the-basics/what-is-an-image.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지란 무엇인가요?

<iframe src="https://www.youtube.com/embed/NyvT9REqLe4"></iframe>

## 설명

[컨테이너](what-is-a-container.md)가 격리된 프로세스라면 파일과 구성은 어디에서 가져올까요? 그 환경은 어떻게 공유할까요?

여기서 컨테이너 이미지가 등장합니다. 컨테이너 이미지는 컨테이너를 실행하는 데 필요한 모든 파일, 바이너리, 라이브러리, 구성을 담은 표준화된 패키지입니다.

[PostgreSQL](https://hub.docker.com/_/postgres) 이미지라면 데이터베이스 바이너리, 구성 파일, 그 밖의 의존성을 패키징합니다. Python 웹 앱이라면 Python 런타임, 앱 코드, 모든 의존성을 포함합니다.

이미지에는 두 가지 중요한 원칙이 있습니다.

1. 이미지는 변경할 수 없습니다. 이미지를 만든 뒤에는 수정할 수 없습니다. 새 이미지를 만들거나 그 위에 변경 사항을 추가할 수만 있습니다.

2. 컨테이너 이미지는 레이어로 구성됩니다. 각 레이어는 파일을 추가, 제거, 수정하는 파일 시스템 변경 집합을 나타냅니다.

이 두 가지 원칙 덕분에 기존 이미지를 확장하거나 추가할 수 있습니다. 예를 들어 Python 앱을 빌드한다면 [Python 이미지](https://hub.docker.com/_/python)에서 시작해 앱의 의존성을 설치하고 코드를 추가하는 레이어를 더할 수 있습니다. 그러면 Python 자체가 아니라 앱에 집중할 수 있습니다.

### 이미지 찾기

[Docker Hub](https://hub.docker.com)는 이미지를 저장하고 배포하는 기본 글로벌 마켓플레이스입니다. 개발자가 만든 100,000개가 넘는 이미지가 있으며 로컬에서 실행할 수 있습니다. Docker Desktop에서 Docker Hub 이미지를 검색하고 바로 실행할 수 있습니다.

Docker Hub는 Docker Trusted Content로 알려진, Docker가 지원하고 보증하는 다양한 이미지를 제공합니다. 완전 관리형 서비스를 제공하거나 직접 만드는 이미지의 좋은 출발점이 됩니다. 여기에는 다음이 포함됩니다.

- [Docker Official Images](https://hub.docker.com/search?badges=official) - 엄선된 Docker 저장소 모음으로, 대다수 사용자의 출발점이 되며 Docker Hub에서 가장 안전한 이미지에 속합니다.
- [Docker Hardened Images](https://hub.docker.com/hardened-images/catalog) - 공격 표면을 줄이고 규정 준수를 단순화하도록 설계된, CVE가 거의 없는 최소한의 안전하고 프로덕션에 바로 쓸 수 있는 이미지입니다. Apache 2.0에 따른 무료 오픈 소스입니다.
- [Docker Verified Publishers](https://hub.docker.com/search?badges=verified_publisher) - Docker가 검증한 상용 게시자의 고품질 이미지입니다.
- [Docker-Sponsored Open Source](https://hub.docker.com/search?badges=open_source) - Docker의 오픈 소스 프로그램을 통해 후원받는 오픈 소스 프로젝트가 게시하고 유지 관리하는 이미지입니다.

예를 들어 [Redis](https://hub.docker.com/_/redis)와 [Memcached](https://hub.docker.com/_/memcached)는 바로 사용할 수 있는 인기 있는 Docker Official Images입니다. 이 이미지를 내려받아 몇 초 만에 서비스를 실행할 수 있습니다. [Node.js](https://hub.docker.com/_/node) Docker 이미지처럼 출발점으로 삼아 자신의 파일과 구성을 추가할 수 있는 베이스 이미지도 있습니다. 강화된 보안이 필요한 프로덕션 워크로드를 위해 Docker Hardened Images는 Node.js, Python, Go 같은 인기 이미지의 최소 변형을 제공합니다.

## 실습해 보기

=== "Using the GUI"

    이 실습에서는 Docker Desktop GUI로 컨테이너 이미지를 검색하고 가져오는 방법을 배웁니다.

    ### 이미지 검색하고 내려받기

    1. Docker Desktop Dashboard를 열고 왼쪽 탐색 메뉴에서 **Images** 보기를 선택합니다.

        ![왼쪽 사이드바에 이미지 보기가 있는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/click-image.webp)

    2. **Search images to run** 버튼을 선택합니다. 버튼이 보이지 않으면 화면 위쪽의 *전역 검색 창*을 선택합니다.

        ![검색 탭을 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/search-image.webp)

    3. **Search** 필드에 "welcome-to-docker"를 입력합니다. 검색이 끝나면 `docker/welcome-to-docker` 이미지를 선택합니다.

        ![docker/welcome-to-docker 이미지의 검색 결과를 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/select-image.webp)

    4. **Pull**을 선택해 이미지를 내려받습니다.

    ### 이미지 살펴보기

    이미지를 내려받으면 GUI나 CLI를 통해 이미지에 대한 여러 세부 정보를 확인할 수 있습니다.

    1. Docker Desktop Dashboard에서 **Images** 보기를 선택합니다.

    2. **docker/welcome-to-docker** 이미지를 선택해 이미지의 세부 정보를 엽니다.

        ![docker/welcome-to-docker 이미지를 가리키는 화살표가 있는 이미지 보기를 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/pulled-image.webp)

    3. 이미지 세부 정보 페이지에는 이미지의 레이어, 이미지에 설치된 패키지와 라이브러리, 발견된 취약점에 대한 정보가 표시됩니다.

        ![docker/welcome-to-docker 이미지의 세부 정보 보기 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/image-layers.webp)

=== "Using the CLI"

    지침에 따라 CLI로 Docker 이미지를 검색하고 가져와 레이어를 확인합니다.

    ### 이미지 검색하고 내려받기

    1. 터미널을 열고 [`docker search`](https://docs.docker.com/reference/cli/docker/search/) 명령으로 이미지를 검색합니다.

        ```console
        docker search docker/welcome-to-docker
        ```

        다음과 같은 출력이 표시됩니다.

        ```console
        NAME                       DESCRIPTION                                     STARS     OFFICIAL
        docker/welcome-to-docker   Docker image for new users getting started w…   20
        ```

        이 출력은 Docker Hub에서 사용할 수 있는 관련 이미지 정보를 보여 줍니다.

    2. [`docker pull`](https://docs.docker.com/reference/cli/docker/image/pull/) 명령으로 이미지를 가져옵니다.

        ```console
        docker pull docker/welcome-to-docker
        ```

        다음과 같은 출력이 표시됩니다.

        ```console
        Using default tag: latest
        latest: Pulling from docker/welcome-to-docker
        579b34f0a95b: Download complete
        d11a451e6399: Download complete
        1c2214f9937c: Download complete
        b42a2f288f4d: Download complete
        54b19e12c655: Download complete
        1fb28e078240: Download complete
        94be7e780731: Download complete
        89578ce72c35: Download complete
        Digest: sha256:eedaff45e3c78538087bdd9dc7afafac7e110061bbdd836af4104b10f10ab693
        Status: Downloaded newer image for docker/welcome-to-docker:latest
        docker.io/docker/welcome-to-docker:latest
        ```

        각 줄은 내려받은 이미지의 서로 다른 레이어를 나타냅니다. 각 레이어는 파일 시스템 변경 집합이며 이미지의 기능을 제공한다는 점을 기억하세요.

    ### 이미지 살펴보기

    1. [`docker image ls`](https://docs.docker.com/reference/cli/docker/image/ls/) 명령으로 내려받은 이미지를 나열합니다.

        ```console
        docker image ls
        ```

        다음과 같은 출력이 표시됩니다.

        ```console
        REPOSITORY                 TAG       IMAGE ID       CREATED        SIZE
        docker/welcome-to-docker   latest    eedaff45e3c7   4 months ago   29.7MB
        ```

        이 명령은 현재 시스템에서 사용할 수 있는 Docker 이미지 목록을 보여 줍니다. `docker/welcome-to-docker`의 전체 크기는 약 29.7MB입니다.

        > **이미지 크기**
        >
        > 여기에 표시된 이미지 크기는 레이어의 다운로드 크기가 아니라 압축되지 않은 이미지 크기입니다.

    2. [`docker image history`](https://docs.docker.com/reference/cli/docker/image/history/) 명령으로 이미지의 레이어를 나열합니다.

        ```console
        docker image history docker/welcome-to-docker
        ```

        다음과 같은 출력이 표시됩니다.

        ```console
        IMAGE          CREATED        CREATED BY                                      SIZE      COMMENT
        648f93a1ba7d   4 months ago   COPY /app/build /usr/share/nginx/html # buil…   1.6MB     buildkit.dockerfile.v0
        <missing>      5 months ago   /bin/sh -c #(nop)  CMD ["nginx" "-g" "daemon…   0B
        <missing>      5 months ago   /bin/sh -c #(nop)  STOPSIGNAL SIGQUIT           0B
        <missing>      5 months ago   /bin/sh -c #(nop)  EXPOSE 80                    0B
        <missing>      5 months ago   /bin/sh -c #(nop)  ENTRYPOINT ["/docker-entr…   0B
        <missing>      5 months ago   /bin/sh -c #(nop) COPY file:9e3b2b63db9f8fc7…   4.62kB
        <missing>      5 months ago   /bin/sh -c #(nop) COPY file:57846632accc8975…   3.02kB
        <missing>      5 months ago   /bin/sh -c #(nop) COPY file:3b1b9915b7dd898a…   298B
        <missing>      5 months ago   /bin/sh -c #(nop) COPY file:caec368f5a54f70a…   2.12kB
        <missing>      5 months ago   /bin/sh -c #(nop) COPY file:01e75c6dd0ce317d…   1.62kB
        <missing>      5 months ago   /bin/sh -c set -x     && addgroup -g 101 -S …   9.7MB
        <missing>      5 months ago   /bin/sh -c #(nop)  ENV PKG_RELEASE=1            0B
        <missing>      5 months ago   /bin/sh -c #(nop)  ENV NGINX_VERSION=1.25.3     0B
        <missing>      5 months ago   /bin/sh -c #(nop)  LABEL maintainer=NGINX Do…   0B
        <missing>      5 months ago   /bin/sh -c #(nop)  CMD ["/bin/sh"]              0B
        <missing>      5 months ago   /bin/sh -c #(nop) ADD file:ff3112828967e8004…   7.66MB
        ```

        이 출력은 모든 레이어와 그 크기, 그리고 레이어를 만드는 데 사용된 명령을 보여 줍니다.

        > **전체 명령 보기**
        >
        > 명령에 `--no-trunc` 플래그를 추가하면 전체 명령을 볼 수 있습니다. 출력이 표 형식이므로 명령이 길면 출력을 살펴보기가 매우 어려워집니다.

이 실습에서는 Docker 이미지를 검색하고 가져왔습니다. Docker 이미지를 가져오는 것 외에도 Docker 이미지의 레이어에 대해 배웠습니다.

## 추가 자료

다음 자료는 이미지를 탐색하고, 찾고, 빌드하는 방법을 더 배우는 데 도움이 됩니다.

- [Docker 신뢰할 수 있는 콘텐츠](../../../docker-hub/image-library/trusted-content.md)
- [Docker Desktop의 이미지 보기 살펴보기](https://docs.docker.com/desktop/use-desktop/images/)
- [Docker Build 개요](../../../build/concepts/overview.md)
- [Docker Hub](https://hub.docker.com)

## 다음 단계

이미지의 기초를 배웠으니 이제 레지스트리를 통해 이미지를 배포하는 방법을 배울 차례입니다.

[레지스트리란 무엇인가요?](what-is-a-registry.md)
