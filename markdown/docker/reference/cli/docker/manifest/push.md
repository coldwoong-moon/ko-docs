<!-- 원문: https://docs.docker.com/reference/cli/docker/manifest/push/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker manifest push

| 설명 | 매니페스트 목록을 저장소에 푸시 |
| - | - |
| **사용법** | `docker manifest push [OPTIONS] MANIFEST_LIST` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

매니페스트 목록을 저장소에 푸시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--insecure` |  | 안전하지 않은 레지스트리로의 푸시 허용 |
| `-p, --purge` |  | 푸시 후 로컬 매니페스트 목록 제거 |
