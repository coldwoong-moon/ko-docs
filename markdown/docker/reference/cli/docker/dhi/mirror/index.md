<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/mirror/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi mirror

| 설명 | Docker Hardened Images를 조직에 미러링 |
| - | - |

## 설명

Docker Hardened Images를 조직의 레지스트리에 미러링하는 명령입니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--org` |  | Docker Hub 조직(구성을 재정의) |

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker dhi mirror list`](list.md) | 미러링된 모든 Docker Hardened Images 목록 표시 |
| [`docker dhi mirror start`](start.md) | Docker Hardened Images 미러링 시작 |
| [`docker dhi mirror stop`](stop.md) | 하나 이상의 Docker Hardened Images 미러링 중지 |
