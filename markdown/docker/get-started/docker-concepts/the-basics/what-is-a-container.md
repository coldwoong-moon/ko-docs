<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/the-basics/what-is-a-container.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너란 무엇인가요?

<iframe src="https://www.youtube.com/embed/W1kWqFkiu7k"></iframe>

## 설명

React 프런트엔드, Python API, PostgreSQL 데이터베이스라는 세 가지 주요 구성 요소로 이루어진 멋진 웹 앱을 개발한다고 상상해 보세요. 이 프로젝트에서 작업하려면 Node, Python, PostgreSQL을 설치해야 합니다.

팀의 다른 개발자와 같은 버전을 쓰고 있다는 것을 어떻게 보장할까요? CI/CD 시스템과는요? 프로덕션에서 쓰는 버전과는요?

앱에 필요한 Python(또는 Node나 데이터베이스) 버전이 이미 머신에 설치된 것의 영향을 받지 않게 하려면 어떻게 해야 할까요? 잠재적인 충돌은 어떻게 관리할까요?

이때 컨테이너가 등장합니다!

컨테이너란 무엇일까요? 간단히 말해 컨테이너는 앱의 각 구성 요소를 위한 격리된 프로세스입니다. 프런트엔드 React 앱, Python API 엔진, 데이터베이스라는 각 구성 요소가 머신의 다른 모든 것에서 완전히 격리된 자체 환경에서 실행됩니다.

컨테이너가 뛰어난 이유는 다음과 같습니다. 컨테이너는

- 자체 완결적입니다. 각 컨테이너는 동작에 필요한 모든 것을 갖추고 있어 호스트 머신에 미리 설치된 의존성에 기대지 않습니다.
- 격리되어 있습니다. 컨테이너는 격리된 상태로 실행되므로 호스트와 다른 컨테이너에 미치는 영향이 아주 적어 애플리케이션의 보안이 높아집니다.
- 독립적입니다. 각 컨테이너는 독립적으로 관리됩니다. 컨테이너 하나를 삭제해도 다른 컨테이너에는 영향이 없습니다.
- 이식성이 있습니다. 컨테이너는 어디서나 실행할 수 있습니다! 개발 머신에서 실행한 컨테이너는 데이터 센터나 클라우드의 어디에서나 똑같이 동작합니다!

### 컨테이너와 가상 머신(VM)

깊이 들어가지 않고 설명하면, VM은 자체 커널, 하드웨어 드라이버, 프로그램, 애플리케이션을 갖춘 운영 체제 전체입니다. 애플리케이션 하나를 격리하려고 VM을 띄우는 것은 부담이 매우 큽니다.

컨테이너는 실행에 필요한 모든 파일을 갖춘 격리된 프로세스일 뿐입니다. 여러 컨테이너를 실행하면 모두 같은 커널을 공유하므로 더 적은 인프라에서 더 많은 애플리케이션을 실행할 수 있습니다.

> **VM과 컨테이너 함께 사용하기**
>
> 컨테이너와 VM을 함께 사용하는 경우를 흔히 볼 수 있습니다. 예를 들어 클라우드 환경에서 프로비저닝된 머신은 보통 VM입니다. 하지만 애플리케이션 하나를 실행하려고 머신 하나를 프로비저닝하는 대신, 컨테이너 런타임이 있는 VM에서 컨테이너화된 애플리케이션 여러 개를 실행해 자원 활용도를 높이고 비용을 줄일 수 있습니다.

## 실습해 보기

이 실습에서는 Docker Desktop GUI로 Docker 컨테이너를 실행하는 방법을 알아봅니다.

