<!-- 원문: https://docs.docker.com/reference/cli/docker/checkpoint/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker checkpoint create

| 설명 | 실행 중인 컨테이너에서 체크포인트 생성 |
| - | - |
| **사용법** | `docker checkpoint create [OPTIONS] CONTAINER CHECKPOINT` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

실행 중인 컨테이너에서 체크포인트를 생성합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--checkpoint-dir` |  | 사용자 지정 체크포인트 저장 디렉터리 사용 |
| `--leave-running` |  | 체크포인트 후 컨테이너를 계속 실행 |
