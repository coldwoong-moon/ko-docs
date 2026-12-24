<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/running-containers/overriding-container-defaults.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너 기본값 재정의하기

<iframe src="https://www.youtube.com/embed/PFszWK3BB8I"></iframe>

## 설명

Docker 컨테이너가 시작되면 애플리케이션이나 명령을 실행합니다. 컨테이너는 이 실행 파일(스크립트나 파일)을 이미지의 구성에서 얻습니다. 컨테이너에는 보통 잘 동작하는 기본 설정이 있지만 필요하면 바꿀 수 있습니다. 이렇게 조정하면 컨테이너의 프로그램을 정확히 원하는 대로 실행할 수 있습니다.

예를 들어 표준 포트에서 수신하는 데이터베이스 컨테이너가 이미 있고 같은 데이터베이스 컨테이너의 새 인스턴스를 실행하려면, 기존 컨테이너와 충돌하지 않도록 새 컨테이너가 수신하는 포트 설정을 바꾸고 싶을 수 있습니다. 프로그램이 무거운 워크로드를 처리하느라 더 많은 자원이 필요하면 컨테이너가 사용할 수 있는 메모리를 늘리거나, 프로그램이 제대로 동작하는 데 필요한 구성 세부 정보를 제공하기 위해 환경 변수를 설정하고 싶을 수도 있습니다.

`docker run` 명령은 이러한 기본값을 재정의하고 컨테이너의 동작을 원하는 대로 맞추는 강력한 방법을 제공합니다. 이 명령에는 컨테이너 동작을 즉석에서 사용자 지정할 수 있는 여러 플래그가 있습니다.

다음은 몇 가지 방법입니다.

### 네트워크 포트 재정의하기

개발용과 테스트용으로 별도의 데이터베이스 인스턴스를 사용하고 싶을 때가 있습니다. 이러한 데이터베이스 인스턴스를 같은 포트에서 실행하면 충돌할 수 있습니다. `docker run`의 `-p` 옵션을 사용하면 컨테이너 포트를 호스트 포트에 매핑할 수 있으므로 컨테이너의 여러 인스턴스를 충돌 없이 실행할 수 있습니다.

```console
$ docker run -d -p HOST_PORT:CONTAINER_PORT postgres
```

### 환경 변수 설정하기

이 옵션은 컨테이너 안에 값이 `bar`인 환경 변수 `foo`를 설정합니다.

```console
$ docker run -e foo=bar postgres env
```

다음과 같은 출력이 표시됩니다.

```console
HOSTNAME=2042f2e6ebe4
foo=bar
```

!!! tip "Tip"

    `.env` 파일을 사용하면 명령줄을 수많은 `-e` 플래그로 어지럽히지 않고 Docker 컨테이너의 환경 변수를 편리하게 설정할 수 있습니다. `.env` 파일을 사용하려면 `docker run` 명령에 `--env-file` 옵션을 전달합니다.

    ```console
    $ docker run --env-file .env postgres env
    ```

### 컨테이너의 자원 사용 제한하기

`docker run` 명령에 `--memory`와 `--cpus` 플래그를 사용하면 컨테이너가 사용할 수 있는 CPU와 메모리의 양을 제한할 수 있습니다. 예를 들어 Python API 컨테이너에 메모리 제한을 설정해 호스트의 자원을 지나치게 사용하지 못하게 할 수 있습니다. 명령은 다음과 같습니다.

```console
$ docker run -e POSTGRES_PASSWORD=secret --memory="512m" --cpus="0.5" postgres
```

이 명령은 컨테이너의 메모리 사용량을 512MB로 제한하고, CPU 할당량을 코어 절반인 0.5로 정의합니다.

> **실시간 자원 사용량 모니터링**
>
> `docker stats` 명령을 사용하면 실행 중인 컨테이너의 실시간 자원 사용량을 모니터링할 수 있습니다. 할당된 자원이 충분한지, 조정해야 하는지 파악하는 데 도움이 됩니다.

이러한 `docker run` 플래그를 효과적으로 사용하면 컨테이너화된 애플리케이션의 동작을 특정 요구 사항에 맞출 수 있습니다.

## 실습해 보기

이 실습 가이드에서는 `docker run` 명령으로 컨테이너 기본값을 재정의하는 방법을 알아봅니다.

1. Docker Desktop을 [내려받아 설치](../../get-docker.md)합니다.

