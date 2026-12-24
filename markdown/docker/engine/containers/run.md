<!-- 원문: https://docs.docker.com/engine/containers/run/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너 실행하기

Docker는 격리된 컨테이너에서 프로세스를 실행합니다. 컨테이너는 호스트에서 실행되는 프로세스입니다. 호스트는 로컬일 수도 있고 원격일 수도 있습니다. `docker run`을 실행하면 실행되는 컨테이너 프로세스는 자체 파일 시스템, 자체 네트워킹, 호스트와 분리된 자체 격리 프로세스 트리를 가진다는 점에서 격리됩니다.

이 페이지에서는 `docker run` 명령을 사용해 컨테이너를 실행하는 방법을 자세히 설명합니다.

## 일반 형식

`docker run` 명령의 형식은 다음과 같습니다.

```console
$ docker run [OPTIONS] IMAGE[:TAG|@DIGEST] [COMMAND] [ARG...]
```

`docker run` 명령은 컨테이너를 만들 [이미지 참조](#image-references)를 지정해야 합니다.

### 이미지 참조

이미지 참조는 이미지의 이름과 버전입니다. 이미지 참조를 사용해 이미지를 기반으로 컨테이너를 만들거나 실행할 수 있습니다.

- `docker run IMAGE[:TAG][@DIGEST]`
- `docker create IMAGE[:TAG][@DIGEST]`

이미지 태그는 이미지 버전이며, 생략하면 기본값은 `latest`입니다. 태그를 사용해 이미지의 특정 버전으로 컨테이너를 실행하세요. 예를 들어 `ubuntu` 이미지의 `26.04` 버전을 실행하려면 `docker run ubuntu:26.04`를 사용합니다.

#### 이미지 다이제스트

v2 이상의 이미지 형식을 사용하는 이미지에는 다이제스트라는 콘텐츠 주소 지정 식별자가 있습니다. 이미지를 생성하는 데 사용된 입력이 바뀌지 않는 한 다이제스트 값은 예측할 수 있습니다.

다음 예는 `alpine` 이미지에서 `sha256:9cacb71397b640eca97488cf08582ae4e4068513101088e9f96c9814bfda95e0` 다이제스트로 컨테이너를 실행합니다.

```console
$ docker run alpine@sha256:9cacb71397b640eca97488cf08582ae4e4068513101088e9f96c9814bfda95e0 date
```

### 옵션

`[OPTIONS]`를 사용하면 컨테이너의 옵션을 구성할 수 있습니다. 예를 들어 컨테이너에 이름을 지정하거나(`--name`) 백그라운드 프로세스로 실행할 수 있습니다(`-d`). 자원 제약과 네트워킹 같은 것을 제어하는 옵션도 설정할 수 있습니다.

### 명령과 인수

`[COMMAND]`와 `[ARG...]` 위치 인수를 사용해 컨테이너가 시작될 때 실행할 명령과 인수를 지정할 수 있습니다. 예를 들어 `[COMMAND]`로 `sh`를 지정하고 `-i`와 `-t` 플래그를 함께 사용해 컨테이너에서 대화형 셸을 시작할 수 있습니다(선택한 이미지의 `PATH`에 `sh` 실행 파일이 있는 경우).

```console
$ docker run -it IMAGE sh
```

!!! note "Note"

    Docker 시스템 구성에 따라 `docker run` 명령 앞에 `sudo`를 붙여야 할 수 있습니다. `docker` 명령에 `sudo`를 사용하지 않으려면 시스템 관리자가 `docker`라는 Unix 그룹을 만들고 사용자를 추가할 수 있습니다. 이 구성에 대한 자세한 내용은 사용하는 운영 체제의 Docker 설치 문서를 참고하세요.

## 포그라운드와 백그라운드

컨테이너를 시작하면 기본적으로 포그라운드에서 실행됩니다. 대신 백그라운드에서 컨테이너를 실행하려면 `--detach`(또는 `-d`) 플래그를 사용할 수 있습니다. 그러면 터미널 창을 차지하지 않고 컨테이너가 시작됩니다.

```console
$ docker run -d <IMAGE>
```

컨테이너가 백그라운드에서 실행되는 동안 다른 CLI 명령을 사용해 컨테이너와 상호 작용할 수 있습니다. 예를 들어 `docker logs`로 컨테이너의 로그를 볼 수 있고, `docker attach`로 컨테이너를 포그라운드로 가져올 수 있습니다.

```console
$ docker run -d nginx
0246aa4d1448a401cabd2ce8f242192b6e7af721527e48a810463366c7ff54f1
$ docker ps
CONTAINER ID   IMAGE     COMMAND                  CREATED         STATUS        PORTS     NAMES
0246aa4d1448   nginx     "/docker-entrypoint.…"   2 seconds ago   Up 1 second   80/tcp    pedantic_liskov
$ docker logs -n 5 0246aa4d1448
2023/11/06 15:58:23 [notice] 1#1: start worker process 33
2023/11/06 15:58:23 [notice] 1#1: start worker process 34
2023/11/06 15:58:23 [notice] 1#1: start worker process 35
2023/11/06 15:58:23 [notice] 1#1: start worker process 36
2023/11/06 15:58:23 [notice] 1#1: start worker process 37
$ docker attach 0246aa4d1448
^C
2023/11/06 15:58:40 [notice] 1#1: signal 2 (SIGINT) received, exiting
...
```

포그라운드와 백그라운드 모드에 관련된 `docker run` 플래그에 대한 자세한 내용은 다음을 참고하세요.

- [`docker run --detach`](https://docs.docker.com/reference/cli/docker/container/run/#detach): 컨테이너를 백그라운드에서 실행합니다.
- [`docker run --attach`](https://docs.docker.com/reference/cli/docker/container/run/#attach): `stdin`, `stdout`, `stderr`에 연결합니다.
- [`docker run --tty`](https://docs.docker.com/reference/cli/docker/container/run/#tty): 의사 TTY를 할당합니다.
- [`docker run --interactive`](https://docs.docker.com/reference/cli/docker/container/run/#interactive): 연결되지 않아도 `stdin`을 열어 둡니다.

백그라운드 컨테이너에 다시 연결하는 방법에 대한 자세한 내용은 [`docker attach`](https://docs.docker.com/reference/cli/docker/container/attach/)를 참고하세요.

## 컨테이너 식별

컨테이너는 세 가지 방법으로 식별할 수 있습니다.

| 식별자 유형       | 값 예                                                      |
|:----------------------|:-------------------------------------------------------------------|
| UUID 긴 식별자  | `f78375b1c487e03c9438c729345e54db9d20cfa2ac1fc3494b6eb60872e74778` |
| UUID 짧은 식별자 | `f78375b1c487`                                                     |
| 이름                  | `evil_ptolemy`                                                     |

UUID 식별자는 데몬이 컨테이너에 할당하는 임의의 ID입니다.

데몬은 컨테이너의 임의 문자열 이름을 자동으로 생성합니다. [`--name` 플래그](https://docs.docker.com/reference/cli/docker/container/run/#name)를 사용해 사용자 지정 이름을 정의할 수도 있습니다. `name`을 정의하는 것은 컨테이너에 의미를 부여하는 편리한 방법입니다. `name`을 지정하면 사용자 정의 네트워크에서 컨테이너를 참조할 때 사용할 수 있습니다. 백그라운드와 포그라운드 Docker 컨테이너 모두에서 동작합니다.

컨테이너 식별자는 이미지 참조와 같은 것이 아닙니다. 이미지 참조는 컨테이너를 실행할 때 어떤 이미지를 사용할지 지정합니다. `nginx:alpine` 이미지를 기반으로 한 컨테이너에서 셸을 열기 위해 `docker exec nginx:alpine sh`를 실행할 수는 없습니다. `docker exec`는 이미지가 아니라 컨테이너 식별자(이름 또는 ID)를 기대하기 때문입니다.

컨테이너가 사용하는 이미지는 컨테이너의 식별자가 아니지만, `--filter` 플래그를 사용하면 어떤 이미지를 사용하는 컨테이너의 ID를 알아낼 수 있습니다. 예를 들어 다음 `docker ps` 명령은 `nginx:alpine` 이미지를 기반으로 실행 중인 모든 컨테이너의 ID를 가져옵니다.

```console
$ docker ps -q --filter ancestor=nginx:alpine
```

필터 사용에 대한 자세한 내용은 [필터링](../cli/filter.md)을 참고하세요.

## 컨테이너 네트워킹

컨테이너는 기본적으로 네트워킹이 활성화되어 있으며 밖으로 나가는 연결을 만들 수 있습니다. 서로 통신해야 하는 여러 컨테이너를 실행한다면 사용자 지정 네트워크를 만들고 컨테이너를 그 네트워크에 연결할 수 있습니다.

여러 컨테이너가 같은 사용자 지정 네트워크에 연결되면 컨테이너 이름을 DNS 호스트 이름으로 사용해 서로 통신할 수 있습니다. 다음 예는 `my-net`이라는 사용자 지정 네트워크를 만들고 그 네트워크에 연결되는 두 컨테이너를 실행합니다.

```console
$ docker network create my-net
$ docker run -d --name web --network my-net nginx:alpine
$ docker run --rm -it --network my-net busybox
/ # ping web
PING web (172.18.0.2): 56 data bytes
64 bytes from 172.18.0.2: seq=0 ttl=64 time=0.326 ms
64 bytes from 172.18.0.2: seq=1 ttl=64 time=0.257 ms
64 bytes from 172.18.0.2: seq=2 ttl=64 time=0.281 ms
^C
--- web ping statistics ---
3 packets transmitted, 3 packets received, 0% packet loss
round-trip min/avg/max = 0.257/0.288/0.326 ms
```

컨테이너 네트워킹에 대한 자세한 내용은 [네트워킹 개요](../network/index.md)를 참고하세요.

## 파일 시스템 마운트

기본적으로 컨테이너의 데이터는 임시적인 쓰기 가능 컨테이너 레이어에 저장됩니다. 컨테이너를 제거하면 데이터도 제거됩니다. 컨테이너에서 영속적인 데이터를 사용하려면 파일 시스템 마운트를 사용해 데이터를 호스트 시스템에 영속적으로 저장할 수 있습니다. 파일 시스템 마운트를 사용하면 컨테이너와 호스트 간에 데이터를 공유할 수도 있습니다.

Docker는 두 가지 주요 마운트 범주를 지원합니다.

- 볼륨 마운트
- 바인드 마운트

볼륨 마운트는 컨테이너의 데이터를 영속적으로 저장하고 컨테이너 간에 데이터를 공유하는 데 적합합니다. 반면 바인드 마운트는 컨테이너와 호스트 간에 데이터를 공유하기 위한 것입니다.

`docker run` 명령에 `--mount` 플래그를 사용해 컨테이너에 파일 시스템 마운트를 추가할 수 있습니다.

다음 절에서는 볼륨과 바인드 마운트를 만드는 방법의 기본 예를 보여 줍니다. 더 자세한 예와 설명은 문서의 [스토리지 섹션](../storage/index.md)을 참고하세요.

### 볼륨 마운트

볼륨 마운트를 만들려면 다음과 같이 합니다.

```console
$ docker run --mount source=<VOLUME_NAME>,target=[PATH] [IMAGE] [COMMAND...]
```

이 경우 `--mount` 플래그는 `source`와 `target` 두 매개변수를 받습니다. `source` 매개변수의 값은 볼륨의 이름입니다. `target`의 값은 컨테이너 안에서 볼륨이 마운트되는 위치입니다. 볼륨을 만들고 나면 컨테이너를 중지하거나 제거하더라도 볼륨에 쓴 모든 데이터가 유지됩니다.

```console
$ docker run --rm --mount source=my_volume,target=/foo busybox \
  echo "hello, volume!" > /foo/hello.txt
$ docker run --mount source=my_volume,target=/bar busybox
  cat /bar/hello.txt
hello, volume!
```

`target`은 항상 `/src/docs` 같은 절대 경로여야 합니다. 절대 경로는 `/`(슬래시)로 시작합니다. 볼륨 이름은 영숫자 문자로 시작해야 하며, 그 뒤에 `a-z0-9`, `_`(밑줄), `.`(마침표), `-`(하이픈)이 올 수 있습니다.

### 바인드 마운트

바인드 마운트를 만들려면 다음과 같이 합니다.

```console
$ docker run -it --mount type=bind,source=[PATH],target=[PATH] busybox
```

이 경우 `--mount` 플래그는 세 매개변수를 받습니다. 유형(`bind`)과 두 개의 경로입니다. `source` 경로는 컨테이너에 바인드 마운트하려는 호스트의 위치입니다. `target` 경로는 컨테이너 안의 마운트 대상입니다.

기본적으로 바인드 마운트에는 소스 경로가 데몬 호스트에 존재해야 합니다. 소스 경로가 존재하지 않으면 오류가 반환됩니다. 소스 경로가 없을 때 데몬 호스트에 만들려면 `bind-create-src` 옵션을 사용합니다.

```console
$ docker run -it --mount type=bind,source=[PATH],target=[PATH],bind-create-src busybox
```

바인드 마운트는 기본적으로 읽기-쓰기입니다. 즉 컨테이너에서 마운트된 위치의 파일을 읽고 쓸 수 있습니다. 파일 추가나 편집 같은 변경 사항은 호스트 파일 시스템에 반영됩니다.

```console
$ docker run -it --mount type=bind,source=.,target=/foo busybox
/ # echo "hello from container" > /foo/hello.txt
/ # exit
$ cat hello.txt
hello from container
```

## 종료 상태

`docker run`의 종료 코드는 컨테이너가 실행에 실패한 이유나 종료된 이유에 대한 정보를 제공합니다. 다음 절에서는 여러 컨테이너 종료 코드 값의 의미를 설명합니다.

### 125

종료 코드 `125`는 Docker 데몬 자체에 오류가 있음을 나타냅니다.

```console
$ docker run --foo busybox; echo $?

flag provided but not defined: --foo
See 'docker run --help'.
125
```

### 126

종료 코드 `126`은 지정한 컨테이너 명령을 호출할 수 없음을 나타냅니다. 다음 예에서 컨테이너 명령은 `/etc`입니다.

```console
$ docker run busybox /etc; echo $?

docker: Error response from daemon: Container command '/etc' could not be invoked.
126
```

### 127

종료 코드 `127`은 컨테이너 명령을 찾을 수 없음을 나타냅니다.

```console
$ docker run busybox foo; echo $?

docker: Error response from daemon: Container command 'foo' not found or does not exist.
127
```

### 그 밖의 종료 코드

`125`, `126`, `127`이 아닌 모든 종료 코드는 제공한 컨테이너 명령의 종료 코드를 나타냅니다.

```console
$ docker run busybox /bin/sh -c 'exit 3'
$ echo $?
3
```

## 자원에 대한 런타임 제약

운영자는 컨테이너의 성능 매개변수도 조정할 수 있습니다.

| 옵션                       | 설명 |
|:---------------------------|:-----|
| `-m`, `--memory=""`        | 메모리 제한입니다(형식: `<number>[<unit>]`). 숫자는 양의 정수입니다. 단위는 `b`, `k`, `m`, `g` 가운데 하나일 수 있습니다. 최솟값은 6M입니다. |
| `--memory-swap=""`         | 전체 메모리 제한입니다(메모리 + 스왑, 형식: `<number>[<unit>]`). 숫자는 양의 정수입니다. 단위는 `b`, `k`, `m`, `g` 가운데 하나일 수 있습니다. |
| `--memory-reservation=""`  | 메모리 소프트 제한입니다(형식: `<number>[<unit>]`). 숫자는 양의 정수입니다. 단위는 `b`, `k`, `m`, `g` 가운데 하나일 수 있습니다. |
| `-c`, `--cpu-shares=0`     | CPU 배분(상대적 가중치) |
| `--cpus=0.000`             | CPU 수입니다. 숫자는 소수입니다. 0.000은 제한이 없음을 뜻합니다. |
| `--cpu-period=0`           | CPU CFS(Completely Fair Scheduler) 기간을 제한합니다. |
| `--cpuset-cpus=""`         | 실행을 허용할 CPU입니다(0-3, 0,1). |
| `--cpuset-mems=""`         | 실행을 허용할 메모리 노드(MEM)입니다(0-3, 0,1). NUMA 시스템에서만 효과가 있습니다. |
| `--cpu-quota=0`            | CPU CFS(Completely Fair Scheduler) 할당량을 제한합니다. |
| `--cpu-rt-period=0`        | CPU 실시간 기간을 제한합니다. 마이크로초 단위입니다. 부모 cgroup이 설정되어 있어야 하며 부모보다 클 수 없습니다. rtprio ulimit도 확인하세요. |
| `--cpu-rt-runtime=0`       | CPU 실시간 런타임을 제한합니다. 마이크로초 단위입니다. 부모 cgroup이 설정되어 있어야 하며 부모보다 클 수 없습니다. rtprio ulimit도 확인하세요. |
| `--blkio-weight=0`         | 블록 IO 가중치(상대적 가중치)이며 10에서 1000 사이의 가중치 값을 받습니다. |
| `--blkio-weight-device=""` | 블록 IO 가중치입니다(상대적 장치 가중치, 형식: `DEVICE_NAME:WEIGHT`). |
| `--device-read-bps=""`     | 장치의 읽기 속도를 제한합니다(형식: `<device-path>:<number>[<unit>]`). 숫자는 양의 정수입니다. 단위는 `kb`, `mb`, `gb` 가운데 하나일 수 있습니다. |
| `--device-write-bps=""`    | 장치의 쓰기 속도를 제한합니다(형식: `<device-path>:<number>[<unit>]`). 숫자는 양의 정수입니다. 단위는 `kb`, `mb`, `gb` 가운데 하나일 수 있습니다. |
| `--device-read-iops="" `   | 장치의 읽기 속도(초당 IO)를 제한합니다(형식: `<device-path>:<number>`). 숫자는 양의 정수입니다. |
| `--device-write-iops="" `  | 장치의 쓰기 속도(초당 IO)를 제한합니다(형식: `<device-path>:<number>`). 숫자는 양의 정수입니다. |
| `--oom-kill-disable=false` | 컨테이너의 OOM Killer를 비활성화할지 여부입니다. |
| `--oom-score-adj=0`        | 컨테이너의 OOM 우선순위를 조정합니다(-1000에서 1000). |
| `--memory-swappiness=""`   | 컨테이너의 메모리 스왑 성향 동작을 조정합니다. 0에서 100 사이의 정수를 받습니다. |
| `--shm-size=""`            | `/dev/shm`의 크기입니다. 형식은 `<number><unit>`입니다. `number`는 `0`보다 커야 합니다. 단위는 선택 사항이며 `b`(바이트), `k`(킬로바이트), `m`(메가바이트), `g`(기가바이트)일 수 있습니다. 단위를 생략하면 시스템은 바이트를 사용합니다. 크기를 완전히 생략하면 시스템은 `64m`을 사용합니다. |

### 사용자 메모리 제약

사용자 메모리 사용량을 설정하는 방법은 네 가지입니다.

<table>
<thead>
<tr>
<th>옵션</th>
<th>결과</th>
</tr>
</thead>
<tbody>
<tr>
<td class="no-wrap">
<strong>memory=inf, memory-swap=inf</strong> (기본값)
</td>
<td>
컨테이너에 메모리 제한이 없습니다. 컨테이너는 필요한 만큼 메모리를 사용할 수 있습니다.
</td>
</tr>
<tr>
<td class="no-wrap"><strong>memory=L&lt;inf, memory-swap=inf</strong></td>
<td>
(memory를 지정하고 memory-swap을 <code>-1</code>로 설정) 컨테이너는 L바이트를 넘는 메모리를 사용할 수 없지만, 필요한 만큼 스왑을 사용할 수 있습니다(호스트가 스왑 메모리를 지원하는 경우).
</td>
</tr>
<tr>
<td class="no-wrap"><strong>memory=L&lt;inf, memory-swap=2*L</strong></td>
<td>
(memory-swap 없이 memory를 지정) 컨테이너는 L바이트를 넘는 메모리를 사용할 수 없으며, 스왑을 <i>더한</i> 메모리 사용량은 그 두 배입니다.
</td>
</tr>
<tr>
<td class="no-wrap">
<strong>memory=L&lt;inf, memory-swap=S&lt;inf, L&lt;=S</strong>
</td>
<td>
(memory와 memory-swap을 모두 지정) 컨테이너는 L바이트를 넘는 메모리를 사용할 수 없으며, 스왑을 <i>더한</i> 메모리 사용량은 S로 제한됩니다.
</td>
</tr>
</tbody>
</table>

예는 다음과 같습니다.

```console
$ docker run -it ubuntu:26.04 /bin/bash
```

메모리에 대해 아무것도 설정하지 않았습니다. 컨테이너의 프로세스는 필요한 만큼 메모리와 스왑 메모리를 사용할 수 있습니다.

```console
$ docker run -it -m 300M --memory-swap -1 ubuntu:26.04 /bin/bash
```

메모리 제한을 설정하고 스왑 메모리 제한을 비활성화했습니다. 컨테이너의 프로세스는 300M의 메모리와 필요한 만큼의 스왑 메모리를 사용할 수 있습니다(호스트가 스왑 메모리를 지원하는 경우).

```console
$ docker run -it -m 300M ubuntu:26.04 /bin/bash
```

메모리 제한만 설정했습니다. 컨테이너의 프로세스는 300M의 메모리와 300M의 스왑 메모리를 사용할 수 있습니다. 기본적으로 전체 가상 메모리 크기(`--memory-swap`)는 메모리의 두 배로 설정됩니다. 이 경우 메모리 + 스왑은 2*300M이므로 프로세스는 스왑 메모리도 300M 사용할 수 있습니다.

```console
$ docker run -it -m 300M --memory-swap 1G ubuntu:26.04 /bin/bash
```

메모리와 스왑 메모리를 모두 설정했으므로 컨테이너의 프로세스는 300M의 메모리와 700M의 스왑 메모리를 사용할 수 있습니다.

메모리 예약은 메모리를 더 많이 공유할 수 있게 하는 일종의 메모리 소프트 제한입니다. 정상적인 상황에서 컨테이너는 필요한 만큼 메모리를 사용할 수 있으며 `-m`/`--memory` 옵션으로 설정한 하드 제한에만 제약을 받습니다. 메모리 예약이 설정되면 Docker는 메모리 경합이나 메모리 부족을 감지하고 컨테이너가 사용량을 예약 제한으로 줄이도록 강제합니다.

메모리 예약 값은 항상 하드 제한보다 낮게 설정하세요. 그렇지 않으면 하드 제한이 우선합니다. 예약을 0으로 설정하면 예약을 설정하지 않은 것과 같습니다. 기본적으로(예약을 설정하지 않으면) 메모리 예약은 하드 메모리 제한과 같습니다.

메모리 예약은 소프트 제한 기능이며 제한을 초과하지 않는다고 보장하지 않습니다. 대신 이 기능은 메모리 경합이 심할 때 예약 힌트/설정을 기반으로 메모리가 할당되도록 시도합니다.

다음 예는 메모리(`-m`)를 500M으로 제한하고 메모리 예약을 200M으로 설정합니다.

```console
$ docker run -it -m 500M --memory-reservation 200M ubuntu:26.04 /bin/bash
```

이 구성에서 컨테이너가 200M보다 많고 500M보다 적은 메모리를 사용하면, 다음 시스템 메모리 회수에서 컨테이너 메모리를 200M 아래로 줄이려고 시도합니다.

다음 예는 하드 메모리 제한 없이 메모리 예약을 1G로 설정합니다.

```console
$ docker run -it --memory-reservation 1G ubuntu:26.04 /bin/bash
```

컨테이너는 필요한 만큼 메모리를 사용할 수 있습니다. 메모리를 회수할 때마다 컨테이너의 사용량이 예약 값으로 줄어들므로, 메모리 예약 설정은 컨테이너가 오랫동안 너무 많은 메모리를 사용하지 않게 합니다.

기본적으로 메모리 부족(OOM) 오류가 발생하면 커널이 컨테이너의 프로세스를 종료합니다. 이 동작을 바꾸려면 `--oom-kill-disable` 옵션을 사용합니다. `-m/--memory` 옵션도 설정한 컨테이너에서만 OOM killer를 비활성화하세요. `-m` 플래그를 설정하지 않으면 호스트의 메모리가 부족해져 메모리를 확보하기 위해 호스트의 시스템 프로세스를 종료해야 할 수 있습니다.

다음 예는 메모리를 100M으로 제한하고 이 컨테이너의 OOM killer를 비활성화합니다.

```console
$ docker run -it -m 100M --oom-kill-disable ubuntu:26.04 /bin/bash
```

다음 예는 이 플래그를 사용하는 위험한 방법을 보여 줍니다.

```console
$ docker run -it --oom-kill-disable ubuntu:26.04 /bin/bash
```

이 컨테이너의 메모리는 무제한이므로 호스트의 메모리가 부족해져 메모리를 확보하기 위해 시스템 프로세스를 종료해야 할 수 있습니다. `--oom-score-adj` 매개변수를 변경해 시스템의 메모리가 부족할 때 어떤 컨테이너를 종료할지 우선순위를 선택할 수 있습니다. 음수 점수는 종료될 가능성을 낮추고 양수 점수는 높입니다.

### 스왑 성향 제약

기본적으로 컨테이너의 커널은 익명 페이지의 일정 비율을 스왑 아웃할 수 있습니다. 컨테이너에 이 비율을 설정하려면 `--memory-swappiness` 값을 0에서 100 사이로 지정합니다. 값이 0이면 익명 페이지 스와핑이 꺼집니다. 값이 100이면 모든 익명 페이지를 스왑할 수 있도록 설정합니다. 기본적으로 `--memory-swappiness`를 사용하지 않으면 메모리 스왑 성향 값은 부모에서 상속됩니다.

예를 들어 다음과 같이 설정할 수 있습니다.

```console
$ docker run -it --memory-swappiness=0 ubuntu:26.04 /bin/bash
```

`--memory-swappiness` 옵션 설정은 컨테이너의 작업 집합을 유지하고 스와핑으로 인한 성능 저하를 피하려 할 때 유용합니다.

### CPU 배분 제약

기본적으로 모든 컨테이너는 같은 비율의 CPU 주기를 받습니다. 이 비율은 실행 중인 다른 모든 컨테이너의 가중치에 대한 컨테이너의 상대적인 CPU 배분 가중치를 변경해 수정할 수 있습니다.

기본값 1024에서 비율을 수정하려면 `-c`나 `--cpu-shares` 플래그를 사용해 가중치를 2 이상으로 설정합니다. 0으로 설정하면 시스템은 값을 무시하고 기본값 1024를 사용합니다.

이 비율은 CPU 집약적인 프로세스가 실행 중일 때만 적용됩니다. 한 컨테이너의 작업이 유휴 상태이면 다른 컨테이너가 남은 CPU 시간을 사용할 수 있습니다. 실제 CPU 시간은 시스템에서 실행 중인 컨테이너의 수에 따라 달라집니다.

예를 들어 cpu-share가 1024인 컨테이너 하나와 cpu-share가 512로 설정된 컨테이너 두 개가 있다고 가정하겠습니다. 세 컨테이너의 프로세스가 모두 CPU를 100% 사용하려고 하면 첫 번째 컨테이너는 전체 CPU 시간의 50%를 받습니다. cpu-share가 1024인 네 번째 컨테이너를 추가하면 첫 번째 컨테이너는 CPU의 33%만 받습니다. 나머지 컨테이너는 CPU의 16.5%, 16.5%, 33%를 받습니다.

멀티코어 시스템에서는 CPU 시간 배분이 모든 CPU 코어에 분산됩니다. 컨테이너가 CPU 시간의 100% 미만으로 제한되더라도 각 개별 CPU 코어의 100%를 사용할 수 있습니다.

예를 들어 코어가 세 개보다 많은 시스템을 생각해 보세요. 프로세스 하나를 실행하는 컨테이너 `{C0}`를 `-c=512`로 시작하고 프로세스 두 개를 실행하는 다른 컨테이너 `{C1}`을 `-c=1024`로 시작하면, CPU 배분이 다음과 같이 나뉠 수 있습니다.

```text
PID    container	CPU	CPU share
100    {C0}		0	100% of CPU0
101    {C1}		1	100% of CPU1
102    {C1}		2	100% of CPU2
```

### CPU 기간 제약

기본 CPU CFS(Completely Fair Scheduler) 기간은 100ms입니다. `--cpu-period`를 사용해 CPU의 기간을 설정하여 컨테이너의 CPU 사용량을 제한할 수 있습니다. 일반적으로 `--cpu-period`는 `--cpu-quota`와 함께 사용해야 합니다.

예는 다음과 같습니다.

```console
$ docker run -it --cpu-period=50000 --cpu-quota=25000 ubuntu:26.04 /bin/bash
```

CPU가 1개이면 컨테이너가 50ms마다 CPU 50%에 해당하는 실행 시간을 얻을 수 있다는 뜻입니다.

CPU 기간 제약을 설정할 때 `--cpu-period`와 `--cpu-quota`를 사용하는 것 외에도, `--cpus`에 부동소수점 숫자를 지정해 같은 목적을 달성할 수 있습니다. 예를 들어 CPU가 1개이면 `--cpus=0.5`는 `--cpu-period=50000`과 `--cpu-quota=25000`(CPU 50%)을 설정하는 것과 같은 결과를 냅니다.

`--cpus`의 기본값은 `0.000`이며 제한이 없음을 뜻합니다.

자세한 내용은 [대역폭 제한에 대한 CFS 문서](https://www.kernel.org/doc/Documentation/scheduler/sched-bwc.txt)를 참고하세요.

### Cpuset 제약

컨테이너의 실행을 허용할 cpu를 설정할 수 있습니다.

예는 다음과 같습니다.

```console
$ docker run -it --cpuset-cpus="1,3" ubuntu:26.04 /bin/bash
```

컨테이너의 프로세스가 cpu 1과 cpu 3에서 실행될 수 있다는 뜻입니다.

```console
$ docker run -it --cpuset-cpus="0-2" ubuntu:26.04 /bin/bash
```

컨테이너의 프로세스가 cpu 0, cpu 1, cpu 2에서 실행될 수 있다는 뜻입니다.

컨테이너의 실행을 허용할 mem을 설정할 수 있습니다. NUMA 시스템에서만 효과가 있습니다.

예는 다음과 같습니다.

```console
$ docker run -it --cpuset-mems="1,3" ubuntu:26.04 /bin/bash
```

이 예는 컨테이너의 프로세스가 메모리 노드 1과 3의 메모리만 사용하도록 제한합니다.

```console
$ docker run -it --cpuset-mems="0-2" ubuntu:26.04 /bin/bash
```

이 예는 컨테이너의 프로세스가 메모리 노드 0, 1, 2의 메모리만 사용하도록 제한합니다.

### CPU 할당량 제약

`--cpu-quota` 플래그는 컨테이너의 CPU 사용량을 제한합니다. 기본값 0은 컨테이너가 CPU 자원(CPU 1개)의 100%를 사용할 수 있게 합니다. CFS(Completely Fair Scheduler)는 실행 중인 프로세스의 자원 할당을 처리하며 커널이 사용하는 기본 Linux 스케줄러입니다. 컨테이너를 CPU 자원의 50%로 제한하려면 이 값을 50000으로 설정하세요. CPU가 여러 개이면 필요에 따라 `--cpu-quota`를 조정하세요. 자세한 내용은 [대역폭 제한에 대한 CFS 문서](https://www.kernel.org/doc/Documentation/scheduler/sched-bwc.txt)를 참고하세요.

### 블록 IO 대역폭(Blkio) 제약

기본적으로 모든 컨테이너는 같은 비율의 블록 IO 대역폭(blkio)을 받습니다. 이 비율은 500입니다. 이 비율을 수정하려면 `--blkio-weight` 플래그를 사용해 실행 중인 다른 모든 컨테이너의 가중치에 대한 컨테이너의 상대적인 blkio 가중치를 변경합니다.

!!! note "Note"

    blkio 가중치 설정은 직접 IO에서만 사용할 수 있습니다. 버퍼링된 IO는 현재 지원되지 않습니다.

`--blkio-weight` 플래그는 가중치를 10에서 1000 사이의 값으로 설정할 수 있습니다. 예를 들어 아래 명령은 blkio 가중치가 다른 컨테이너 두 개를 만듭니다.

```console
$ docker run -it --name c1 --blkio-weight 300 ubuntu:26.04 /bin/bash
$ docker run -it --name c2 --blkio-weight 600 ubuntu:26.04 /bin/bash
```

예를 들어 다음과 같이 두 컨테이너에서 동시에 블록 IO를 수행하면 다음을 확인할 수 있습니다.

```console
$ time dd if=/mnt/zerofile of=test.out bs=1M count=1024 oflag=direct
```

시간의 비율이 두 컨테이너의 blkio 가중치 비율과 같습니다.

`--blkio-weight-device="DEVICE_NAME:WEIGHT"` 플래그는 특정 장치의 가중치를 설정합니다. `DEVICE_NAME:WEIGHT`는 콜론으로 구분된 장치 이름과 가중치가 들어 있는 문자열입니다. 예를 들어 `/dev/sda` 장치의 가중치를 `200`으로 설정하려면 다음과 같이 합니다.

```console
$ docker run -it \
    --blkio-weight-device "/dev/sda:200" \
    ubuntu
```

`--blkio-weight`와 `--blkio-weight-device`를 모두 지정하면 Docker는 `--blkio-weight`를 기본 가중치로 사용하고, `--blkio-weight-device`를 사용해 특정 장치에서 이 기본값을 새 값으로 재정의합니다. 다음 예는 기본 가중치 `300`을 사용하고 `/dev/sda`에서 이 기본값을 재정의해 가중치를 `200`으로 설정합니다.

```console
$ docker run -it \
    --blkio-weight 300 \
    --blkio-weight-device "/dev/sda:200" \
    ubuntu
```

`--device-read-bps` 플래그는 장치의 읽기 속도(초당 바이트)를 제한합니다. 예를 들어 이 명령은 컨테이너를 만들고 `/dev/sda`에서 읽는 속도를 초당 `1mb`로 제한합니다.

```console
$ docker run -it --device-read-bps /dev/sda:1mb ubuntu
```

`--device-write-bps` 플래그는 장치의 쓰기 속도(초당 바이트)를 제한합니다. 예를 들어 이 명령은 컨테이너를 만들고 `/dev/sda`에 쓰는 속도를 초당 `1mb`로 제한합니다.

```console
$ docker run -it --device-write-bps /dev/sda:1mb ubuntu
```

두 플래그 모두 `<device-path>:<limit>[unit]` 형식으로 제한을 받습니다. 읽기와 쓰기 속도는 모두 양의 정수여야 합니다. 속도는 `kb`(킬로바이트), `mb`(메가바이트), `gb`(기가바이트)로 지정할 수 있습니다.

`--device-read-iops` 플래그는 장치의 읽기 속도(초당 IO)를 제한합니다. 예를 들어 이 명령은 컨테이너를 만들고 `/dev/sda`에서 읽는 속도를 초당 `1000` IO로 제한합니다.

```console
$ docker run -it --device-read-iops /dev/sda:1000 ubuntu
```

`--device-write-iops` 플래그는 장치의 쓰기 속도(초당 IO)를 제한합니다. 예를 들어 이 명령은 컨테이너를 만들고 `/dev/sda`에 쓰는 속도를 초당 `1000` IO로 제한합니다.

```console
$ docker run -it --device-write-iops /dev/sda:1000 ubuntu
```

두 플래그 모두 `<device-path>:<limit>` 형식으로 제한을 받습니다. 읽기와 쓰기 속도는 모두 양의 정수여야 합니다.

## 추가 그룹

```console
--group-add: Add additional groups to run as
```

기본적으로 docker 컨테이너 프로세스는 지정한 사용자에 대해 조회된 보조 그룹으로 실행됩니다. 그 그룹 목록에 더 추가하려면 이 플래그를 사용할 수 있습니다.

```console
$ docker run --rm --group-add audio --group-add nogroup --group-add 777 busybox id

uid=0(root) gid=0(root) groups=10(wheel),29(audio),99(nogroup),777
```

## 런타임 권한과 Linux 권한(capability)

| 옵션           | 설명 |
|:---------------|:-----|
| `--cap-add`    | Linux 권한을 추가합니다. |
| `--cap-drop`   | Linux 권한을 제거합니다. |
| `--privileged` | 이 컨테이너에 확장된 권한을 부여합니다. |
| `--device=[]`  | `--privileged` 플래그 없이 컨테이너 안에서 장치를 실행할 수 있게 합니다. |

기본적으로 Docker 컨테이너는 "비특권" 상태이며, 예를 들어 Docker 컨테이너 안에서 Docker 데몬을 실행할 수 없습니다. 기본적으로 컨테이너는 어떤 장치에도 접근할 수 없지만, "특권" 컨테이너에는 모든 장치에 대한 접근 권한이 주어지기 때문입니다([cgroups devices](https://www.kernel.org/doc/Documentation/cgroup-v1/devices.txt) 문서를 참고하세요).

`--privileged` 플래그는 컨테이너에 모든 권한을 부여합니다. 운영자가 `docker run --privileged`를 실행하면 Docker는 호스트의 모든 장치에 대한 접근을 활성화하고, 호스트에서 컨테이너 외부로 실행되는 프로세스와 거의 같은 수준의 호스트 접근을 컨테이너에 허용하도록 AppArmor나 SELinux를 재구성합니다. 이 플래그는 주의해서 사용하세요. `--privileged` 플래그에 대한 자세한 내용은 [`docker run` 레퍼런스](https://docs.docker.com/reference/cli/docker/container/run/#privileged)를 참고하세요.

특정 장치에 대한 접근을 제한하려면 `--device` 플래그를 사용할 수 있습니다. 이 플래그로 컨테이너 안에서 접근할 수 있는 하나 이상의 장치를 지정할 수 있습니다.

```console
$ docker run --device=/dev/snd:/dev/snd ...
```

기본적으로 컨테이너는 이 장치에 `read`, `write`, `mknod`를 할 수 있습니다. 각 `--device` 플래그에 세 번째 `:rwm` 옵션 집합을 사용해 이를 재정의할 수 있습니다.

```console
$ docker run --device=/dev/sda:/dev/xvdc --rm -it ubuntu fdisk  /dev/xvdc

Command (m for help): q
$ docker run --device=/dev/sda:/dev/xvdc:r --rm -it ubuntu fdisk  /dev/xvdc
You will not be able to write the partition table.

Command (m for help): q

$ docker run --device=/dev/sda:/dev/xvdc:w --rm -it ubuntu fdisk  /dev/xvdc
    crash....

$ docker run --device=/dev/sda:/dev/xvdc:m --rm -it ubuntu fdisk  /dev/xvdc
fdisk: unable to open /dev/xvdc: Operation not permitted
```

`--privileged` 외에도 운영자는 `--cap-add`와 `--cap-drop`을 사용해 권한을 세밀하게 제어할 수 있습니다. 기본적으로 Docker에는 유지되는 권한의 기본 목록이 있습니다. 다음 표는 기본적으로 허용되며 제거할 수 있는 Linux 권한 옵션을 나열합니다.

| 권한 키               | 권한 설명 |
|:----------------------|:----------|
| AUDIT_WRITE           | 커널 감사 로그에 레코드를 씁니다. |
| CHOWN                 | 파일 UID와 GID를 임의로 변경합니다(chown(2) 참고). |
| DAC_OVERRIDE          | 파일 읽기, 쓰기, 실행 권한 검사를 우회합니다. |
| FOWNER                | 일반적으로 프로세스의 파일 시스템 UID가 파일의 UID와 일치해야 하는 작업의 권한 검사를 우회합니다. |
| FSETID                | 파일이 수정될 때 set-user-ID와 set-group-ID 권한 비트를 지우지 않습니다. |
| KILL                  | 시그널 전송의 권한 검사를 우회합니다. |
| MKNOD                 | mknod(2)를 사용해 특수 파일을 만듭니다. |
| NET_BIND_SERVICE      | 소켓을 인터넷 도메인 특권 포트(1024보다 작은 포트 번호)에 바인딩합니다. |
| NET_RAW               | RAW와 PACKET 소켓을 사용합니다. |
| SETFCAP               | 파일 권한(capability)을 설정합니다. |
| SETGID                | 프로세스 GID와 보조 GID 목록을 임의로 조작합니다. |
| SETPCAP               | 프로세스 권한(capability)을 수정합니다. |
| SETUID                | 프로세스 UID를 임의로 조작합니다. |
| SYS_CHROOT            | chroot(2)를 사용해 루트 디렉터리를 변경합니다. |

다음 표는 기본적으로 부여되지 않으며 추가할 수 있는 권한을 보여 줍니다.

| 권한 키               | 권한 설명 |
|:----------------------|:----------|
| AUDIT_CONTROL         | 커널 감사를 활성화하고 비활성화하며, 감사 필터 규칙을 변경하고, 감사 상태와 필터링 규칙을 가져옵니다. |
| AUDIT_READ            | 멀티캐스트 netlink 소켓을 통한 감사 로그 읽기를 허용합니다. |
| BLOCK_SUSPEND         | 시스템 일시 중단을 막을 수 있게 합니다. |
| BPF                   | BPF 맵 만들기, BPF Type Format(BTF) 데이터 로드, BPF 프로그램의 JIT 코드 가져오기 등을 허용합니다. |
| CHECKPOINT_RESTORE    | 체크포인트/복원 관련 작업을 허용합니다. 커널 5.9에서 도입되었습니다. |
| DAC_READ_SEARCH       | 파일 읽기 권한 검사와 디렉터리 읽기 및 실행 권한 검사를 우회합니다. |
| IPC_LOCK              | 메모리를 잠급니다(mlock(2), mlockall(2), mmap(2), shmctl(2)). |
| IPC_OWNER             | System V IPC 객체 작업의 권한 검사를 우회합니다. |
| LEASE                 | 임의의 파일에 임대를 설정합니다(fcntl(2) 참고). |
| LINUX_IMMUTABLE       | FS_APPEND_FL과 FS_IMMUTABLE_FL i-node 플래그를 설정합니다. |
| MAC_ADMIN             | MAC 구성이나 상태 변경을 허용합니다. Smack LSM용으로 구현되었습니다. |
| MAC_OVERRIDE          | 강제 접근 제어(MAC)를 재정의합니다. Smack Linux Security Module(LSM)용으로 구현되었습니다. |
| NET_ADMIN             | 다양한 네트워크 관련 작업을 수행합니다. |
| NET_BROADCAST         | 소켓 브로드캐스트를 하고 멀티캐스트를 수신합니다. |
| PERFMON               | perf_events, i915_perf, 그 밖의 커널 하위 시스템을 사용한 시스템 성능 및 관찰 가능성 특권 작업을 허용합니다. |
| SYS_ADMIN             | 다양한 시스템 관리 작업을 수행합니다. |
| SYS_BOOT              | reboot(2)와 kexec_load(2)를 사용하고, 재부팅하며, 나중에 실행할 새 커널을 로드합니다. |
| SYS_MODULE            | 커널 모듈을 로드하고 언로드합니다. |
| SYS_NICE              | 프로세스 nice 값을 올리고(nice(2), setpriority(2)) 임의의 프로세스의 nice 값을 변경합니다. |
| SYS_PACCT             | acct(2)를 사용해 프로세스 계정 기록을 켜거나 끕니다. |
| SYS_PTRACE            | ptrace(2)를 사용해 임의의 프로세스를 추적합니다. |
| SYS_RAWIO             | I/O 포트 작업을 수행합니다(iopl(2)와 ioperm(2)). |
| SYS_RESOURCE          | 자원 제한을 재정의합니다. |
| SYS_TIME              | 시스템 시계를 설정하고(settimeofday(2), stime(2), adjtimex(2)) 실시간(하드웨어) 시계를 설정합니다. |
| SYS_TTY_CONFIG        | vhangup(2)를 사용하고, 가상 터미널에서 다양한 특권 ioctl(2) 작업을 사용합니다. |
| SYSLOG                | 특권 syslog(2) 작업을 수행합니다. |
| WAKE_ALARM            | 시스템을 깨우는 무언가를 트리거합니다. |

추가 참고 정보는 [capabilities(7) - Linux man 페이지](https://man7.org/linux/man-pages/man7/capabilities.7.html)와 [Linux 커널 소스 코드](https://github.com/torvalds/linux/blob/124ea650d3072b005457faed69909221c2905a1f/include/uapi/linux/capability.h)에서 확인할 수 있습니다.

두 플래그 모두 `ALL` 값을 지원하므로, 컨테이너가 `MKNOD`를 제외한 모든 권한을 사용하도록 허용하려면 다음과 같이 합니다.

```console
$ docker run --cap-add=ALL --cap-drop=MKNOD ...
```

`--cap-add`와 `--cap-drop` 플래그는 `CAP_` 접두사를 붙여 지정한 권한도 받습니다. 따라서 다음 예는 서로 동등합니다.

```console
$ docker run --cap-add=SYS_ADMIN ...
$ docker run --cap-add=CAP_SYS_ADMIN ...
```

네트워크 스택과 상호 작용하려면 `--privileged`를 사용하는 대신 `--cap-add=NET_ADMIN`을 사용해 네트워크 인터페이스를 수정해야 합니다.

```console
$ docker run -it --rm  ubuntu:26.04 ip link add dummy0 type dummy

RTNETLINK answers: Operation not permitted

$ docker run -it --rm --cap-add=NET_ADMIN ubuntu:26.04 ip link add dummy0 type dummy
```

FUSE 기반 파일 시스템을 마운트하려면 `--cap-add`와 `--device`를 함께 사용해야 합니다.

```console
$ docker run --rm -it --cap-add SYS_ADMIN sshfs sshfs sven@10.10.10.20:/home/sven /mnt

fuse: failed to open /dev/fuse: Operation not permitted

$ docker run --rm -it --device /dev/fuse sshfs sshfs sven@10.10.10.20:/home/sven /mnt

fusermount: mount failed: Operation not permitted

$ docker run --rm -it --cap-add SYS_ADMIN --device /dev/fuse sshfs

# sshfs sven@10.10.10.20:/home/sven /mnt
The authenticity of host '10.10.10.20 (10.10.10.20)' can't be established.
ECDSA key fingerprint is 25:34:85:75:25:b0:17:46:05:19:04:93:b5:dd:5f:c6.
Are you sure you want to continue connecting (yes/no)? yes
sven@10.10.10.20's password:

root@30aa0cfaf1b5:/# ls -la /mnt/src/docker

total 1516
drwxrwxr-x 1 1000 1000   4096 Dec  4 06:08 .
drwxrwxr-x 1 1000 1000   4096 Dec  4 11:46 ..
-rw-rw-r-- 1 1000 1000     16 Oct  8 00:09 .dockerignore
-rwxrwxr-x 1 1000 1000    464 Oct  8 00:09 .drone.yml
drwxrwxr-x 1 1000 1000   4096 Dec  4 06:11 .git
-rw-rw-r-- 1 1000 1000    461 Dec  4 06:08 .gitignore
....
```

기본 seccomp 프로파일은 권한이 허용하는 기능을 사용할 수 있도록 선택한 권한에 맞춰 조정되므로 직접 조정할 필요가 없습니다.

## 이미지 기본값 재정의하기

[Dockerfile](../../reference/dockerfile.md)로 이미지를 빌드하거나 커밋할 때, 이미지가 컨테이너로 시작될 때 적용되는 여러 기본 매개변수를 설정할 수 있습니다. 이미지를 실행할 때 `docker run` 명령의 플래그를 사용해 이런 기본값을 재정의할 수 있습니다.

- [기본 진입점](#default-entrypoint)
- [기본 명령과 옵션](#default-command-and-options)
- [포트 노출](#exposed-ports)
- [환경 변수](#environment-variables)
- [상태 확인](#healthchecks)
- [사용자](#user)
- [작업 디렉터리](#working-directory)

### 기본 명령과 옵션

`docker run`의 명령 문법은 컨테이너 진입점에 대한 명령과 인수를 선택적으로 지정하는 것을 지원하며, 다음 개요 예에서 `[COMMAND]`와 `[ARG...]`로 나타납니다.

```console
$ docker run [OPTIONS] IMAGE[:TAG|@DIGEST] [COMMAND] [ARG...]
```

이 명령은 선택 사항입니다. `IMAGE`를 만든 사람이 Dockerfile `CMD` 지시어를 사용해 이미 기본 `COMMAND`를 제공했을 수 있기 때문입니다. 컨테이너를 실행할 때 새 `COMMAND`를 지정하기만 하면 그 `CMD` 지시어를 재정의할 수 있습니다.

이미지가 `ENTRYPOINT`도 지정하면 `CMD`나 `COMMAND`가 `ENTRYPOINT`의 인수로 추가됩니다.

### 기본 진입점

```text
--entrypoint="": Overwrite the default entrypoint set by the image
```

진입점은 컨테이너를 실행할 때 호출되는 기본 실행 파일을 가리킵니다. 컨테이너의 진입점은 Dockerfile `ENTRYPOINT` 지시어로 정의합니다. 기본 명령을 지정하는 것과 비슷하지만, 위치 인수로 기본 명령을 재정의할 수 있는 것과 달리 진입점을 재정의하려면 명시적인 플래그를 전달해야 한다는 차이가 있습니다. 진입점은 컨테이너의 기본 동작을 정의합니다. 진입점을 설정하면 기본 옵션까지 갖춘 *그 바이너리인 것처럼* 컨테이너를 실행할 수 있고 명령으로 더 많은 옵션을 전달할 수 있다는 발상입니다. 하지만 컨테이너 안에서 다른 것을 실행하려는 경우가 있습니다. 이럴 때 `docker run` 명령의 `--entrypoint` 플래그를 사용해 런타임에 기본 진입점을 재정의하는 것이 유용합니다.

`--entrypoint` 플래그는 컨테이너가 시작될 때 호출하려는 바이너리의 이름이나 경로를 나타내는 문자열 값을 기대합니다. 다음 예는 다른 바이너리(예: `/usr/bin/redis-server`)를 자동으로 실행하도록 설정된 컨테이너에서 Bash 셸을 실행하는 방법을 보여 줍니다.

```console
$ docker run -it --entrypoint /bin/bash example/redis
```

다음 예는 위치 명령 인수를 사용해 사용자 지정 진입점에 추가 매개변수를 전달하는 방법을 보여 줍니다.

```console
$ docker run -it --entrypoint /bin/bash example/redis -c ls -l
$ docker run -it --entrypoint /usr/bin/redis-cli example/redis --help
```

빈 문자열을 전달해 컨테이너의 진입점을 재설정할 수 있습니다. 예를 들면 다음과 같습니다.

```console
$ docker run -it --entrypoint="" mysql bash
```

!!! note "Note"

    `--entrypoint`를 전달하면 이미지에 설정된 기본 명령이 모두 지워집니다. 즉 이미지를 빌드하는 데 사용한 Dockerfile의 모든 `CMD` 지시어가 지워집니다.

### 노출된 포트

기본적으로 컨테이너를 실행하면 컨테이너의 포트가 호스트에 노출되지 않습니다. 즉 컨테이너가 수신 대기하고 있을 수 있는 포트에 접근할 수 없습니다. 호스트에서 컨테이너의 포트에 접근할 수 있게 하려면 포트를 게시해야 합니다.

`-P`나 `-p` 플래그로 컨테이너를 시작해 포트를 노출할 수 있습니다.

- `-P`(또는 `--publish-all`) 플래그는 노출된 모든 포트를 호스트에 게시합니다. Docker는 노출된 각 포트를 호스트의 임의 포트에 바인딩합니다.

    `-P` 플래그는 Dockerfile `EXPOSE` 지시어나 `docker run` 명령의 `--expose` 플래그를 사용해 노출된 것으로 명시적으로 표시한 포트 번호만 게시합니다.

- `-p`(또는 `--publish`) 플래그를 사용하면 컨테이너의 단일 포트나 포트 범위를 호스트에 명시적으로 매핑할 수 있습니다.

컨테이너 안의 포트 번호(서비스가 수신 대기하는 곳)는 컨테이너 외부에 게시된 포트 번호(클라이언트가 연결하는 곳)와 일치할 필요가 없습니다. 예를 들어 컨테이너 안에서 HTTP 서비스가 80 포트에서 수신 대기할 수 있습니다. 런타임에 이 포트가 호스트의 42800에 바인딩될 수 있습니다. 호스트 포트와 노출된 포트 간의 매핑을 찾으려면 `docker port` 명령을 사용합니다.

### 환경 변수

Docker는 Linux 컨테이너를 만들 때 일부 환경 변수를 자동으로 설정합니다. Windows 컨테이너를 만들 때는 환경 변수를 설정하지 않습니다.

Linux 컨테이너에는 다음 환경 변수가 설정됩니다.

| 변수       | 값 |
|:-----------|:---|
| `HOME`     | `USER`의 값에 따라 설정됩니다. |
| `HOSTNAME` | 컨테이너와 연결된 호스트 이름입니다. |
| `PATH`     | `/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`처럼 많이 쓰이는 디렉터리를 포함합니다. |
| `TERM`     | 컨테이너에 의사 TTY가 할당되면 `xterm`입니다. |

또한 하나 이상의 `-e` 플래그를 사용해 컨테이너에 어떤 환경 변수든 설정할 수 있습니다. 위에서 언급한 변수나 이미지를 빌드할 때 Dockerfile `ENV` 지시어로 정의한 변수도 재정의할 수 있습니다.

값을 지정하지 않고 환경 변수의 이름만 지정하면 호스트에 있는 해당 변수의 현재 값이 컨테이너의 환경으로 전파됩니다.

```console
$ export today=Wednesday
$ docker run -e "deep=purple" -e today --rm alpine env

PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
HOSTNAME=d2219b854598
deep=purple
today=Wednesday
HOME=/root
```

```powershell
PS C:\> docker run --rm -e "foo=bar" microsoft/nanoserver cmd /s /c set
ALLUSERSPROFILE=C:\ProgramData
APPDATA=C:\Users\ContainerAdministrator\AppData\Roaming
CommonProgramFiles=C:\Program Files\Common Files
CommonProgramFiles(x86)=C:\Program Files (x86)\Common Files
CommonProgramW6432=C:\Program Files\Common Files
COMPUTERNAME=C2FAEFCC8253
ComSpec=C:\Windows\system32\cmd.exe
foo=bar
LOCALAPPDATA=C:\Users\ContainerAdministrator\AppData\Local
NUMBER_OF_PROCESSORS=8
OS=Windows_NT
Path=C:\Windows\system32;C:\Windows;C:\Windows\System32\Wbem;C:\Windows\System32\WindowsPowerShell\v1.0\;C:\Users\ContainerAdministrator\AppData\Local\Microsoft\WindowsApps
PATHEXT=.COM;.EXE;.BAT;.CMD
PROCESSOR_ARCHITECTURE=AMD64
PROCESSOR_IDENTIFIER=Intel64 Family 6 Model 62 Stepping 4, GenuineIntel
PROCESSOR_LEVEL=6
PROCESSOR_REVISION=3e04
ProgramData=C:\ProgramData
ProgramFiles=C:\Program Files
ProgramFiles(x86)=C:\Program Files (x86)
ProgramW6432=C:\Program Files
PROMPT=$P$G
PUBLIC=C:\Users\Public
SystemDrive=C:
SystemRoot=C:\Windows
TEMP=C:\Users\ContainerAdministrator\AppData\Local\Temp
TMP=C:\Users\ContainerAdministrator\AppData\Local\Temp
USERDOMAIN=User Manager
USERNAME=ContainerAdministrator
USERPROFILE=C:\Users\ContainerAdministrator
windir=C:\Windows
```

### 상태 확인

`docker run` 명령의 다음 플래그를 사용하면 컨테이너 상태 확인의 매개변수를 제어할 수 있습니다.

| 옵션                       | 설명 |
|:---------------------------|:-----|
| `--health-cmd`             | 상태를 확인하기 위해 실행할 명령 |
| `--health-interval`        | 확인을 실행하는 간격 |
| `--health-retries`         | 비정상으로 보고하는 데 필요한 연속 실패 횟수 |
| `--health-timeout`         | 한 번의 확인이 실행되도록 허용하는 최대 시간 |
| `--health-start-period`    | health-retries 카운트다운을 시작하기 전에 컨테이너가 초기화할 수 있는 시작 기간 |
| `--health-start-interval`  | 시작 기간 동안 확인을 실행하는 간격 |
| `--no-healthcheck`         | 컨테이너에 지정된 모든 `HEALTHCHECK`를 비활성화 |

예를 들면 다음과 같습니다.

```console
$ docker run --name=test -d \
    --health-cmd='stat /etc/passwd || exit 1' \
    --health-interval=2s \
    busybox sleep 1d
$ sleep 2; docker inspect --format='{{.State.Health.Status}}' test
healthy
$ docker exec test rm /etc/passwd
$ sleep 2; docker inspect --format='{{json .State.Health}}' test
{
  "Status": "unhealthy",
  "FailingStreak": 3,
  "Log": [
    {
      "Start": "2016-05-25T17:22:04.635478668Z",
      "End": "2016-05-25T17:22:04.7272552Z",
      "ExitCode": 0,
      "Output": "  File: /etc/passwd\n  Size: 334       \tBlocks: 8          IO Block: 4096   regular file\nDevice: 32h/50d\tInode: 12          Links: 1\nAccess: (0664/-rw-rw-r--)  Uid: (    0/    root)   Gid: (    0/    root)\nAccess: 2015-12-05 22:05:32.000000000\nModify: 2015..."
    },
    {
      "Start": "2016-05-25T17:22:06.732900633Z",
      "End": "2016-05-25T17:22:06.822168935Z",
      "ExitCode": 0,
      "Output": "  File: /etc/passwd\n  Size: 334       \tBlocks: 8          IO Block: 4096   regular file\nDevice: 32h/50d\tInode: 12          Links: 1\nAccess: (0664/-rw-rw-r--)  Uid: (    0/    root)   Gid: (    0/    root)\nAccess: 2015-12-05 22:05:32.000000000\nModify: 2015..."
    },
    {
      "Start": "2016-05-25T17:22:08.823956535Z",
      "End": "2016-05-25T17:22:08.897359124Z",
      "ExitCode": 1,
      "Output": "stat: can't stat '/etc/passwd': No such file or directory\n"
    },
    {
      "Start": "2016-05-25T17:22:10.898802931Z",
      "End": "2016-05-25T17:22:10.969631866Z",
      "ExitCode": 1,
      "Output": "stat: can't stat '/etc/passwd': No such file or directory\n"
    },
    {
      "Start": "2016-05-25T17:22:12.971033523Z",
      "End": "2016-05-25T17:22:13.082015516Z",
      "ExitCode": 1,
      "Output": "stat: can't stat '/etc/passwd': No such file or directory\n"
    }
  ]
}
```

상태 확인 결과는 `docker ps` 출력에도 표시됩니다.

### 사용자

컨테이너 안의 기본 사용자는 `root`(uid = 0)입니다. Dockerfile `USER` 지시어로 첫 번째 프로세스를 실행할 기본 사용자를 설정할 수 있습니다. 컨테이너를 시작할 때 `-u` 옵션을 전달해 `USER` 지시어를 재정의할 수 있습니다.

```text
-u="", --user="": Sets the username or UID used and optionally the groupname or GID for the specified command.
```

다음 예는 모두 유효합니다.

```text
--user=[ user | user:group | uid | uid:gid | user:gid | uid:group ]
```

!!! note "Note"

    숫자 사용자 ID를 전달하면 0-2147483647 범위에 있어야 합니다. 사용자 이름을 전달하면 그 사용자가 컨테이너에 존재해야 합니다.

### 작업 디렉터리

컨테이너 안에서 바이너리를 실행하는 기본 작업 디렉터리는 루트 디렉터리(`/`)입니다. 이미지의 기본 작업 디렉터리는 Dockerfile `WORKDIR` 명령으로 설정합니다. `docker run` 명령에 `-w`(또는 `--workdir`) 플래그를 사용해 이미지의 기본 작업 디렉터리를 재정의할 수 있습니다.

```text
$ docker run --rm -w /my/workdir alpine pwd
/my/workdir
```

디렉터리가 컨테이너에 아직 존재하지 않으면 만들어집니다.
