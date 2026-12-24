<!-- 원문: https://docs.docker.com/reference/cli/docker/image/build/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image build

| 설명 | Dockerfile에서 이미지 빌드 |
| - | - |
| **사용법** | `docker image build [OPTIONS] PATH \| URL \| -` |
| **별칭** | `docker build` `docker builder build` |

## 설명

!!! important "Important"

    이 페이지는 레거시(BuildKit 이전) 빌드 백엔드를 사용하는 `docker build`의 **레거시 구현**을 다룹니다. 이 구성은 Windows 컨테이너를 빌드하는 경우에만 해당됩니다.

    Buildx를 사용하는 기본 `docker build`에 대한 정보는 [`docker buildx build`](../buildx/build.md)를 참고하세요.

레거시 빌더로 빌드하면 일련의 [커밋](../container/commit.md)을 실행해 Dockerfile에서 이미지를 만듭니다. 이 과정은 BuildKit을 사용하는 것에 비해 비효율적이고 느리므로, Windows 컨테이너 빌드를 제외한 모든 사용 사례에서 이 빌드 전략은 사용 중단되었습니다. BuildKit이 아직 Windows에서 모든 기능을 갖추지 못했기 때문에 Windows 컨테이너를 빌드하는 데는 여전히 유용합니다.

`docker build`로 호출한 빌드는 다음 경우를 제외하면 기본적으로 Buildx(및 BuildKit)를 사용합니다.

- Windows 컨테이너 모드에서 Docker Engine을 실행하는 경우
- 환경 변수 `DOCKER_BUILDKIT=0`을 설정해 BuildKit을 사용하지 않도록 명시적으로 선택한 경우

이 페이지의 설명은 레거시 빌더에만 해당하는 정보와 레거시 빌더의 동작이 BuildKit의 동작과 다른 경우만 다룹니다. `--tag`나 `--target`처럼 레거시 빌더와 BuildKit에 공통된 기능과 플래그에 대한 정보는 [`docker buildx build`](../buildx/build.md) 문서를 참고하세요.

### 레거시 빌더의 빌드 컨텍스트

빌드 컨텍스트는 빌드 명령을 호출할 때 전달하는 위치 인수입니다. 다음 예제에서 컨텍스트는 현재 작업 디렉터리를 뜻하는 `.`입니다.

```console
$ docker build .
```

레거시 빌더를 사용하면 빌드 컨텍스트 전체가 데몬으로 전송됩니다. BuildKit을 사용하면 빌드에 사용하는 파일만 전송됩니다. 레거시 빌더는 필요한 파일을 미리 계산하지 않습니다. 따라서 컨텍스트가 큰 빌드에서는 컨텍스트에 포함된 파일 중 일부만 사용하더라도 컨텍스트 전송에 오랜 시간이 걸릴 수 있습니다.

