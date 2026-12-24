<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/gateway/run/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp gateway run

| 설명 | 게이트웨이 실행 |
| - | - |
| **사용법** | `docker mcp gateway run` |

## 설명

게이트웨이를 실행합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--additional-catalog` |  | 기본 카탈로그에 추가할 카탈로그 경로 |
| `--additional-config` |  | 기본 config.yaml과 병합할 추가 구성 경로 |
| `--additional-registry` |  | 기본 registry.yaml과 병합할 추가 레지스트리 경로 |
| `--additional-tools-config` |  | 기본 tools.yaml과 병합할 추가 도구 경로 |
| `--block-network` |  | 도구가 금지된 네트워크 리소스에 접근하지 못하도록 차단 |
| `--block-secrets` | `true` | 시크릿이 도구로 전송되거나 도구에서 수신되지 않도록 차단 |
| `--catalog` |  | docker 카탈로그 경로(절대 경로 또는 ~/.docker/mcp/catalogs/ 기준 상대 경로) |
| `--config` |  | 구성 파일 경로(절대 경로 또는 ~/.docker/mcp/ 기준 상대 경로) |
| `--cpus` | `1` | 각 MCP Server에 할당되는 CPU(기본값 1) |
| `--debug-dns` |  | DNS 확인 디버깅 |
| `--dry-run` |  | 게이트웨이를 시작하되 연결을 수신 대기하지 않기(구성 테스트에 유용) |
| `--enable-all-servers` |  | 카탈로그의 모든 서버 활성화(개별 --servers 옵션 대신 사용) |
| `--interceptor` |  | 사용할 인터셉터 목록(형식: when:type:path, 예: 'before:exec:/bin/path') |
| `--log-calls` | `true` | 도구 호출 로깅 |
| `--long-lived` |  | 컨테이너가 오래 유지되며 게이트웨이가 중지될 때까지 제거되지 않습니다. 상태가 있는 서버에 유용합니다. |
| `--mcp-registry` |  | 서버를 가져올 MCP 레지스트리 URL(반복 가능) |
| `--memory` | `2Gb` | 각 MCP Server에 할당되는 메모리(기본값 2Gb) |
| `--oci-ref` |  | 사용할 OCI 이미지 참조 |
| `--port` |  | 수신 대기할 TCP 포트(기본적으로 stdio에서 수신 대기) |
| `--profile` |  | 사용할 프로필 ID(--servers 및 --enable-all-servers와 함께 사용할 수 없음) |
| `--registry` |  | 레지스트리 파일 경로(절대 경로 또는 ~/.docker/mcp/ 기준 상대 경로) |
| `--secrets` | `docker-desktop` | 시크릿을 검색할 경로를 콜론으로 구분해 지정합니다. `docker-desktop` 또는 .env 파일의 경로를 사용할 수 있습니다(기본적으로 Docker Desktop의 시크릿 API 사용). |
| `--servers` |  | 활성화할 서버의 이름(비어 있지 않으면 --registry 플래그 무시) |
| `--static` |  | 정적 모드(미리 시작된 서버) 활성화 |
| `--tools` |  | 활성화할 도구 목록 |
| `--tools-config` |  | 도구 파일 경로(절대 경로 또는 ~/.docker/mcp/ 기준 상대 경로) |
| `--transport` | `stdio` | stdio, sse 또는 streaming. DNS 리바인딩 공격을 방지하기 위해 localhost 인증에 MCP_GATEWAY_AUTH_TOKEN 환경 변수를 사용합니다. |
| `--verbose` |  | 자세한 출력 |
| `--verify-signatures` |  | 서버 이미지의 서명 확인 |
| `--watch` | `true` | 변경 사항을 감시하고 게이트웨이를 다시 구성 |
