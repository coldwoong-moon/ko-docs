<!-- 원문: https://docs.docker.com/engine/daemon/embedded-containerd/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 데몬에서 containerd 실행하기

Docker Engine 29.7.0부터 Docker 데몬은 `dockerd`와 같은 프로세스에서 containerd를 실행할 수 있습니다. 기본적으로 데몬은 containerd를 별도의 프로세스로 시작하고 관리합니다.

!!! caution "Caution"

    내장 containerd는 실험적 기능입니다. 동작이 바뀌거나 향후 릴리스에서 기능이 제거될 수 있습니다.

내장 모드는 데몬이 containerd를 시작하고 통신하는 방식을 변경합니다. 내장 서버는 여전히 containerd 소켓에서 수신 대기하지만, 데몬과 BuildKit은 대신 인메모리 연결을 통해 접근합니다. 태스크 shim은 계속 별도의 프로세스로 실행되며 소켓을 통해 연결합니다.

성능 이점은 Docker가 containerd 이미지 저장소를 사용할 때 가장 큽니다. 모든 이미지 상호 작용은 메타데이터 요청과 이미지 매니페스트, 구성, 레이어를 이루는 바이트 모두에 containerd의 콘텐츠 API를 사용합니다. 별도의 containerd 프로세스는 이런 읽기와 쓰기를 Unix 소켓이나 명명된 파이프를 통과하는 gRPC 메시지로 나눕니다. 내장 모드는 같은 메시지를 인메모리 연결로 보내므로, 데이터가 많은 이 경로에서 운영 체제 소켓 호출과 커널 전송을 피합니다.

내장 서버에는 컨테이너 런타임 인터페이스(CRI)가 포함되지 않습니다. `embedded-containerd`와 `cri-containerd`를 동시에 활성화할 수 없습니다.

## 내장 containerd 활성화하기

[데몬 구성 파일](index.md#configuration-file)에 `embedded-containerd` 기능을 추가합니다.

```json
{
  "features": {
    "embedded-containerd": true
  }
}
```

Docker 데몬을 다시 시작합니다.

```console
$ sudo systemctl restart docker
```

`embedded-containerd` 기능은 `--containerd` 데몬 플래그로 설정한 containerd 주소보다 우선합니다. 이 동작 덕분에 containerd 주소를 설정하는 패키지 서비스 구성이 내장 containerd의 시작을 막지 않습니다.

!!! important "Important"

    내장 containerd는 Docker 데이터 루트 아래에 상태를 보관하며, 기본값은 `/var/lib/docker/containerd/daemon`입니다. 호스트에 설치된 containerd는 `/var/lib/containerd` 같은 다른 곳에 자체 상태를 보관합니다. 데몬이 이전에 그런 containerd를 사용했다면 거기에 저장된 컨테이너와 이미지는 내장 모드에서 사용할 수 없습니다.

`dockerd`를 수동으로 시작할 때 이 기능을 활성화할 수도 있습니다.

```console
$ sudo dockerd --feature embedded-containerd
```

## 구성 확인하기

`docker info`를 실행해 실험적 모드 경고를 확인합니다.

```console
$ docker info
...
NOTE: Running with experimental embedded-containerd mode. In a future release,
this mode may be used by default when no system containerd is available, rather
than starting and supervising a separate containerd process. The option used to
enable this mode may also change.
```

## 내장 containerd에 직접 연결하기

내장 서버는 `ctr`과 `nerdctl` 같은 containerd 클라이언트를 위한 엔드포인트를 제공합니다. Linux에서 엔드포인트는 `<exec-root>/containerd/containerd.sock`입니다. 기본 데몬 구성에서 이 경로는 다음과 같습니다.

```text
/var/run/docker/containerd/containerd.sock
```

Windows에서 서버는 기본적으로 명명된 파이프를 사용합니다. 엔드포인트 주소는 Docker 데몬 시작 로그에서 확인하세요.

Docker Engine은 기본적으로 컨테이너를 `moby` containerd 네임스페이스에 저장합니다. 예를 들어 Linux에서 `ctr`을 사용해 나열하려면 다음과 같이 합니다.

```console
$ sudo ctr --address /var/run/docker/containerd/containerd.sock \
  --namespace moby containers list
```

!!! warning "Warning"

    엔드포인트는 디버깅에 유용하지만 그 뒤의 상태는 데몬이 소유합니다. 범용 containerd 엔드포인트로 취급하지 마세요. 주소와 네임스페이스의 레이아웃은 바뀔 수 있으며, 다른 클라이언트가 만든 변경이 데몬과 충돌할 수 있습니다.
