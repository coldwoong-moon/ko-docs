<!-- 원문: https://docs.docker.com/offload/quickstart/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Offload 빠른 시작

**구독:** Docker Sandboxes<br>
**요구 사항:** Docker Desktop 4.97 이상

이 빠른 시작에서는 개발자가 Docker Offload를 시작하는 데 필요한 단계를 다룹니다.

`docker offload create`와 `docker --cloud`를 사용하는 Docker Offload 사용법을 설명하며, 이를 위해서는 Docker Sandboxes 구독이 필요합니다. `docker offload start` 또는 Docker Desktop Dashboard 헤더의 토글로 Offload를 시작한다면 [Docker Offload v1](v1/index.md)을 참고하세요.

## 사전 요구 사항

- [Docker Desktop](../desktop/index.md) 4.97 이상. Docker Offload의 최신 기능과 개선 사항을 이용하려면 최신 버전을 사용하는 것을 권장합니다. Docker Desktop이 없는 호스트에서는 대신 [Docker Offload 플러그인을 설치](install.md)하세요.
- Docker Sandboxes 구독. 구독하려면 [가입 및 결제](../sandboxes-web/signup.md)를 참고하세요.

## 1단계: 클라우드 샌드박스 만들기

다음 명령을 실행해 샌드박스를 만들고 Docker를 연결하세요.

```console
$ docker offload create
```

Docker Offload가 클라우드 샌드박스를 만들고 Docker 컨텍스트를 `docker-cloud`로 전환합니다. 이 시점부터 `docker` 명령은 로컬 머신이 아니라 클라우드 샌드박스에서 실행됩니다.

어떤 컨텍스트가 선택되었는지 확인하려면 다음과 같이 하세요.

```console
$ docker context ls
```

## 2단계: 컨테이너 실행하기

컨테이너를 실행해 Docker Offload가 작동하는지 확인하세요.

```console
$ docker run --rm hello-world
```

컨테이너는 클라우드 샌드박스에서 실행되고 출력은 터미널로 스트리밍됩니다. Docker Offload가 작동하면 출력에 `Hello from Docker!`가 표시됩니다.

먼저 `docker offload create`를 실행하지 않고 샌드박스에 명령 하나만 보낼 수도 있습니다.
`--cloud` 플래그는 해당 명령을 클라우드에서 실행하고 컨텍스트는 변경하지 않습니다.

```console
$ docker --cloud build .
$ docker --cloud run --rm hello-world
```

아직 샌드박스가 없으면 `docker --cloud`가 샌드박스를 만듭니다.

!!! important "Important"

    `--cloud`는 전역 플래그이므로 하위 명령 앞에 옵니다. `docker run --cloud hello-world`처럼 뒤에 전달하면 `unknown flag: --cloud` 오류로 실패합니다.

## 3단계: 샌드박스 확인하기

[Docker Sandboxes 웹 콘솔](https://sandboxes.docker.com/)에서 시간당 가격을 포함한 샌드박스 정보를 볼 수 있으며, 샌드박스 이름은 `offload-`로 시작합니다.

계정당 한 번에 하나의 Docker Offload 샌드박스를 사용합니다. 샌드박스가 있는 상태에서 `docker offload create`를 실행하면 Docker Offload는 두 번째 샌드박스를 만들지 않고 기존 샌드박스에 연결합니다. 이 방식으로 여러 머신에서 작업할 수 있습니다.

샌드박스의 상태와 샌드박스에 대한 연결을 확인하려면 다음과 같이 하세요.

```console
$ docker offload status

  Account: <your-account>

  Sandbox
    ID: sbx_001m49455jm42x4v6epbg8kd5fy
    State: Running
    Created: 4 minutes ago

  This machine
    State: Started (Active)
    Session started: 4 minutes ago
    Idle detection: on (5m)
    Kept awake by: checking activity
```

출력은 계정의 모든 머신이 공유하는 샌드박스와 이 머신의 샌드박스 연결을 구분해 보여 줍니다. 각 필드의 의미는 [클라우드 샌드박스의 상태 확인하기](sandboxes.md#check-the-status-of-your-cloud-sandbox)를 참고하세요.

## 4단계: 로컬 컨테이너에 접근하기

샌드박스를 만들어도 로컬 컨테이너는 중지되지 않지만, Docker 명령이 적용되는 컨테이너가 바뀝니다. 컨텍스트가 `docker-cloud`인 동안에는 다음과 같습니다.

- `docker ps -a`는 로컬 컨테이너가 아니라 샌드박스의 컨테이너를 나열합니다.
- 로컬 컨테이너가 게시한 포트는 `docker-cloud` 컨텍스트를 통해 접근할 수 없습니다.

Docker Offload를 벗어나지 않고 로컬 컨테이너로 작업하려면 로컬 컨텍스트를 명시적으로 전달하세요.

```console
$ docker --context desktop-linux ps -a
```

샌드박스의 컨테이너가 게시한 포트는 사용자의 머신으로 전달되므로, 로컬 컨테이너의 포트와 같은 방식으로 접근할 수 있습니다. 자세한 내용은 [포트와 파일](sandboxes.md#ports-and-files)을 참고하세요.

## 5단계: Docker Offload 중지하기

작업이 끝나면 Docker Offload를 중지하세요.

```console
$ docker offload stop
```

Docker 컨텍스트는 즉시 이전 컨텍스트로 다시 전환되고, 샌드박스는 백그라운드에서 일시 중지됩니다. 로컬 컨테이너와 그 컨테이너가 게시한 포트를 다시 사용할 수 있습니다.

중지해도 작업 내용은 사라지지 않습니다. 샌드박스는 컨테이너, 이미지, 볼륨을 유지하므로 중단한 지점부터 재개할 수 있습니다. 무엇이 보존되고 과금이 어떻게 중지되는지는 [샌드박스 관리하기](sandboxes.md)를 참고하세요.

중지하는 것을 잊어도 5분 동안 활동이 없으면 샌드박스가 스스로 일시 중지됩니다. 이 기간을 변경하거나 기능을 끄려면 [샌드박스가 일시 중지되는 시점 제어하기](sandboxes.md#control-when-your-cloud-sandbox-pauses)를 참고하세요.

중단한 지점부터 이어 가려면 `docker start`나 `docker run`처럼 샌드박스가 필요한 명령을 실행하세요. 그러면 샌드박스가 재개됩니다.

## 6단계: 클라우드 샌드박스 삭제하기

샌드박스와 그 안의 모든 것을 삭제하려면 다음을 실행하세요.

```console
$ docker offload rm
```

샌드박스는 Docker Sandboxes 웹 콘솔에서도 제거됩니다.

## 다음 단계

- [Docker Offload CLI 레퍼런스를 살펴봅니다](../reference/cli/docker/offload/index.md).
- [Docker Offload의 작동 방식을 알아봅니다](core-concepts.md)
- 재개와 삭제를 포함해 [샌드박스를 관리](sandboxes.md)합니다
- [Docker Offload 사용을 최적화합니다](optimize.md)