그러므로 레거시 빌더를 사용할 때는 지정한 컨텍스트에 어떤 파일을 포함할지 신중하게 고려하는 것이 특히 중요합니다. 빌드에 필요하지 않은 파일과 디렉터리가 빌드 컨텍스트의 일부로 전송되지 않도록 [`.dockerignore`](../../../../build/concepts/context.md#dockerignore-files) 파일을 사용합니다.

#### 빌드 컨텍스트 외부의 경로에 접근하기

Dockerfile에서 상대 경로를 사용해 빌드 컨텍스트 외부의 파일에 접근하려고 하면 레거시 빌더는 오류를 냅니다.

```dockerfile
FROM alpine
COPY ../../some-dir .
```

```console
$ docker build .
...
Step 2/2 : COPY ../../some-dir .
COPY failed: forbidden path outside the build context: ../../some-dir ()
```

반면 BuildKit은 빌드 컨텍스트 밖으로 벗어나는 선행 상대 경로를 제거합니다. 이전 예제를 다시 사용하면, BuildKit에서 경로 `COPY
../../some-dir .`은 `COPY some-dir .`으로 평가됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--add-host`](../buildx/build.md#add-host) |  | 사용자 지정 호스트-IP 매핑 추가(`host:ip`) |
| [`--build-arg`](../buildx/build.md#build-arg) |  | 빌드 시점 변수 설정 |
| `--cache-from` |  | 캐시 소스로 고려할 이미지 |
| [`--cgroup-parent`](../buildx/build.md#cgroup-parent) |  | 빌드 중 `RUN` 명령어에 사용할 부모 cgroup 설정 |
| `--compress` |  | gzip으로 빌드 컨텍스트 압축 |
| `--cpu-period` |  | CPU CFS(Completely Fair Scheduler) 주기 제한 |
| `--cpu-quota` |  | CPU CFS(Completely Fair Scheduler) 할당량 제한 |
| `-c, --cpu-shares` |  | CPU 배분 비율(상대 가중치) |
| `--cpuset-cpus` |  | 실행을 허용할 CPU(0-3, 0,1) |
| `--cpuset-mems` |  | 실행을 허용할 MEM(0-3, 0,1) |
| [`-f, --file`](../buildx/build.md#file) |  | Dockerfile의 이름(기본값은 `PATH/Dockerfile`) |
| `--force-rm` |  | 중간 컨테이너를 항상 제거 |
| `--iidfile` |  | 이미지 ID를 파일에 쓰기 |
| [`--isolation`](#isolation) |  | 컨테이너 격리 기술 |
| `--label` |  | 이미지의 메타데이터 설정 |
| `-m, --memory` |  | 메모리 제한 |
| `--memory-swap` |  | 메모리와 스왑을 합한 스왑 제한: 무제한 스왑을 활성화하려면 -1 |
| [`--network`](../buildx/build.md#network) |  | (API 1.25+) 빌드 중 RUN 명령어의 네트워킹 모드 설정 |
| `--no-cache` |  | 이미지를 빌드할 때 캐시를 사용하지 않기 |
| `--platform` |  | (API 1.38+) 서버가 멀티 플랫폼을 지원하는 경우 플랫폼 설정 |
| `--pull` |  | 항상 이미지의 최신 버전을 풀하도록 시도 |
| `-q, --quiet` |  | 빌드 출력을 숨기고 성공 시 이미지 ID 출력 |
| `--rm` | `true` | 빌드에 성공한 후 중간 컨테이너 제거 |
| [`--security-opt`](#security-opt) |  | 보안 옵션 |
| `--shm-size` |  | `/dev/shm`의 크기 |
| [`--squash`](#squash) |  | (API 1.25+) (실험적(데몬)) 새로 빌드된 레이어를 하나의 새 레이어로 스쿼시 |
| [`-t, --tag`](../buildx/build.md#tag) |  | `name:tag` 형식의 이름과 선택적 태그 |
| [`--target`](../buildx/build.md#target) |  | 빌드할 대상 빌드 스테이지를 설정합니다. |
| `--ulimit` |  | Ulimit 옵션 |

## 예제

### 컨테이너의 격리 기술 지정하기(--isolation) {#isolation}

이 옵션은 Windows에서 Docker 컨테이너를 실행하는 상황에서 유용합니다. `--isolation=<value>` 옵션은 컨테이너의 격리 기술을 설정합니다. Linux에서는 Linux 네임스페이스를 사용하는 `default` 옵션만 지원됩니다. Microsoft Windows에서는 다음 값을 지정할 수 있습니다.

| 값     | 설명                                                                                                                                                                    |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `default` | Docker 데몬의 `--exec-opt`로 지정한 값을 사용합니다. `daemon`이 격리 기술을 지정하지 않으면 Microsoft Windows는 `process`를 기본값으로 사용합니다. |
| `process` | 네임스페이스 격리만 사용합니다.                                                                                                                                                      |
| `hyperv`  | Hyper-V 하이퍼바이저 파티션 기반 격리입니다.                                                                                                                                  |

### 선택적 보안 옵션(--security-opt) {#security-opt}

이 플래그는 Windows에서 실행되는 데몬에서만 지원되며 `credentialspec` 옵션만 지원합니다. `credentialspec`은 `file://spec.txt` 또는 `registry://keyname` 형식이어야 합니다.

### 이미지의 레이어 스쿼시하기(--squash) (실험적) {#squash}

#### 개요

!!! note "Note"

    `--squash` 옵션은 실험적 기능이며 안정적인 것으로 간주해서는 안 됩니다.

이미지가 빌드되면 이 플래그는 새 레이어들을 하나의 새 레이어로 스쿼시한 새 이미지를 만듭니다. 스쿼시는 기존 이미지를 삭제하지 않고, 스쿼시된 레이어의 내용이 담긴 새 이미지를 만듭니다. 결과적으로 모든 `Dockerfile` 명령이 단일 레이어로 만들어진 것처럼 보입니다. `--squash` 플래그는 빌드 캐시를 보존합니다.

Dockerfile이 같은 파일을 수정하는 여러 레이어를 만드는 경우 레이어를 스쿼시하면 유용할 수 있습니다. 예를 들어 한 단계에서 만들고 다른 단계에서 제거한 파일이 있는 경우입니다. 다른 사용 사례에서는 이미지를 스쿼시하면 실제로 성능에 부정적인 영향을 줄 수 있습니다. 여러 레이어로 구성된 이미지를 풀할 때 데몬은 레이어를 병렬로 풀할 수 있고, 이미지 간에 레이어를 공유할 수 있기 때문입니다(공간 절약).

대부분의 사용 사례에서는 멀티 스테이지 빌드가 더 나은 대안입니다. 빌드를 더 세밀하게 제어할 수 있고 향후 빌더 최적화의 이점도 누릴 수 있기 때문입니다. 자세한 내용은 [멀티 스테이지 빌드](../../../../build/building/multi-stage.md) 절을 참고하세요.

#### 알려진 제한 사항

`--squash` 옵션에는 알려진 제한 사항이 몇 가지 있습니다.

- 레이어를 스쿼시하면 결과 이미지는 다른 이미지와의 레이어 공유를 활용할 수 없으며
    훨씬 더 많은 공간을 사용할 수 있습니다. 베이스 이미지 공유는 여전히 지원됩니다.
- 이 옵션을 사용하면 이미지 사본 두 개를 저장하므로 훨씬 더 많은 공간이 사용될 수
    있습니다. 하나는 모든 캐시 레이어가 그대로 유지된 빌드 캐시용이고, 다른 하나는
    스쿼시된 버전용입니다.
- 레이어를 스쿼시하면 더 작은 이미지가 만들어질 수 있지만, 단일 레이어는 압축을 푸는 데
    더 오래 걸리고 단일 레이어의 다운로드는 병렬화할 수 없으므로 성능에 부정적인 영향을
    줄 수 있습니다.
- 파일 시스템을 변경하지 않는 이미지(예: Dockerfile에 `ENV` 명령어만 있는 경우)를
    스쿼시하려고 하면 스쿼시 단계가 실패합니다
    ([이슈 #33823](https://github.com/moby/moby/issues/33823) 참고).

#### 전제 조건

이 페이지의 예제는 Docker 23.03의 실험적 모드를 사용합니다.

Docker 데몬을 시작할 때 `--experimental` 플래그를 사용하거나 `daemon.json` 구성 파일에서 `experimental: true`를 설정해 실험적 모드를 활성화할 수 있습니다.

기본적으로 실험적 모드는 비활성화되어 있습니다. Docker 데몬의 현재 구성을 보려면 `docker version` 명령을 사용하고 `Engine` 섹션의 `Experimental` 줄을 확인합니다.

```console
Client: Docker Engine - Community
 Version:           28.5.1
 API version:       1.51
 Go version:        go1.24.8
 Git commit:        e180ab8
 Built:             Wed Oct  8 12:16:17 2025
 OS/Arch:           darwin/arm64
 Context:           desktop-linux

Server: Docker Engine - Community
 Engine:
  Version:          28.5.1
  API version:      1.51 (minimum version 1.24)
  Go version:       go1.24.8
  Git commit:       f8215cc
  Built:            Wed Oct  8 12:18:25 2025
  OS/Arch:          linux/arm64
  Experimental:     true
 [...]
```

#### `--squash` 플래그로 이미지 빌드하기

다음은 `--squash` 플래그를 사용한 빌드의 예입니다. 아래는 `Dockerfile`입니다.

```dockerfile
FROM busybox
RUN echo hello > /hello
RUN echo world >> /hello
RUN touch remove_me /remove_me
ENV HELLO=world
RUN rm /remove_me
```

다음으로 `--squash` 플래그를 사용해 `test`라는 이미지를 빌드합니다.

```console
$ docker build --squash -t test .
```

빌드가 완료되면 히스토리는 아래와 같습니다. 히스토리에 레이어 이름이 `<missing>`으로 표시될 수 있으며, COMMENT가 `merge`인 새 레이어가 있습니다.

```console
$ docker history test

IMAGE               CREATED             CREATED BY                                      SIZE                COMMENT
4e10cb5b4cac        3 seconds ago                                                       12 B                merge sha256:88a7b0112a41826885df0e7072698006ee8f621c6ab99fca7fe9151d7b599702 to sha256:47bcc53f74dc94b1920f0b34f6036096526296767650f223433fe65c35f149eb
<missing>           5 minutes ago       /bin/sh -c rm /remove_me                        0 B
<missing>           5 minutes ago       /bin/sh -c #(nop) ENV HELLO=world               0 B
<missing>           5 minutes ago       /bin/sh -c touch remove_me /remove_me           0 B
<missing>           5 minutes ago       /bin/sh -c echo world >> /hello                 0 B
<missing>           6 minutes ago       /bin/sh -c echo hello > /hello                  0 B
<missing>           7 weeks ago         /bin/sh -c #(nop) CMD ["sh"]                    0 B
<missing>           7 weeks ago         /bin/sh -c #(nop) ADD file:47ca6e777c36a4cfff   1.113 MB
```

이미지를 테스트해 `/remove_me`가 없어졌는지, `hello\nworld`가 `/hello`에 있는지, `HELLO` 환경 변수의 값이 `world`인지 확인합니다.
