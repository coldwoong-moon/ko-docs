<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/history/logs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx history logs

| 설명 | 빌드 레코드의 로그 출력 |
| - | - |
| **사용법** | `docker buildx history logs [OPTIONS] [REF]` |

## 설명

완료된 빌드의 로그를 출력합니다. 출력은 `--progress=plain`과 같은 형식으로 나타나며 각 단계의 전체 로그를 보여 줍니다.

기본적으로 현재 빌더에서 가장 최근 빌드의 로그를 표시합니다.

오프셋을 사용하여 이전 빌드를 지정할 수도 있습니다. 예를 들면 다음과 같습니다.

- `^1`은 가장 최근 빌드의 바로 이전 빌드 로그를 표시합니다
- `^2`는 두 단계 전 빌드의 로그를 표시합니다

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--progress`](#progress) | `plain` | 진행 상황 출력 유형 설정(plain, rawjson, tty) |

## 예제

### 가장 최근 빌드의 로그 출력

```console
$ docker buildx history logs
#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 31B done
#1 DONE 0.0s
#2 [internal] load .dockerignore
#2 transferring context: 2B done
#2 DONE 0.0s
...
```

기본적으로 현재 빌더에서 가장 최근 빌드의 로그를 표시합니다.

### 특정 빌드의 로그 출력

특정 빌드의 로그를 출력하려면 빌드 ID 또는 오프셋을 사용합니다.

```console
# Using a build ID
docker buildx history logs qu2gsuo8ejqrwdfii23xkkckt

# Or using a relative offset
docker buildx history logs ^1
```

### 진행 상황 출력의 유형 설정(--progress) {#progress}

```console
$ docker buildx history logs ^1 --progress rawjson
{"id":"buildx_step_1","status":"START","timestamp":"2024-05-01T12:34:56.789Z","detail":"[internal] load build definition from Dockerfile"}
{"id":"buildx_step_1","status":"COMPLETE","timestamp":"2024-05-01T12:34:57.001Z","duration":212000000}
...
```
