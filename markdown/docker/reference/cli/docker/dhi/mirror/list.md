<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/mirror/list/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi mirror list

| 설명 | 미러링된 모든 Docker Hardened Images 목록 표시 |
| - | - |
| **사용법** | `docker dhi mirror list` |

## 설명

현재 조직의 레지스트리에 미러링 중인 모든 Docker Hardened Images를 나열합니다.

소스 저장소, 대상 저장소, 미러링 상태를 표시합니다.

예는 다음과 같습니다.

# 미러링된 모든 저장소 나열하기

docker dhi mirror list --org myorg

# 이미지 저장소만 나열하기

docker dhi mirror list --org myorg --type image

# helm 차트 저장소만 나열하기

docker dhi mirror list --org myorg --type helm-chart

# 이름으로 특정 저장소 검색하기

docker dhi mirror list --org myorg --filter dhi-python

# JSON 형식으로 출력하기

docker dhi mirror list --org myorg --json

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --filter` |  | 저장소 이름으로 필터링(부분 일치) |
| `--json` |  | JSON 형식으로 출력 |
| `--type` |  | 저장소 유형으로 필터링(image 또는 helm-chart) |
