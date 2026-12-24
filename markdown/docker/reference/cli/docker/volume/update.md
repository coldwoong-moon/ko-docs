<!-- 원문: https://docs.docker.com/reference/cli/docker/volume/update/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker volume update

| 설명 | 볼륨 업데이트(클러스터 볼륨 전용) |
| - | - |
| **사용법** | `docker volume update [OPTIONS] [VOLUME]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

볼륨을 업데이트합니다(클러스터 볼륨 전용).

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--availability` | `active` | (API 1.42+) (Swarm) 클러스터 볼륨 가용성(`active`, `pause`, `drain`) |
