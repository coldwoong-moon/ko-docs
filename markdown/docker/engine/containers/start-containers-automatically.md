<!-- 원문: https://docs.docker.com/engine/containers/start-containers-automatically/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너 자동으로 시작하기

Docker는 컨테이너가 종료되거나 Docker가 다시 시작될 때 컨테이너를 자동으로 시작할지 제어하는 [재시작 정책](https://docs.docker.com/reference/cli/docker/container/run/#restart)을 제공합니다. Docker는 재시작 정책을 사용하고 프로세스 관리자로 컨테이너를 시작하는 것은 피하도록 권장합니다.

재시작 정책은 `dockerd` 명령의 `--live-restore` 플래그와 다릅니다. `--live-restore`를 사용하면 Docker를 업그레이드하는 동안 컨테이너를 계속 실행할 수 있지만 네트워킹과 사용자 입력은 중단됩니다.

## 재시작 정책 사용하기

컨테이너의 재시작 정책을 구성하려면 `docker run` 명령을 사용할 때 [`--restart`](https://docs.docker.com/reference/cli/docker/container/run/#restart) 플래그를 사용합니다. `--restart` 플래그의 값은 다음 가운데 하나일 수 있습니다.

| 플래그                     | 설명 |
| :------------------------- | :--- |
| `no`                       | 컨테이너를 자동으로 다시 시작하지 않습니다. (기본값) |
| `on-failure[:max-retries]` | 0이 아닌 종료 코드로 나타나는 오류로 컨테이너가 종료되면 다시 시작합니다. 선택적으로 `:max-retries` 옵션을 사용해 Docker 데몬이 컨테이너 재시작을 시도하는 횟수를 제한할 수 있습니다. `on-failure` 정책은 컨테이너가 실패로 종료된 경우에만 재시작을 유발합니다. 데몬이 다시 시작될 때는 컨테이너를 다시 시작하지 않습니다. |
| `always`                   | 컨테이너가 중지되면 항상 다시 시작합니다. 수동으로 중지한 경우에는 Docker 데몬이 다시 시작되거나 컨테이너 자체를 수동으로 다시 시작할 때만 다시 시작됩니다. ([재시작 정책 세부 사항](#restart-policy-details)에 나열된 두 번째 항목을 참고하세요.) |
| `unless-stopped`           | `always`와 비슷하지만, 컨테이너가 (수동으로든 다른 방식으로든) 중지되면 Docker 데몬이 다시 시작된 뒤에도 다시 시작되지 않습니다. |

다음 명령은 `unless-stopped` 재시작 정책으로 Redis 컨테이너를 시작합니다. 컨테이너가 종료되거나 데몬이 다시 시작되면 Docker가 컨테이너를 다시 시작하지만, 직접 컨테이너를 중지한 경우에는 다시 시작하지 않습니다.

```console
$ docker run -d --name redis --restart unless-stopped redis
```

다음 명령은 이미 실행 중인 `redis`라는 컨테이너의 재시작 정책을 변경합니다.

```console
$ docker update --restart unless-stopped redis
```

다음 명령은 실행 중인 모든 컨테이너가 다시 시작되도록 합니다.

```console
$ docker update --restart unless-stopped $(docker ps -q)
```

### 재시작 정책 세부 사항

재시작 정책을 사용할 때는 다음 사항에 유의하세요.

- 재시작 정책은 컨테이너가 성공적으로 시작된 뒤에만 적용됩니다. 이 경우 성공적으로 시작되었다는 것은 컨테이너가 10초 이상 가동 중이고 Docker가 모니터링을 시작했다는 뜻입니다. 이는 전혀 시작되지 않는 컨테이너가 재시작 루프에 빠지는 것을 막습니다.

- 컨테이너를 수동으로 중지하면 Docker 데몬이 다시 시작되거나 컨테이너를 수동으로 다시 시작할 때까지 재시작 정책이 무시됩니다. 이는 재시작 루프를 막습니다.

- 재시작 정책은 컨테이너에만 적용됩니다. Swarm 서비스의 재시작 정책을 구성하려면 [서비스 재시작과 관련된 플래그](https://docs.docker.com/reference/cli/docker/service/create/)를 참고하세요.

### 포그라운드 컨테이너 다시 시작하기

포그라운드에서 컨테이너를 실행할 때 컨테이너를 중지하면 컨테이너의 재시작 정책과 관계없이 연결된 CLI도 종료됩니다. 다음 예에서 이 동작을 보여 줍니다.

1. 숫자 1부터 5까지 출력한 다음 종료하는 Dockerfile을 만듭니다.

    ```dockerfile
    FROM busybox:latest
    COPY --chmod=755 <<"EOF" /start.sh
    echo "Starting..."
    for i in $(seq 1 5); do
      echo "$i"
      sleep 1
    done
    echo "Exiting..."
    exit 1
    EOF
    ENTRYPOINT /start.sh
    ```

2. Dockerfile로 이미지를 빌드합니다.

    ```console
    $ docker build -t startstop .
    ```

3. 재시작 정책으로 `always`를 지정해 이미지로 컨테이너를 실행합니다.

    컨테이너는 숫자 1..5를 stdout에 출력한 다음 종료합니다. 그러면 연결된 CLI도 종료됩니다.

    ```console
    $ docker run --restart always startstop
    Starting...
    1
    2
    3
    4
    5
    Exiting...
    $
    ```

4. `docker ps`를 실행하면 재시작 정책 덕분에 컨테이너가 여전히 실행 중이거나 다시 시작 중임을 볼 수 있습니다. 하지만 CLI 세션은 이미 종료되었습니다. 컨테이너가 처음 종료될 때 함께 끝납니다.

    ```console
    $ docker ps
    CONTAINER ID   IMAGE       COMMAND                  CREATED         STATUS         PORTS     NAMES
    081991b35afe   startstop   "/bin/sh -c /start.sh"   9 seconds ago   Up 4 seconds             gallant_easley
    ```

5. `docker container attach` 명령을 사용해 재시작 사이에 터미널을 컨테이너에 다시 연결할 수 있습니다. 다음에 컨테이너가 종료되면 다시 분리됩니다.

    ```console
    $ docker container attach 081991b35afe
    4
    5
    Exiting...
    $
    ```

## 프로세스 관리자 사용하기

Docker 외부의 프로세스가 Docker 컨테이너에 의존하는 경우처럼 재시작 정책이 요구에 맞지 않으면 [systemd](https://systemd.io/)나 [supervisor](http://supervisord.org/) 같은 프로세스 관리자를 대신 사용할 수 있습니다.

!!! warning "Warning"

    Docker 재시작 정책을 호스트 수준 프로세스 관리자와 함께 사용하지 마세요. 충돌이 발생합니다.

프로세스 관리자를 사용하려면 평소에 컨테이너를 수동으로 시작할 때 사용하는 것과 같은 `docker start`나 `docker service` 명령으로 컨테이너나 서비스를 시작하도록 구성합니다. 자세한 내용은 해당 프로세스 관리자의 문서를 참고하세요.

### 컨테이너 안에서 프로세스 관리자 사용하기

프로세스 관리자는 컨테이너 안에서도 실행되어 프로세스가 실행 중인지 확인하고 그렇지 않으면 시작하거나 다시 시작할 수 있습니다.

!!! warning "Warning"

    이런 프로세스 관리자는 Docker를 인식하지 못하며 컨테이너 안의 운영 체제 프로세스만 모니터링합니다. 이 방식은 플랫폼에 의존하고 특정 Linux 배포판의 버전에 따라 다를 수 있으므로 Docker는 권장하지 않습니다.
