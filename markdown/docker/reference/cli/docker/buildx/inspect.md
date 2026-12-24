<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/inspect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx inspect

| 설명 | 현재 빌더 인스턴스 검사 |
| - | - |
| **사용법** | `docker buildx inspect [NAME]` |

## 설명

현재 또는 지정한 빌더에 대한 정보를 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--bootstrap`](#bootstrap) |  | 검사하기 전에 빌더가 부팅되었는지 확인 |
| `--timeout` | `20s` | 빌더 상태를 로드하는 기본 타임아웃 재정의 |

## 예제

### 검사하기 전에 빌더가 실행 중인지 확인(--bootstrap) {#bootstrap}

검사하기 전에 빌더가 실행 중이도록 하려면 `--bootstrap` 옵션을 사용합니다. 드라이버가 `docker-container`이면 `--bootstrap`은 BuildKit 컨테이너를 시작하고 작동 상태가 될 때까지 기다립니다. 부트스트랩은 빌드 중에 자동으로 수행되므로 반드시 필요하지는 않습니다. 연결된 빌더 노드(`buildx ls`에 표시됨)의 수명 동안 같은 BuildKit 컨테이너가 사용됩니다.

### 구성된 빌더 인스턴스 재정의(--builder) {#builder}

[`buildx --builder`](index.md#builder)와 같습니다.

### 빌더 인스턴스에 대한 정보 얻기

기본적으로 `inspect`는 현재 빌더에 대한 정보를 표시합니다. 특정 빌더에 대한 정보를 얻으려면 검사할 빌더의 이름을 지정합니다. 다음 예제는 `elated_tesla`라는 빌더 인스턴스에 대한 정보를 표시합니다.

!!! note "Note"

    노드 빌드 플랫폼 옆의 별표(`*`)는 해당 플랫폼이 `buildx create` 중에 수동으로 설정되었음을 나타냅니다. 그렇지 않은 플랫폼은 자동으로 감지된 것입니다.

```console
$ docker buildx inspect elated_tesla
Name:          elated_tesla
Driver:        docker-container
Last Activity: 2022-11-30 12:42:47 +0100 CET

Nodes:
Name:           elated_tesla0
Endpoint:       unix:///var/run/docker.sock
Driver Options: env.BUILDKIT_STEP_LOG_MAX_SPEED="10485760" env.JAEGER_TRACE="localhost:6831" image="moby/buildkit:latest" network="host" env.BUILDKIT_STEP_LOG_MAX_SIZE="10485760"
Status:         running
Flags:          --debug --allow-insecure-entitlement security.insecure --allow-insecure-entitlement network.host
BuildKit:       v0.10.6
Platforms:      linux/arm64*, linux/arm/v7, linux/arm/v6
Labels:
 org.mobyproject.buildkit.worker.executor:         oci
 org.mobyproject.buildkit.worker.hostname:         docker-desktop
 org.mobyproject.buildkit.worker.network:          host
 org.mobyproject.buildkit.worker.oci.process-mode: sandbox
 org.mobyproject.buildkit.worker.selinux.enabled:  false
 org.mobyproject.buildkit.worker.snapshotter:      overlayfs
GC Policy rule#0:
 All:           false
 Filters:       type==source.local,type==exec.cachemount,type==source.git.checkout
 Keep Duration: 48h0m0s
 Keep Bytes:    488.3MiB
GC Policy rule#1:
 All:           false
 Keep Duration: 1440h0m0s
 Keep Bytes:    24.21GiB
GC Policy rule#2:
 All:        false
 Keep Bytes: 24.21GiB
GC Policy rule#3:
 All:        true
 Keep Bytes: 24.21GiB
```

`debug` 플래그를 사용하여 빌더에 대한 더 많은 정보를 얻을 수도 있습니다.

```console
$ docker --debug buildx inspect elated_tesla
```