=== "Using the GUI"

    다음 지침에 따라 컨테이너를 실행합니다.

    1. Docker Desktop을 열고 위쪽 탐색 모음의 **Search** 필드를 선택합니다.

    2. 검색 입력란에 `welcome-to-docker`를 지정한 다음 **Pull** 버튼을 선택합니다.

        ![welcome-to-docker Docker 이미지의 검색 결과를 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/search-the-docker-image.webp)

    3. 이미지를 성공적으로 가져오면 **Run** 버튼을 선택합니다.

    4. **Optional settings**를 펼칩니다.

    5. **Container name**에 `welcome-to-docker`를 지정합니다.

    6. **Host port**에 `8080`을 지정합니다.

        ![컨테이너 이름에 welcome-to-docker를 입력하고 포트 번호를 8080으로 지정한 컨테이너 실행 대화 상자를 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/run-a-new-container.webp)

    7. **Run**을 선택해 컨테이너를 시작합니다.

    축하합니다! 첫 번째 컨테이너를 실행했습니다! 🎉

    ### 컨테이너 보기

    Docker Desktop Dashboard의 **Containers** 보기에서 모든 컨테이너를 볼 수 있습니다.

    ![호스트 포트 8080에서 실행 중인 welcome-to-docker 컨테이너를 보여 주는 Docker Desktop GUI의 컨테이너 보기 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/view-your-containers.webp)

    이 컨테이너는 간단한 웹사이트를 표시하는 웹 서버를 실행합니다. 더 복잡한 프로젝트를 다룰 때는 서로 다른 부분을 서로 다른 컨테이너에서 실행하게 됩니다. 예를 들어 프런트엔드, 백엔드, 데이터베이스마다 다른 컨테이너를 실행할 수 있습니다.

    ### 프런트엔드에 접근하기

    컨테이너를 시작할 때 컨테이너의 포트 하나를 내 머신에 노출했습니다. 컨테이너의 격리된 환경을 통과해 연결할 수 있는 구성을 만든 것이라고 생각하면 됩니다.

    이 컨테이너의 프런트엔드는 포트 `8080`에서 접근할 수 있습니다. 웹사이트를 열려면 컨테이너의 **Port(s)** 열에 있는 링크를 선택하거나 브라우저에서 [http://localhost:8080](http://localhost:8080)에 접속합니다.

    ![실행 중인 컨테이너가 제공하는 랜딩 페이지 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/access-the-frontend.webp)

    ### 컨테이너 살펴보기

    Docker Desktop에서는 컨테이너의 여러 측면을 살펴보고 상호 작용할 수 있습니다. 직접 해 보세요.

    1. Docker Desktop Dashboard에서 **Containers** 보기로 이동합니다.

    2. 컨테이너를 선택합니다.

    3. **Files** 탭을 선택해 컨테이너의 격리된 파일 시스템을 살펴봅니다.

        ![실행 중인 컨테이너 안의 파일과 디렉터리를 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/explore-your-container.webp)

    ### 컨테이너 중지하기

    `docker/welcome-to-docker` 컨테이너는 중지할 때까지 계속 실행됩니다.

    1. Docker Desktop Dashboard에서 **Containers** 보기로 이동합니다.

    2. 중지하려는 컨테이너를 찾습니다.

    3. **Actions** 열에서 **Stop** 동작을 선택합니다.

        ![welcome 컨테이너를 선택하고 중지하려는 상태의 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/stop-your-container.webp)

=== "Using the CLI"

    다음 지침에 따라 CLI로 컨테이너를 실행합니다.

    1. CLI 터미널을 열고 [`docker run`](https://docs.docker.com/reference/cli/docker/container/run/) 명령으로 컨테이너를 시작합니다.

        ```console
        $ docker run -d -p 8080:80 docker/welcome-to-docker
        ```

        이 명령의 출력은 전체 컨테이너 ID입니다.

    축하합니다! 첫 번째 컨테이너를 띄웠습니다! 🎉

    ### 실행 중인 컨테이너 보기

    [`docker ps`](https://docs.docker.com/reference/cli/docker/container/ls/) 명령을 사용하면 컨테이너가 실행 중인지 확인할 수 있습니다.

    ```console
    docker ps
    ```

    다음과 같은 출력이 표시됩니다.

    ```console
     CONTAINER ID   IMAGE                      COMMAND                  CREATED          STATUS          PORTS                      NAMES
     a1f7a4bb3a27   docker/welcome-to-docker   "/docker-entrypoint.…"   11 seconds ago   Up 11 seconds   0.0.0.0:8080->80/tcp       gracious_keldysh
    ```

    이 컨테이너는 간단한 웹사이트를 표시하는 웹 서버를 실행합니다. 더 복잡한 프로젝트를 다룰 때는 서로 다른 부분을 서로 다른 컨테이너에서 실행하게 됩니다. 예를 들어 `frontend`, `backend`, `database`마다 다른 컨테이너를 사용합니다.

    !!! tip "Tip"

        `docker ps` 명령은 실행 중인 컨테이너*만* 보여 줍니다. 중지된 컨테이너를 보려면 `-a` 플래그를 추가해 모든 컨테이너를 나열합니다. `docker ps -a`

    ### 프런트엔드에 접근하기

    컨테이너를 시작할 때 컨테이너의 포트 하나를 내 머신에 노출했습니다. 컨테이너의 격리된 환경을 통과해 연결할 수 있는 구성을 만든 것이라고 생각하면 됩니다.

    이 컨테이너의 프런트엔드는 포트 `8080`에서 접근할 수 있습니다. 웹사이트를 열려면 컨테이너의 **Port(s)** 열에 있는 링크를 선택하거나 브라우저에서 [http://localhost:8080](http://localhost:8080)에 접속합니다.

    ![실행 중인 컨테이너가 제공하는 Nginx 웹 서버의 랜딩 페이지 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/access-the-frontend.webp)

    ### 컨테이너 중지하기

    `docker/welcome-to-docker` 컨테이너는 중지할 때까지 계속 실행됩니다. `docker stop` 명령으로 컨테이너를 중지할 수 있습니다.

    1. `docker ps`를 실행해 컨테이너의 ID를 확인합니다.

    2. 컨테이너 ID나 이름을 [`docker stop`](https://docs.docker.com/reference/cli/docker/container/stop/) 명령에 전달합니다.

        ```console
        docker stop <the-container-id>
        ```

    !!! tip "Tip"

        ID로 컨테이너를 가리킬 때는 전체 ID를 입력할 필요가 없습니다. 고유하게 구분할 수 있을 만큼만 입력하면 됩니다. 예를 들어 앞의 컨테이너는 다음 명령으로 중지할 수 있습니다.

        ```console
        docker stop a1f
        ```

## 추가 자료

다음 링크에서 컨테이너에 대한 추가 안내를 볼 수 있습니다.

- [컨테이너 실행하기](../../../engine/containers/run.md)
- [컨테이너 개요](https://www.docker.com/resources/what-container/)
- [왜 Docker인가?](https://www.docker.com/why-docker/)

## 다음 단계

Docker 컨테이너의 기초를 배웠으니 이제 Docker 이미지에 대해 알아볼 차례입니다.

[이미지란 무엇인가요?](what-is-an-image.md)
