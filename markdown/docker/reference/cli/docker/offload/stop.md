<!-- 원문: https://docs.docker.com/reference/cli/docker/offload/stop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker offload stop

| 설명 | Docker Offload 세션 중지 |
| - | - |
| **사용법** | `docker offload stop [OPTIONS]` |

## 설명

Docker Offload 세션을 중지합니다.

중지의 동작과 적용되는 옵션은 명령이 사용하는 Docker Offload 버전에 따라 다릅니다. 버전은 Docker Desktop 설정의 **Enable Docker Offload**로 정해집니다.

설정이 꺼져 있거나 표시되지 않으면 현재 버전의 Docker Offload를 사용합니다. 중지하면 샌드박스가 일시 중지되고 다음 `docker offload
create`에서 재개됩니다. 계정의 모든 머신이 같은 샌드박스를 사용하므로 중지하면 모든 머신에서 샌드박스가 일시 중지됩니다. 대신 샌드박스를 삭제하려면 `docker
offload rm`을 사용합니다. `--terminate` 옵션은 사용할 수 없습니다.

설정이 켜져 있으면 Docker Offload v1을 사용합니다. 중지하면 세션이 종료되고 클라우드 환경과 그 안의 모든 것이 제거됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--terminate` |  | 원격 리스 종료. Docker Offload v1 전용 |
