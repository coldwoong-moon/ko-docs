<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/alpha/watch/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose alpha watch

| 설명 | 서비스의 빌드 컨텍스트를 감시하고 파일이 업데이트되면 컨테이너 재빌드/새로 고침 |
| - | - |
| **사용법** | `docker compose alpha watch [SERVICE...]` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

서비스의 빌드 컨텍스트를 감시하고 파일이 업데이트되면 컨테이너를 재빌드하거나 새로 고칩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--no-up` |  | 감시하기 전에 서비스를 빌드 및 시작하지 않음 |
| `--quiet` |  | 빌드 출력 숨기기 |
