<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/running-containers/multi-container-applications.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 다중 컨테이너 애플리케이션

<iframe src="https://www.youtube.com/embed/1jUwR6F9hvM"></iframe>

## 설명

단일 컨테이너 애플리케이션을 시작하는 것은 쉽습니다. 예를 들어 특정 데이터 처리 작업을 수행하는 Python 스크립트는 모든 의존성과 함께 컨테이너 안에서 실행됩니다. 마찬가지로 작은 API 엔드포인트와 함께 정적 웹사이트를 제공하는 Node.js 애플리케이션도 필요한 모든 라이브러리와 의존성과 함께 효과적으로 컨테이너화할 수 있습니다. 하지만 애플리케이션이 커질수록 개별 컨테이너로 관리하기가 어려워집니다.

데이터를 처리하는 Python 스크립트가 데이터베이스에 연결해야 한다고 상상해 보세요. 갑자기 스크립트뿐만 아니라 데이터베이스 서버도 같은 컨테이너 안에서 관리하게 됩니다. 스크립트에 사용자 로그인이 필요하면 인증 메커니즘도 필요해져 컨테이너 크기가 더 커집니다.

컨테이너 모범 사례 중 하나는 각 컨테이너가 한 가지 일만 잘해야 한다는 것입니다. 예외도 있지만 컨테이너 하나가 여러 가지 일을 하게 만드는 경향은 피하세요.

이제 "이 컨테이너들을 따로 실행해야 하나? 따로 실행하면 모두 어떻게 연결하지?"라고 물을 수 있습니다.

`docker run`은 컨테이너를 시작하는 편리한 도구이지만, 커지는 애플리케이션 스택을 관리하기에는 어렵습니다. 이유는 다음과 같습니다.

- 개발, 테스트, 프로덕션 환경마다 다른 구성으로 여러 `docker run` 명령(프런트엔드, 백엔드, 데이터베이스)을 실행한다고 상상해 보세요. 오류가 생기기 쉽고 시간이 많이 걸립니다.
- 애플리케이션은 서로 의존하는 경우가 많습니다. 스택이 커질수록 컨테이너를 특정 순서로 직접 시작하고 네트워크 연결을 관리하기가 어려워집니다.
- 애플리케이션마다 자체 `docker run` 명령이 필요하므로 개별 서비스를 확장하기 어렵습니다. 전체 애플리케이션을 확장하면 보강할 필요가 없는 구성 요소에 자원을 낭비할 수 있습니다.
- 애플리케이션마다 데이터를 유지하려면 각 `docker run` 명령 안에 별도의 볼륨 마운트나 구성이 필요합니다. 그러면 데이터 관리 방식이 흩어집니다.
- 별도의 `docker run` 명령으로 각 애플리케이션의 환경 변수를 설정하는 것은 번거롭고 오류가 생기기 쉽습니다.

이때 Docker Compose가 도움이 됩니다.

Docker Compose는 전체 다중 컨테이너 애플리케이션을 `compose.yml`이라는 YAML 파일 하나에 정의합니다. 이 파일은 모든 컨테이너의 구성, 의존성, 환경 변수, 나아가 볼륨과 네트워크까지 지정합니다. Docker Compose를 사용하면 다음과 같은 이점이 있습니다.

- `docker run` 명령을 여러 번 실행할 필요가 없습니다. 전체 다중 컨테이너 애플리케이션을 YAML 파일 하나에 정의하기만 하면 됩니다. 구성이 한곳에 모이고 관리가 단순해집니다.
- 컨테이너를 특정 순서로 실행하고 네트워크 연결을 쉽게 관리할 수 있습니다.
- 다중 컨테이너 설정 안에서 개별 서비스를 간단히 확장하거나 축소할 수 있습니다. 실시간 필요에 따라 자원을 효율적으로 할당할 수 있습니다.
- 영구 볼륨을 쉽게 구현할 수 있습니다.
- Docker Compose 파일에 환경 변수를 한 번만 설정하면 되어 쉽습니다.

Docker Compose를 활용해 다중 컨테이너 설정을 실행하면 모듈성, 확장성, 일관성을 핵심으로 갖춘 복잡한 애플리케이션을 만들 수 있습니다.

