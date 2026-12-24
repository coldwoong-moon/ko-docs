<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/history/import/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx history import

| 설명 | 빌드 레코드를 Docker Desktop으로 가져오기 |
| - | - |
| **사용법** | `docker buildx history import [OPTIONS] -` |

## 설명

`.dockerbuild` 아카이브의 빌드 레코드를 Docker Desktop으로 가져옵니다. 이를 통해 다른 환경이나 CI 파이프라인에서 만든 빌드를 보고, 검사하고, 분석할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --file`](#file) |  | 파일 경로에서 가져오기 |

## 예제

### 표준 입력에서 `.dockerbuild` 아카이브 가져오기

```console
docker buildx history import < mybuild.dockerbuild
```

### 파일에서 빌드 아카이브 가져오기(--file) {#file}

```console
docker buildx history import --file ./artifacts/backend-build.dockerbuild
```

### 수동으로 빌드 열기

기본적으로 `import` 명령은 가져온 빌드를 Docker Desktop에서 자동으로 엽니다. 특정 빌드를 열거나 나중에 다시 여는 경우가 아니라면 `open`을 실행할 필요가 없습니다.

여러 빌드를 가져온 경우 그중 하나를 수동으로 열 수 있습니다.

```console
docker buildx history open ci-build
```
