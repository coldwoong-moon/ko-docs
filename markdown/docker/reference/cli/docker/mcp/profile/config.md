<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/profile/config/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp profile config

| 설명 | 프로필의 구성 업데이트 |
| - | - |
| **사용법** | `docker mcp profile config <profile-id> [--set <config-arg1> <config-arg2> ...] [--get <config-key1> <config-key2> ...] [--del <config-arg1> <config-arg2> ...]` |

## 설명

프로필의 구성을 업데이트합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--del` |  | 구성 값 삭제: <key>(여러 번 지정 가능) |
| `--format` | `human` | 지원되는 값: json, yaml, human. |
| `--get` |  | 구성 값 가져오기: <key>(여러 번 지정 가능) |
| `--get-all` |  | 모든 구성 값 가져오기 |
| `--set` |  | 구성 값 설정: <key>=<value>(반복 가능). 값을 JSON으로 지정해 타입이 있는 값(배열, 숫자, 불리언, 객체)을 설정할 수 있습니다. |