## 실습해 보기

이 실습 가이드에서는 먼저 `docker run` 명령을 사용해 Node.js, Nginx 리버스 프록시, Redis 데이터베이스를 기반으로 한 카운터 웹 애플리케이션을 빌드하고 실행하는 방법을 알아봅니다. 또한 Docker Compose를 사용해 전체 배포 과정을 단순화하는 방법도 알아봅니다.

### 준비하기

1. 샘플 애플리케이션을 가져옵니다. Git이 있다면 샘플 애플리케이션 저장소를 복제할 수 있습니다. 그렇지 않다면 샘플 애플리케이션을 내려받을 수 있습니다. 다음 옵션 중 하나를 선택하세요.

    === "Clone with git"

        터미널에서 다음 명령을 사용해 샘플 애플리케이션 저장소를 복제합니다.

        ```console
        $ git clone https://github.com/dockersamples/nginx-node-redis
        ```

        `nginx-node-redis` 디렉터리로 이동합니다.

        ```console
        $ cd nginx-node-redis
        ```

        이 디렉터리 안에는 `nginx`와 `web`이라는 두 개의 하위 디렉터리가 있습니다.

    === "Download"

        소스를 내려받아 압축을 풉니다.

        [소스 내려받기](https://github.com/dockersamples/nginx-node-redis/archive/refs/heads/main.zip)

        `nginx-node-redis-main` 디렉터리로 이동합니다.

        ```console
        $ cd nginx-node-redis-main
        ```

        이 디렉터리 안에는 `nginx`와 `web`이라는 두 개의 하위 디렉터리가 있습니다.

2. Docker Desktop을 [내려받아 설치](../../get-docker.md)합니다.

### 이미지 빌드하기

1. `nginx` 디렉터리로 이동해 다음 명령으로 이미지를 빌드합니다.

    ```console
    $ docker build -t nginx .
    ```

2. `web` 디렉터리로 이동해 다음 명령으로 첫 번째 web 이미지를 빌드합니다.

    ```console
    $ docker build -t web .
    ```

### 컨테이너 실행하기

1. 다중 컨테이너 애플리케이션을 실행하려면 먼저 모든 컨테이너가 통신할 네트워크를 만들어야 합니다. `docker network create` 명령을 사용합니다.

    ```console
    $ docker network create sample-app
    ```

2. 다음 명령을 실행해 Redis 컨테이너를 시작합니다. 앞에서 만든 네트워크에 연결하고 네트워크 별칭(DNS 조회에 유용)을 만듭니다.

    ```console
    $ docker run -d  --name redis --network sample-app --network-alias redis redis
    ```

3. 다음 명령을 실행해 첫 번째 web 컨테이너를 시작합니다.

    ```console
    $ docker run -d --name web1 -h web1 --network sample-app --network-alias web1 web
    ```

4. 다음 명령을 실행해 두 번째 web 컨테이너를 시작합니다.

    ```console
    $ docker run -d --name web2 -h web2 --network sample-app --network-alias web2 web
    ```

5. 다음 명령을 실행해 Nginx 컨테이너를 시작합니다.

    ```console
    $ docker run -d --name nginx --network sample-app  -p 80:80 nginx
    ```

    !!! note "Note"

        Nginx는 보통 웹 애플리케이션의 리버스 프록시로 사용되어 트래픽을 백엔드 서버로 라우팅합니다. 여기서는 Node.js 백엔드 컨테이너(web1 또는 web2)로 라우팅합니다.

6. 다음 명령을 실행해 컨테이너가 실행 중인지 확인합니다.

    ```console
    $ docker ps
    ```

    다음과 같은 출력이 표시됩니다.

    ```text
    CONTAINER ID   IMAGE     COMMAND                  CREATED              STATUS              PORTS                NAMES
    2cf7c484c144   nginx     "/docker-entrypoint.…"   9 seconds ago        Up 8 seconds        0.0.0.0:80->80/tcp   nginx
    7a070c9ffeaa   web       "docker-entrypoint.s…"   19 seconds ago       Up 18 seconds                            web2
    6dc6d4e60aaf   web       "docker-entrypoint.s…"   34 seconds ago       Up 33 seconds                            web1
    008e0ecf4f36   redis     "docker-entrypoint.s…"   About a minute ago   Up About a minute   6379/tcp             redis
    ```

7. Docker Desktop Dashboard를 보면 컨테이너를 확인하고 구성을 더 자세히 살펴볼 수 있습니다.

    ![다중 컨테이너 애플리케이션을 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/running-containers/images/multi-container-apps.webp)

8. 모든 것이 실행 중이면 브라우저에서 [http://localhost](http://localhost)를 열어 사이트를 볼 수 있습니다. 페이지를 여러 번 새로 고쳐 요청을 처리하는 호스트와 전체 요청 수를 확인합니다.

    ```console
    web2: Number of visits is: 9
    web1: Number of visits is: 10
    web2: Number of visits is: 11
    web1: Number of visits is: 12
    ```

    !!! note "Note"

        리버스 프록시로 동작하는 Nginx가 들어오는 요청을 두 백엔드 컨테이너에 라운드 로빈 방식으로 분산한다는 것을 알아챘을 수 있습니다. 즉 각 요청이 번갈아 가며 다른 컨테이너(web1과 web2)로 전달될 수 있습니다. 출력은 web1과 web2 컨테이너 모두에서 연속적으로 증가하는 값을 보여 주며, Redis에 저장된 실제 카운터 값은 응답을 클라이언트로 돌려보낸 뒤에만 업데이트됩니다.

9. Docker Desktop Dashboard에서 컨테이너를 선택하고 **Delete** 버튼을 선택해 컨테이너를 제거할 수 있습니다.

    ![다중 컨테이너 애플리케이션을 삭제하는 방법을 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/running-containers/images/delete-multi-container-apps.webp)

## Docker Compose로 배포 단순화하기

Docker Compose는 다중 컨테이너 배포를 관리하는 구조화되고 간소화된 방식을 제공합니다. 앞서 설명했듯이 Docker Compose를 사용하면 `docker run` 명령을 여러 번 실행할 필요가 없습니다. 전체 다중 컨테이너 애플리케이션을 `compose.yml`이라는 YAML 파일 하나에 정의하기만 하면 됩니다. 어떻게 동작하는지 살펴보겠습니다.

프로젝트 디렉터리의 루트로 이동합니다. 이 디렉터리 안에는 `compose.yml`이라는 파일이 있습니다. 모든 마법은 이 YAML 파일에서 일어납니다. 애플리케이션을 구성하는 모든 서비스와 그 구성을 정의합니다. 각 서비스는 이미지, 포트, 볼륨, 네트워크, 그 밖에 동작에 필요한 설정을 지정합니다.

1. `docker compose up` 명령으로 애플리케이션을 시작합니다.

    ```console
    $ docker compose up -d --build
    ```

    이 명령을 실행하면 다음과 비슷한 출력이 표시됩니다.

    ```console
     ✔ Network nginx-node-redis_default   Created                                                                                                   0.0s
     ✔ Container nginx-node-redis-web2-1  Created                                                                                                   0.1s
     ✔ Container nginx-node-redis-web1-1  Created                                                                                                   0.1s
     ✔ Container nginx-node-redis-redis-1 Created                                                                                                   0.1s
     ✔ Container nginx-node-redis-nginx-1 Created   

    ```

2. Docker Desktop Dashboard를 보면 컨테이너를 확인하고 구성을 더 자세히 살펴볼 수 있습니다.

    ![Docker Compose로 배포한 애플리케이션 스택의 컨테이너를 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/running-containers/images/list-containers.webp)

3. 또는 Docker Desktop Dashboard에서 애플리케이션 스택을 선택하고 **Delete** 버튼을 선택해 컨테이너를 제거할 수 있습니다.

    ![Docker Compose로 배포한 컨테이너를 제거하는 방법을 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/running-containers/images/delete-containers.webp)

이 가이드에서는 오류가 생기기 쉽고 관리하기 어려운 `docker run`에 비해, Docker Compose로 다중 컨테이너 애플리케이션을 시작하고 중지하기가 얼마나 쉬운지 배웠습니다.

## 추가 자료

* [`docker container run` CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/container/run/)
* [Docker Compose란 무엇인가요?](../the-basics/what-is-docker-compose.md)
