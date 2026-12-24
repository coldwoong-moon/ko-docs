<!-- 원문: https://docs.docker.com/offload/troubleshoot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Offload 문제 해결

**구독:** Docker Sandboxes<br>
**요구 사항:** Docker Desktop 4.97 이상

Docker Offload에는 다음이 필요합니다.

- Docker Desktop 4.97 이상 또는 [독립 실행형 플러그인](install.md)
- 인증
- 활성 인터넷 연결
- Docker Cloud로 가는 트래픽을 차단하는 제한적인 프록시나 방화벽이 없을 것
- Docker Sandboxes 구독
- Docker Desktop 설정에 **Enable Docker Offload** 설정이 표시되는 경우 해당 설정이 꺼져 있을 것

## Docker Offload 명령이 오류를 보고하는 경우

Docker Offload에는 두 가지 버전이 있고 한 번에 하나만 활성화할 수 있으므로, 대부분의 접근 오류는 **Enable Docker Offload** 설정과 구독이 서로 맞지 않아 발생합니다. 다음 표에서 오류에 해당하는 해결 방법을 찾으세요.

| 표시되는 내용 | 원인 | 해결 방법 |
| --- | --- | --- |
| `docker offload create` 또는 `docker --cloud`를 실행할 때 **Enable Docker Offload**를 끄라는 메시지 | 설정이 켜져 있어 명령이 Docker Offload v1을 사용함 | **Settings** > **Docker Offload**에서 **Enable Docker Offload**를 끈 다음, 계정에 Docker Sandboxes 구독이 있는지 확인 |
| Docker Sandboxes 구독이 없다는 메시지와 구매 링크 | 계정에 Docker Offload가 포함된 구독이 없음 | [구독 활성화](../sandboxes-web/signup.md#activate-cloud-access) |

## 빌드나 컨테이너가 클라우드에서 실행되지 않는 경우

1. 샌드박스가 연결되어 있는지 확인합니다.

    ```console
    $ docker offload status
    ```

1. 어떤 Docker 컨텍스트가 선택되어 있는지 확인합니다. Docker Offload는 `docker-cloud` 컨텍스트를 사용합니다.

    ```console
    $ docker context ls
    ```

    선택된 컨텍스트가 `desktop-linux`이면 명령이 로컬에서 실행됩니다. 연결하려면 `docker offload create`를 실행하거나, 개별 명령에 `--cloud`를 전달하세요.

1. `docker login`으로 인증을 확인합니다. 필요하면 로그아웃했다가 다시 로그인합니다.

    ```console
    $ docker logout
    $ docker login
    ```

## Docker 명령이 알 수 없는 --cloud 플래그를 보고하는 경우

```console
$ docker run --cloud --rm hello-world
unknown flag: --cloud
```

`--cloud`는 `docker` 명령의 전역 플래그이므로 하위 명령 앞에 와야 합니다.

```console
$ docker --cloud run --rm hello-world
```

하위 명령 자체는 `--cloud`를 정의하지 않으므로, 다른 옵션 사이를 포함하여 하위 명령 이름 뒤의 어느 위치에 있든 이 플래그를 거부합니다. 이는 모든 하위 명령에 적용됩니다.

## 컨테이너가 보이지 않는 경우

`docker ps -a`에 있어야 할 컨테이너가 표시되지 않으면 어떤 컨텍스트가 선택되어 있는지 확인하세요. 클라우드 샌드박스의 컨테이너와 로컬 컴퓨터의 컨테이너는 서로 분리되어 있으며, 각 컨텍스트는 자체 컨테이너만 표시합니다.

Docker Offload가 연결된 동안 로컬 컨테이너 목록을 표시하려면 다음과 같이 합니다.

```console
$ docker --context desktop-linux ps -a
```

자세한 내용은 [로컬 컨테이너와 클라우드 컨테이너로 작업하기](sandboxes.md#work-with-local-and-cloud-containers)를 참고하세요.

## 컨테이너가 사라진 경우

`docker ps`와 `docker images`에 아무것도 표시되지 않으면 샌드박스가 일시 중지되었는지 확인하세요.

```console
$ docker offload status
```

일시 중지된 샌드박스는 컨테이너, 이미지, 볼륨을 유지하지만 목록에 표시하지는 않습니다. `docker ps`와 `docker images`는 모두 샌드박스를 재개하지 않습니다. `docker start`나 `docker logs`처럼 샌드박스가 필요한 명령을 실행하면 컨테이너가 다시 나타납니다. 자세한 내용은 [샌드박스가 일시 중지된 동안](sandboxes.md#while-your-sandbox-is-paused)을 참고하세요.

샌드박스가 일시 중지되지 않았다면 어떤 컨텍스트가 선택되어 있는지 확인하세요. [컨테이너가 보이지 않는 경우](#your-containers-are-missing)를 참고하세요.

## 작업 중에 샌드박스가 일시 중지된 경우

샌드박스는 기본적으로 5분 동안 활동이 없으면 일시 중지됩니다. 원격 호출을 기다리기만 하는 작업은 유휴 상태로 인식되며, 명령 사이의 긴 공백도 마찬가지입니다.

연결된 세션이나 전달된 포트는 데이터가 오가는 동안에만 활동으로 간주되므로, 컨테이너에 연결된 유휴 터미널은 샌드박스를 깨어 있게 하지 않습니다.

중단되지 않기를 원하는 세션에서는 유휴 타임아웃을 늘리거나 유휴 감지를 끄세요.

```console
$ docker offload create --idle-timeout 30m
$ docker offload create --keep-alive
```

각 컴퓨터는 마지막으로 사용한 유휴 타임아웃을 기억하므로 매번 플래그를 전달할 필요가 없습니다. `--keep-alive`를 사용하면 직접 중지할 때까지 샌드박스가 실행되고 요금이 청구됩니다. 자세한 내용은 [샌드박스가 일시 중지되는 시점 제어하기](sandboxes.md#control-when-your-cloud-sandbox-pauses)를 참고하세요.

`docker offload create`가 설정이 적용되지 않았다고 보고하면, 구성 재정의 파일의 `idle_timeout`이 두 플래그보다 우선하는 것입니다.

## 연결된 세션이나 exec 세션이 종료된 경우

일시 중지되면 연결된 세션과 exec 세션이 종료됩니다. 샌드박스가 재개된 후 `docker attach`로 다시 연결하거나 새 `docker exec`를 시작하세요.

## 컴퓨터가 절전 상태일 때 샌드박스가 중지된 경우

유휴 감지는 샌드박스에 연결된 컴퓨터에서 실행되므로, 그 컴퓨터가 절전 상태가 되거나 오프라인이 되면 적용되지 않습니다. 대신 샌드박스의 TTL(time to live)이 적용됩니다. Docker Offload는 컴퓨터가 연결된 동안 TTL을 갱신하므로, 연결된 컴퓨터가 하나도 없을 때만 TTL이 줄어듭니다.

연결이 끊긴 후에도 샌드박스가 더 오래 유지되게 하려면 생성할 때 더 긴 TTL을 설정하세요.

```console
$ docker offload create --ttl 8h
```

## 두 컴퓨터가 유휴 상태까지 남은 시간을 다르게 보고하는 경우

이는 정상적인 동작입니다. 샌드박스에 연결된 각 컴퓨터는 자체 세션과 자체 유휴 감지를 추적하며, 그 상태를 공유하지 않습니다. 두 컴퓨터 모두 같은 계정과 샌드박스 ID를 보고합니다. 자세한 내용은 [여러 컴퓨터에서 연결하기](sandboxes.md#connect-from-more-than-one-machine)를 참고하세요.

## 샌드박스 재개가 느린 경우

일시 중지가 완료되기까지는 몇 분이 걸립니다. 아직 일시 중지하는 중에 샌드박스가 필요한 명령을 실행하면, Docker Offload는 일시 중지가 끝나기를 기다렸다가 샌드박스를 재개합니다. 일시 중지가 그 대기 시간보다 오래 걸리면 Docker Offload는 샌드박스가 아직 일시 중지하는 중이라고 알려 줍니다. 잠시 후 명령을 다시 시도하세요.

일시 중지가 완료된 샌드박스를 재개하는 데는 1분이 걸리지 않습니다.
