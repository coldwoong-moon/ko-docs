<!-- 원문: https://docs.docker.com/reference/cli/docker/checkpoint/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker checkpoint

| 설명 | 체크포인트 관리 |
| - | - |
| **사용법** | `docker checkpoint` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

체크포인트 및 복원(Checkpoint and Restore)은 체크포인트를 지정하여 실행 중인 컨테이너를 고정(freeze)할 수 있는 실험적 기능으로, 컨테이너 상태를 디스크의 파일 모음으로 바꿉니다. 나중에 고정된 시점부터 컨테이너를 복원할 수 있습니다.

이는 이 기능의 외부 의존성인 [CRIU](https://criu.org)라는 도구를 사용하여 이루어집니다. Docker의 체크포인트 및 복원 역사에 대한 좋은 개요는 이 [Kubernetes 블로그 글](https://kubernetes.io/blog/2015/07/how-did-quake-demo-from-dockercon-work/)에서 볼 수 있습니다.

### CRIU 설치

Debian 시스템을 사용하는 경우 CRIU PPA를 추가하고 [CRIU launchpad에서](https://launchpad.net/~criu/+archive/ubuntu/ppa) `apt-get`으로 설치할 수 있습니다.

또는 [소스에서 CRIU를 빌드](https://criu.org/Installation)할 수 있습니다.

Docker에서 체크포인트 및 복원을 실행하려면 CRIU 버전 2.0 이상이 필요합니다.

### 체크포인트 및 복원의 사용 사례

이 기능은 현재 단일 호스트에서의 체크포인트 및 복원 사용 사례에 중점을 둡니다. 몇 가지 예는 다음과 같습니다.

- 컨테이너를 중지/시작하지 않고 호스트 머신 재시작
- 시작이 느린 애플리케이션의 시작 시간 단축
- 프로세스를 이전 시점으로 "되감기"
- 실행 중인 프로세스의 "포렌식 디버깅"

Docker 외부에서 체크포인트 및 복원의 또 다른 주요 사용 사례는 한 머신에서 다른 머신으로 서버를 라이브 마이그레이션하는 것입니다. 현재 구현으로도 가능하지만 지금은 우선순위가 아닙니다(따라서 워크플로가 이 작업에 최적화되어 있지 않습니다).

### 체크포인트 및 복원 사용

세 개의 하위 명령이 있는 새로운 최상위 명령 `docker checkpoint`가 도입되었습니다.

- `docker checkpoint create` (새 체크포인트를 생성합니다)
- `docker checkpoint ls` (기존 체크포인트를 나열합니다)
- `docker checkpoint rm` (기존 체크포인트를 삭제합니다)

또한 `docker container start` 명령에 `--checkpoint` 플래그가 추가되었습니다.

`docker checkpoint create`의 옵션은 다음과 같습니다.

```console
Usage:  docker checkpoint create [OPTIONS] CONTAINER CHECKPOINT

Create a checkpoint from a running container

  --leave-running=false    Leave the container running after checkpoint
  --checkpoint-dir         Use a custom checkpoint storage directory
```

컨테이너를 복원하려면 다음과 같이 합니다.

```console
Usage:  docker start --checkpoint CHECKPOINT_ID [OTHER OPTIONS] CONTAINER
```

컨테이너에서 체크포인트 및 복원을 사용하는 예제는 다음과 같습니다.

```console
$ docker run --security-opt=seccomp:unconfined --name cr -d busybox /bin/sh -c 'i=0; while true; do echo $i; i=$(expr $i + 1); sleep 1; done'
abc0123

$ docker checkpoint create cr checkpoint1

# <later>
$ docker start --checkpoint checkpoint1 cr
abc0123
```

이 프로세스는 증가하는 카운터를 표준 출력에 기록하기만 합니다. 실행/체크포인트/복원 사이에 `docker logs`를 실행하면, 카운터가 프로세스 실행 중에는 증가하고, 고정된 동안에는 멈추며, 복원하면 멈춘 지점부터 다시 이어지는 것을 볼 수 있습니다.

### 알려진 제한 사항

`seccomp`는 매우 최신 커널의 CRIU에서만 지원됩니다.

외부 터미널(즉, `docker run -t ..`)은 지원되지 않습니다. 외부 터미널이 있는 컨테이너의 체크포인트를 생성하려고 하면 실패합니다.

```console
$ docker checkpoint create cr checkpoint1
Error response from daemon: Cannot checkpoint container c1: rpc error: code = 2 desc = exit status 1: "criu failed: type NOTIFY errno 0\nlog file: /var/lib/docker/containers/eb62ebdbf237ce1a8736d2ae3c7d88601fc0a50235b0ba767b559a1f3c5a600b/checkpoints/checkpoint1/criu.work/dump.log\n"

$ cat /var/lib/docker/containers/eb62ebdbf237ce1a8736d2ae3c7d88601fc0a50235b0ba767b559a1f3c5a600b/checkpoints/checkpoint1/criu.work/dump.log
Error (mount.c:740): mnt: 126:./dev/console doesn't have a proper root mount
```

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker checkpoint create`](create.md) | 실행 중인 컨테이너에서 체크포인트 생성 |
| [`docker checkpoint ls`](ls.md) | 컨테이너의 체크포인트 목록 표시 |
| [`docker checkpoint rm`](rm.md) | 체크포인트 제거 |