### Postgres 데이터베이스의 여러 인스턴스 실행하기

1. 다음 명령으로 [Postgres 이미지](https://hub.docker.com/_/postgres)를 사용해 컨테이너를 시작합니다.

    ```console
    $ docker run -d -e POSTGRES_PASSWORD=secret -p 5432:5432 postgres
    ```

    그러면 Postgres 데이터베이스가 백그라운드에서 시작되어 표준 컨테이너 포트 `5432`에서 수신하고, 호스트 머신의 포트 `5432`에 매핑됩니다.

2. 다른 포트에 매핑된 두 번째 Postgres 컨테이너를 시작합니다.

    ```console
    $ docker run -d -e POSTGRES_PASSWORD=secret -p 5433:5432 postgres
    ```

    그러면 다른 Postgres 컨테이너가 백그라운드에서 시작됩니다. 컨테이너에서는 표준 postgres 포트 `5432`에서 수신하지만 호스트 머신의 포트 `5433`에 매핑됩니다. 이 새 컨테이너가 이미 실행 중인 컨테이너와 충돌하지 않도록 호스트 포트를 재정의하는 것입니다.

3. Docker Desktop Dashboard의 **Containers** 보기에서 두 컨테이너가 모두 실행 중인지 확인합니다.

    ![실행 중인 Postgres 컨테이너 인스턴스를 보여 주는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/running-containers/images/running-postgres-containers.webp)

### 제어된 네트워크에서 Postgres 컨테이너 실행하기

기본적으로 컨테이너를 실행하면 브리지 네트워크라는 특별한 네트워크에 자동으로 연결됩니다. 이 브리지 네트워크는 가상 다리처럼 작동해 같은 호스트의 컨테이너가 서로 통신할 수 있게 하면서 외부 세계와 다른 호스트에서는 격리합니다. 대부분의 컨테이너 상호 작용에 편리한 출발점입니다. 하지만 특정 시나리오에서는 네트워크 구성을 더 세밀하게 제어하고 싶을 수 있습니다.

이때 사용자 지정 네트워크가 필요합니다. `docker run` 명령에 `--network` 플래그를 전달해 사용자 지정 네트워크를 만듭니다. `--network` 플래그가 없는 모든 컨테이너는 기본 브리지 네트워크에 연결됩니다.

다음 단계에 따라 Postgres 컨테이너를 사용자 지정 네트워크에 연결하는 방법을 알아봅니다.

1. 다음 명령으로 새 사용자 지정 네트워크를 만듭니다.

    ```console
    $ docker network create mynetwork
    ```

2. 다음 명령을 실행해 네트워크를 확인합니다.

    ```console
    $ docker network ls
    ```

    이 명령은 새로 만든 "mynetwork"를 포함한 모든 네트워크를 나열합니다.

3. 다음 명령으로 Postgres를 사용자 지정 네트워크에 연결합니다.

    ```console
    $ docker run -d -e POSTGRES_PASSWORD=secret -p 5434:5432 --network mynetwork postgres
    ```

    그러면 Postgres 컨테이너가 백그라운드에서 시작되어 호스트 포트 5434에 매핑되고 `mynetwork` 네트워크에 연결됩니다. 더 나은 격리와 다른 컨테이너와의 통신을 위해 `--network` 매개변수를 전달해 컨테이너를 사용자 지정 Docker 네트워크에 연결함으로써 컨테이너 기본값을 재정의했습니다. `docker network inspect` 명령으로 컨테이너가 이 새 브리지 네트워크에 연결되었는지 확인할 수 있습니다.

    > **기본 브리지와 사용자 지정 네트워크의 주요 차이점**
    >
    > 1. DNS 이름 풀이: 기본적으로 기본 브리지 네트워크에 연결된 컨테이너는 서로 통신할 수 있지만 IP 주소로만 가능합니다(레거시로 간주되는 `--link` 옵션을 사용하는 경우는 제외). 여러 [기술적 단점](../../../engine/network/drivers/bridge.md#differences-between-user-defined-bridges-and-the-default-bridge) 때문에 프로덕션 사용은 권장하지 않습니다. 사용자 지정 네트워크에서는 컨테이너가 이름이나 별칭으로 서로를 찾을 수 있습니다.
    > 2. 격리: `--network`를 지정하지 않은 모든 컨테이너는 기본 브리지 네트워크에 연결됩니다. 그러면 관련 없는 컨테이너끼리 통신할 수 있으므로 위험할 수 있습니다. 사용자 지정 네트워크를 사용하면 그 네트워크에 연결된 컨테이너만 통신할 수 있는 범위가 정해진 네트워크가 제공되므로 격리가 더 좋아집니다.

### 자원 관리하기

기본적으로 컨테이너의 자원 사용량에는 제한이 없습니다. 하지만 공유 시스템에서는 자원을 효과적으로 관리하는 것이 매우 중요합니다. 실행 중인 컨테이너가 호스트 머신의 메모리를 너무 많이 사용하지 않게 해야 합니다.

여기서 `docker run` 명령이 다시 빛을 발합니다. 컨테이너가 사용할 수 있는 CPU와 메모리의 양을 제한하는 `--memory`와 `--cpus` 같은 플래그를 제공합니다.

```console
$ docker run -d -e POSTGRES_PASSWORD=secret --memory="512m" --cpus=".5" postgres
```

`--cpus` 플래그는 컨테이너의 CPU 할당량을 지정합니다. 여기서는 CPU 코어 절반(0.5)으로 설정합니다. `--memory` 플래그는 컨테이너의 메모리 제한을 지정합니다. 여기서는 512MB로 설정합니다.

### Docker Compose에서 기본 CMD와 ENTRYPOINT 재정의하기

특히 Docker Compose를 사용할 때 Docker 이미지에 정의된 기본 명령(`CMD`)이나 진입점(`ENTRYPOINT`)을 재정의해야 할 때가 있습니다.

1. 다음 내용으로 `compose.yml` 파일을 만듭니다.

    ```yaml
    services:
      postgres:
        image: postgres:18
        entrypoint: ["docker-entrypoint.sh", "postgres"]
        command: ["-h", "localhost", "-p", "5432"]
        environment:
          POSTGRES_PASSWORD: secret 
    ```

    이 Compose 파일은 공식 Postgres 이미지를 사용하고, 진입점 스크립트를 설정하고, 비밀번호 인증으로 컨테이너를 시작하는 `postgres`라는 서비스를 정의합니다.

2. 다음 명령을 실행해 서비스를 시작합니다.

    ```console
    $ docker compose up -d
    ```

    이 명령은 Docker Compose 파일에 정의된 Postgres 서비스를 시작합니다.

3. Docker Desktop Dashboard로 인증을 확인합니다.

    Docker Desktop Dashboard를 열고 **Postgres** 컨테이너를 선택한 다음 **Exec**를 선택해 컨테이너 셸로 들어갑니다. 다음 명령을 입력해 Postgres 데이터베이스에 연결할 수 있습니다.

    ```console
    # psql -U postgres
    ```

    ![Postgres 컨테이너를 선택하고 EXEC 버튼으로 셸에 들어가는 Docker Desktop Dashboard 스크린샷](../../../../../docker/get-started/docker-concepts/running-containers/images/exec-into-postgres-container.webp)

    !!! note "Note"

        PostgreSQL 이미지는 로컬에 신뢰 인증을 설정하므로 localhost에서(같은 컨테이너 안에서) 연결할 때는 비밀번호가 필요하지 않을 수 있습니다. 하지만 다른 호스트나 컨테이너에서 연결하면 비밀번호가 필요합니다.

### `docker run`으로 기본 CMD와 ENTRYPOINT 재정의하기

다음과 같이 `docker run` 명령을 사용해 기본값을 직접 재정의할 수도 있습니다.

```console
$ docker run -e POSTGRES_PASSWORD=secret postgres docker-entrypoint.sh -h localhost -p 5432
```

이 명령은 Postgres 컨테이너를 실행하고, 비밀번호 인증을 위한 환경 변수를 설정하고, 기본 시작 명령을 재정의하고, 호스트 이름과 포트 매핑을 구성합니다.

## 추가 자료

* [Compose에서 환경 변수를 설정하는 방법](../../../compose/how-tos/environment-variables/set-environment-variables.md)
* [컨테이너란 무엇인가요?](../the-basics/what-is-a-container.md)

## 다음 단계

컨테이너 기본값을 재정의하는 방법을 배웠으니 이제 컨테이너 데이터를 유지하는 방법을 배울 차례입니다.

[컨테이너 데이터 유지하기](persisting-container-data.md)
