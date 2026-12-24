<!-- 원문: https://docs.docker.com/reference/cli/docker/offload/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker offload

| 설명 | CLI에서 Docker Offload 제어 |
| - | - |
| **사용법** | `docker offload` |

## 설명

CLI에서 Docker Offload를 제어합니다.

Docker Offload에는 두 가지 버전이 있으며, 일부 명령은 그중 한 버전에만 속합니다.

| 명령 | Docker Offload | Docker Offload v1 |
| --- | --- | --- |
| `docker offload create` | 예 | 아니요 |
| `docker offload rm` | 예 | 아니요 |
| `docker offload start` | 아니요 | 예 |
| `docker offload stop` | 예 | 예 |
| `docker offload status` | 예 | 예 |
| `docker offload diagnose` | 아니요 | 예 |
| `docker offload version` | 예 | 예 |

다른 버전에 속한 명령을 실행하면 어떤 설정을 변경해야 하는지 알려 주는 오류가 표시됩니다. 자세한 내용은 [Docker
Offload](../../../../offload/index.md)와 [Docker Offload
v1](../../../../offload/v1/index.md)을 참고하세요.

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker offload create`](create.md) | Docker Offload 클라우드 샌드박스 생성 |
| [`docker offload diagnose`](diagnose.md) | Docker Offload의 진단 정보 출력 |
| [`docker offload rm`](rm.md) | Docker Offload 클라우드 샌드박스 제거 |
| [`docker offload start`](start.md) | Docker Offload v1 세션 시작 |
| [`docker offload status`](status.md) | Docker Offload 연결 상태 표시 |
| [`docker offload stop`](stop.md) | Docker Offload 세션 중지 |
| [`docker offload version`](version.md) | 버전 출력 |
