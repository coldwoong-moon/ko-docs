<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/running-containers/publishing-ports.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 포트 게시하고 노출하기

<iframe src="https://www.youtube.com/embed/9JnqOmJ96ds"></iframe>

## 설명

지금까지의 가이드를 따라왔다면 컨테이너가 애플리케이션의 각 구성 요소에 격리된 프로세스를 제공한다는 것을 이해했을 것입니다. React 프런트엔드, Python API, Postgres 데이터베이스라는 각 구성 요소는 호스트 머신의 다른 모든 것에서 완전히 격리된 자체 샌드박스 환경에서 실행됩니다. 이러한 격리는 보안과 의존성 관리에는 좋지만, 컨테이너에 직접 접근할 수 없다는 뜻이기도 합니다. 예를 들어 브라우저에서 웹 앱에 접근할 수 없습니다.

이때 포트 게시가 필요합니다.

### 포트 게시하기

포트를 게시하면 전달 규칙을 설정해 네트워크 격리를 조금 뚫을 수 있습니다. 예를 들어 호스트의 포트 `8080`으로 들어온 요청을 컨테이너의 포트 `80`으로 전달하도록 지정할 수 있습니다. 포트 게시는 `docker run`에서 `-p`(또는 `--publish`) 플래그를 사용해 컨테이너를 생성할 때 이루어집니다. 문법은 다음과 같습니다.

```console
$ docker run -d -p HOST_PORT:CONTAINER_PORT nginx
```

- `HOST_PORT`: 트래픽을 받을 호스트 머신의 포트 번호
- `CONTAINER_PORT`: 컨테이너 안에서 연결을 기다리는 포트 번호

예를 들어 컨테이너의 포트 `80`을 호스트 포트 `8080`에 게시하려면 다음과 같이 합니다.

```console
$ docker run -d -p 8080:80 nginx
```

이제 호스트 머신의 포트 `8080`으로 보낸 모든 트래픽이 컨테이너 안의 포트 `80`으로 전달됩니다.

