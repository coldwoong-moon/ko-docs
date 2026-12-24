<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/feature/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp feature

| 설명 | 실험적 기능 관리 |
| - | - |

## 설명

Docker MCP Gateway의 실험적 기능을 관리합니다.

기능은 Docker 구성 파일(~/.docker/config.json)에 저장되며, 향후 버전에서 변경될 수 있는 선택적 기능을 제어합니다.

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker mcp feature disable`](disable.md) | 실험적 기능 비활성화 |
| [`docker mcp feature enable`](enable.md) | 실험적 기능 활성화 |
| [`docker mcp feature list`](list.md) | 사용 가능한 모든 기능과 상태 목록 표시 |
| [`docker mcp feature ls`](ls.md) | 사용 가능한 모든 기능과 상태 목록 표시 |
