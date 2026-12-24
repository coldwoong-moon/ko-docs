<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/mirror/stop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi mirror stop

| 설명 | 하나 이상의 Docker Hardened Images 미러링 중지 |
| - | - |
| **사용법** | `docker dhi mirror stop <repository> [repository...]` |

## 설명

하나 이상의 Docker Hardened Image 저장소의 미러링을 중지합니다.

여러 저장소를 위치 인수로 지정할 수 있습니다.

각 저장소는 다음과 같이 지정할 수 있습니다.

- namespace/name(예: myorg/dhi-python) - org는 --org 플래그 또는 구성과 일치해야 합니다.
- 이름만(예: dhi-python) - 간단하게 네임스페이스를 생략할 수 있으며,
    이 경우 명령은 자동으로 현재 org를 기본값으로 사용합니다.

예는 다음과 같습니다.

# 단일 저장소의 미러링 중지하기

docker dhi mirror stop myorg/dhi-python --org myorg

# 이름만 사용해 미러링 중지하기(기본값은 현재 org)

docker dhi mirror stop dhi-python --org myorg

# 여러 저장소의 미러링 중지하기

docker dhi mirror stop dhi-python dhi-golang dhi-node --org myorg

# 미러링을 중지하고 저장소 삭제하기

docker dhi mirror stop dhi-python dhi-golang --org myorg --delete

# 미러링을 중지하고 확인 프롬프트 없이 삭제하기

docker dhi mirror stop dhi-python dhi-golang --org myorg --delete --force

# 필터와 일치하는 모든 저장소의 미러링 중지하기(셸 치환 사용)

docker dhi mirror stop $(docker dhi mirror list --org myorg --filter golang --json | jq -r '.[].repository') --org myorg

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--delete` |  | 미러링을 중지한 후 저장소 삭제 |
| `-f, --force` |  | 저장소를 삭제할 때 확인 프롬프트 건너뛰기 |
