<!-- 원문: https://docs.docker.com/reference/cli/docker/builder/build/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker builder build

| 설명 | Dockerfile에서 이미지 빌드 |
| - | - |
| **사용법** | `docker builder build [OPTIONS] PATH \| URL \| -` |
| **별칭** | `docker image build` `docker build` `docker builder build` |

## 설명

자세한 내용은 [docker build](../image/build.md)를 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--add-host`](../buildx/build.md#add-host) |  | 사용자 지정 호스트-IP 매핑 추가(`host:ip`) |
| [`--build-arg`](../buildx/build.md#build-arg) |  | 빌드 시점 변수 설정 |
| `--cache-from` |  | 캐시 소스로 고려할 이미지 |
| [`--cgroup-parent`](../buildx/build.md#cgroup-parent) |  | 빌드 중 `RUN` 명령어의 부모 cgroup 설정 |
| `--compress` |  | gzip을 사용하여 빌드 컨텍스트 압축 |
| `--cpu-period` |  | CPU CFS(Completely Fair Scheduler) 주기 제한 |
| `--cpu-quota` |  | CPU CFS(Completely Fair Scheduler) 할당량 제한 |
| `-c, --cpu-shares` |  | CPU 공유(상대적 가중치) |
| `--cpuset-cpus` |  | 실행을 허용할 CPU(0-3, 0,1) |
| `--cpuset-mems` |  | 실행을 허용할 MEM(0-3, 0,1) |
| [`-f, --file`](../buildx/build.md#file) |  | Dockerfile의 이름(기본값은 `PATH/Dockerfile`) |
| `--force-rm` |  | 중간 컨테이너를 항상 제거 |
| `--iidfile` |  | 이미지 ID를 파일에 쓰기 |
| `--isolation` |  | 컨테이너 격리 기술 |
| `--label` |  | 이미지의 메타데이터 설정 |
| `-m, --memory` |  | 메모리 제한 |
| `--memory-swap` |  | 메모리와 스왑을 합한 스왑 제한. 무제한 스왑을 활성화하려면 -1 |
| [`--network`](../buildx/build.md#network) |  | (API 1.25+) 빌드 중 RUN 명령어의 네트워킹 모드 설정 |
| `--no-cache` |  | 이미지를 빌드할 때 캐시를 사용하지 않음 |
| `--platform` |  | (API 1.38+) 서버가 멀티 플랫폼을 지원하는 경우 플랫폼 설정 |
| `--pull` |  | 항상 이미지의 최신 버전 풀 시도 |
| `-q, --quiet` |  | 빌드 출력을 숨기고 성공 시 이미지 ID 출력 |
| `--rm` | `true` | 빌드 성공 후 중간 컨테이너 제거 |
| `--security-opt` |  | 보안 옵션 |
| `--shm-size` |  | `/dev/shm`의 크기 |
| `--squash` |  | (API 1.25+) (실험적(데몬)) 새로 빌드된 레이어를 하나의 새 레이어로 스쿼시 |
| [`-t, --tag`](../buildx/build.md#tag) |  | `name:tag` 형식의 이름 및 선택적 태그 |
| [`--target`](../buildx/build.md#target) |  | 빌드할 대상 빌드 스테이지 설정 |
| `--ulimit` |  | ulimit 옵션 |
