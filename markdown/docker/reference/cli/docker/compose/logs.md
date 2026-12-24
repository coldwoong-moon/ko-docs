<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/logs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose logs

| 설명 | 컨테이너의 출력 보기 |
| - | - |
| **사용법** | `docker compose logs [OPTIONS] [SERVICE...]` |

## 설명

서비스의 로그 출력을 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --follow`](../container/logs.md#follow) |  | 로그 출력 따라가기 |
| `--index` |  | 서비스에 레플리카가 여러 개인 경우 컨테이너의 인덱스 |
| `--no-color` |  | 단색 출력 생성 |
| `--no-log-prefix` |  | 로그에 접두사를 출력하지 않음 |
| [`--since`](../container/logs.md#since) |  | 타임스탬프(예: 2013-01-02T13:23:37Z) 또는 상대 시간(예: 42분은 42m) 이후의 로그 표시 |
| [`-n, --tail`](../container/logs.md#tail) | `all` | 각 컨테이너의 로그 끝에서부터 표시할 줄 수 |
| [`-t, --timestamps`](../container/logs.md#timestamps) |  | 타임스탬프 표시 |
| [`--until`](../container/logs.md#until) |  | 타임스탬프(예: 2013-01-02T13:23:37Z) 또는 상대 시간(예: 42분은 42m) 이전의 로그 표시 |
