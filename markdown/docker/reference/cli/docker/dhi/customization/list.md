<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/customization/list/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi customization list

| 설명 | 모든 사용자 지정 목록 표시 |
| - | - |
| **사용법** | `docker dhi customization list` |

## 설명

모든 Docker Hardened Images 사용자 지정을 나열합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--bulk-id` |  | 일괄 사용자 지정 ID로 필터링(정확히 일치) |
| `-f, --filter` |  | 사용자 지정 이름으로 필터링(대소문자를 구분하지 않는 부분 문자열 일치) |
| `--json` |  | JSON 형식으로 출력 |
| `-r, --repo` |  | 대상 저장소로 필터링(대소문자를 구분하지 않는 부분 문자열 일치) |
| `--source` |  | DHI 소스 저장소로 필터링(대소문자를 구분하지 않는 부분 문자열 일치) |
