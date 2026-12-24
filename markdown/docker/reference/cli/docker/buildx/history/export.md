<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/history/export/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx history export

| 설명 | 빌드 레코드를 Docker Desktop 번들로 내보내기 |
| - | - |
| **사용법** | `docker buildx history export [OPTIONS] [REF...]` |

## 설명

하나 이상의 빌드 레코드를 `.dockerbuild` 아카이브 파일로 내보냅니다. 이 아카이브에는 메타데이터, 로그, 빌드 출력이 포함되며, Docker Desktop으로 가져오거나 여러 환경에서 공유할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--all`](#all) |  | 빌더의 모든 빌드 레코드 내보내기 |
| [`--finalize`](#finalize) |  | 내보내기 전에 빌드 레코드가 완결되도록 보장 |
| [`-o, --output`](#output) |  | 출력 파일 경로 |

## 예제

### 모든 빌드 레코드를 파일로 내보내기(--all) {#all}

`--all` 플래그를 사용하고 출력을 리디렉션합니다.

```console
docker buildx history export --all > all-builds.dockerbuild
```

또는 `--output` 플래그를 사용합니다.

```console
docker buildx history export --all -o all-builds.dockerbuild
```

### 특정 빌더 인스턴스 사용(--builder) {#builder}

```console
docker buildx history export --builder builder0 ^1 -o builder0-build.dockerbuild
```

### 디버그 로깅 활성화(--debug) {#debug}

```console
docker buildx history export --debug qu2gsuo8ejqrwdfii23xkkckt -o debug-build.dockerbuild
```

### 내보내기 전에 빌드 레코드가 완결되도록 보장(--finalize) {#finalize}

클라이언트는 자체 트레이스를 동시에 보고할 수 있으며, 내보내는 시점에 모든 트레이스가 아직 저장되지 않았을 수 있습니다. 내보내기 전에 모든 트레이스가 완결되도록 하려면 `--finalize` 플래그를 사용합니다.

```console
docker buildx history export --finalize qu2gsuo8ejqrwdfii23xkkckt -o finalized-build.dockerbuild
```

### 단일 빌드를 사용자 지정 파일로 내보내기(--output) {#output}

```console
docker buildx history export qu2gsuo8ejqrwdfii23xkkckt --output mybuild.dockerbuild
```

다음을 실행하여 빌드 ID를 찾을 수 있습니다.

```console
docker buildx history ls
```

두 빌드를 별도의 파일로 내보내려면 다음과 같이 합니다.

```console
# Using build IDs
docker buildx history export qu2gsuo8ejqrwdfii23xkkckt qsiifiuf1ad9pa9qvppc0z1l3 -o multi.dockerbuild

# Or using relative offsets
docker buildx history export ^1 ^2 -o multi.dockerbuild
```

또는 셸 리디렉션을 사용합니다.

```console
docker buildx history export ^1 > mybuild.dockerbuild
docker buildx history export ^2 > backend-build.dockerbuild
```