!!! important "Important"

    포트를 게시하면 기본적으로 모든 네트워크 인터페이스에 게시됩니다. 즉 머신에 도달하는 모든 트래픽이 게시된 애플리케이션에 접근할 수 있습니다. 데이터베이스나 민감한 정보를 게시할 때는 주의하세요. [게시된 포트에 대해 더 알아보기](../../../engine/network/index.md#published-ports).

### 특정 호스트 IP에 게시하기

기본적으로 게시된 포트는 호스트의 모든 인터페이스(`0.0.0.0` / `::`)에서 수신합니다. 게시 문자열의 맨 앞에 IP를 넣으면 주소 하나에만 바인딩할 수 있습니다.

```console
$ docker run -d -p 127.0.0.1:8080:80 nginx
```

전체 형식은 `HOST_IP:HOST_PORT:CONTAINER_PORT`입니다.

- `HOST_IP`: 선택 사항. 바인딩할 호스트 주소입니다. 포트를 머신 로컬로 제한하려면 `127.0.0.1`을, 해당 NIC만 트래픽을 받게 하려면 특정 인터페이스의 IP를 사용합니다.
- `HOST_PORT` / `CONTAINER_PORT`: `HOST_PORT:CONTAINER_PORT`에서와 의미가 같습니다.

Compose에서도 `ports` 아래에 같은 확장 형식을 사용할 수 있습니다.

```yaml
services:
  app:
    image: docker/welcome-to-docker
    ports:
      - "127.0.0.1:8080:80"
```

### 임시 포트에 게시하기

포트를 게시하고 싶지만 어떤 호스트 포트를 쓰는지는 상관없을 때가 있습니다. 이때는 Docker가 포트를 고르게 할 수 있습니다. `HOST_PORT` 구성을 생략하기만 하면 됩니다.

예를 들어 다음 명령은 컨테이너의 포트 `80`을 호스트의 임시 포트에 게시합니다.

```console
$ docker run -p 80 nginx
```

컨테이너가 실행되면 `docker ps`로 선택된 포트를 확인할 수 있습니다.

```console
docker ps
CONTAINER ID   IMAGE         COMMAND                  CREATED          STATUS          PORTS                    NAMES
a527355c9c53   nginx         "/docker-entrypoint.…"   4 seconds ago    Up 3 seconds    0.0.0.0:54772->80/tcp    romantic_williamson
```

이 예제에서 앱은 호스트의 포트 `54772`에 노출됩니다.

### 모든 포트 게시하기

컨테이너 이미지를 만들 때 `EXPOSE` 지시어는 패키징된 애플리케이션이 지정한 포트를 사용한다는 것을 나타냅니다. 이러한 포트는 기본적으로 게시되지 않습니다.

`-P` 또는 `--publish-all` 플래그를 사용하면 노출된 모든 포트를 임시 포트에 자동으로 게시할 수 있습니다. 개발이나 테스트 환경에서 포트 충돌을 피하려고 할 때 매우 유용합니다.

예를 들어 다음 명령은 이미지에 구성된 노출 포트를 모두 게시합니다.

```console
$ docker run -P nginx
```

## 실습해 보기

이 실습 가이드에서는 웹 애플리케이션을 배포하면서 CLI와 Docker Compose로 컨테이너 포트를 게시하는 방법을 배웁니다.

### Docker CLI 사용하기

이 단계에서는 Docker CLI를 사용해 컨테이너를 실행하고 포트를 게시합니다.

1. Docker Desktop을 [내려받아 설치](../../get-docker.md)합니다.

2. 터미널에서 다음 명령을 실행해 새 컨테이너를 시작합니다.

    ```console
    $ docker run -d -p 8080:80 docker/welcome-to-docker
    ```

    첫 번째 `8080`은 호스트 포트를 가리킵니다. 컨테이너 안에서 실행되는 애플리케이션에 접근하는 데 사용할 로컬 머신의 포트입니다. 두 번째 `80`은 컨테이너 포트를 가리킵니다. 컨테이너 안의 애플리케이션이 들어오는 연결을 기다리는 포트입니다. 따라서 이 명령은 호스트의 포트 `8080`을 컨테이너 시스템의 포트 `80`에 바인딩합니다.

3. Docker Desktop Dashboard의 **Containers** 보기에서 게시된 포트를 확인합니다.

    ![게시된 포트를 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/running-containers/images/published-ports.webp)

4. 컨테이너의 **Port(s)** 열에 있는 링크를 선택하거나 브라우저에서 [http://localhost:8080](http://localhost:8080)에 접속해 웹사이트를 엽니다.

    ![컨테이너에서 실행 중인 Nginx 웹 서버의 랜딩 페이지 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/access-the-frontend.webp)

### Docker Compose 사용하기

이 예제에서는 Docker Compose로 같은 애플리케이션을 시작합니다.

1. 새 디렉터리를 만들고 그 안에 다음 내용으로 `compose.yaml` 파일을 만듭니다.

    ```yaml
    services:
      app:
        image: docker/welcome-to-docker
        ports:
          - 8080:80
    ```

    `ports` 구성은 포트 정의에 몇 가지 다른 문법을 허용합니다. 여기서는 `docker run` 명령에서 사용한 것과 같은 `HOST_PORT:CONTAINER_PORT`를 사용합니다.

2. 터미널을 열고 앞 단계에서 만든 디렉터리로 이동합니다.

3. `docker compose up` 명령으로 애플리케이션을 시작합니다.

4. 브라우저에서 [http://localhost:8080](http://localhost:8080)을 엽니다.

## 추가 자료

이 주제를 더 깊이 알아보려면 다음 자료를 확인하세요.

* [`docker container port` CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/container/port/)
* [게시된 포트](../../../engine/network/index.md#published-ports)

## 다음 단계

포트를 게시하고 노출하는 방법을 이해했으니 `docker run` 명령으로 컨테이너 기본값을 재정의하는 방법을 배울 준비가 되었습니다.

[컨테이너 기본값 재정의하기](overriding-container-defaults.md)
