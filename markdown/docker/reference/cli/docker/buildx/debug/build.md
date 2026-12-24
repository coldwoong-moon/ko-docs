<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/debug/build/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx debug build

| 설명 | 빌드 시작 |
| - | - |
| **사용법** | `docker buildx debug build [OPTIONS] PATH \| URL \| -` |
| **별칭** | `docker build` `docker builder build` `docker image build` `docker buildx b` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

빌드를 시작합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--add-host` |  | 사용자 지정 호스트-IP 매핑 추가(형식: `host:ip`) |
| `--allow` |  | 추가 특권 권한(entitlement) 허용(예: `network.host`, `security.insecure`, `device`, `buildx.local.delete`) |
| `--annotation` |  | 이미지에 어노테이션 추가 |
| `--attest` |  | 증명(attestation) 매개변수(형식: `type=sbom,generator=image`) |
| `--build-arg` |  | 빌드 시점 변수 설정 |
| `--build-context` |  | 추가 빌드 컨텍스트(예: name=path) |
| `--cache-from` |  | 외부 캐시 소스(예: `user/app:cache`, `type=local,src=path/to/dir`) |
| `--cache-to` |  | 캐시 내보내기 대상(예: `user/app:cache`, `type=local,dest=path/to/dir`) |
| `--call` | `build` | 빌드 평가 메서드 설정(`check`, `outline`, `targets`) |
| `--cgroup-parent` |  | 빌드 중 `RUN` 명령어의 부모 cgroup 설정 |
| `--check` |  | `--call=check`의 축약형 |
| `-f, --file` |  | Dockerfile 이름(기본값: `PATH/Dockerfile`) |
| `--iidfile` |  | 이미지 ID를 파일에 쓰기 |
| `--label` |  | 이미지 메타데이터 설정 |
| `--load` |  | `--output=type=docker`의 축약형 |
| `--metadata-file` |  | 빌드 결과 메타데이터를 파일에 쓰기 |
| `--network` |  | 빌드 중 `RUN` 명령어의 네트워킹 모드 설정 |
| `--no-cache` |  | 이미지를 빌드할 때 캐시를 사용하지 않음 |
| `--no-cache-filter` |  | 지정한 스테이지를 캐시하지 않음 |
| `-o, --output` |  | 출력 대상(형식: `type=local,dest=path`) |
| `--platform` |  | 빌드의 대상 플랫폼 설정 |
| `--policy` |  | 정책 구성(형식: `filename=path[,filename=path][,reset=true\|false][,disabled=true\|false][,strict=true\|false][,log-level=level]`) |
| `--progress` | `auto` | 진행 상황 출력 유형 설정(`auto`, `none`,  `plain`, `quiet`, `rawjson`, `tty`). 컨테이너 출력을 표시하려면 plain 사용 |
| `--provenance` |  | `--attest=type=provenance`의 축약형 |
| `--pull` |  | 참조된 모든 이미지를 항상 풀하도록 시도 |
| `--push` |  | `--output=type=registry,unpack=false`의 축약형 |
| `-q, --quiet` |  | 빌드 출력을 숨기고 성공 시 이미지 ID 출력 |
| `--resource` |  | 빌드 컨테이너의 리소스 제한(형식: `memory=2g`, `cpu-quota=50000`) |
| `--sbom` |  | `--attest=type=sbom`의 축약형 |
| `--secret` |  | 빌드에 노출할 시크릿(형식: `id=mysecret[,src=/local/secret]`) |
| `--shm-size` |  | 빌드 컨테이너의 공유 메모리 크기 |
| `--ssh` |  | 빌드에 노출할 SSH 에이전트 소켓 또는 키(형식: `default\|<id>[=<socket>\|<key>[,<key>]]`) |
| `-t, --tag` |  | 이미지 식별자(형식: `[registry/]repository[:tag]`) |
| `--target` |  | 빌드할 대상 빌드 스테이지 설정 |
| `--ulimit` |  | ulimit 옵션 |
