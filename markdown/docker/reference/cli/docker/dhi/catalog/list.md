<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/catalog/list/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi catalog list

| 설명 | 사용 가능한 Docker Hardened Images 목록 표시 |
| - | - |
| **사용법** | `docker dhi catalog list` |

## 설명

카탈로그에서 사용 가능한 모든 Docker Hardened Images와 Helm 차트를 나열합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --filter` |  | 이름으로 필터링(대소문자를 구분하지 않는 부분 문자열 일치) |
| `--fips` |  | FIPS 준수 이미지로 필터링(제외하려면 --fips=false 사용) |
| `--json` |  | JSON 형식으로 출력 |
| `--stig` |  | STIG 인증 이미지로 필터링(제외하려면 --stig=false 사용) |
| `--type` |  | 유형으로 필터링(image, helm, chart 또는 helm-chart) |
