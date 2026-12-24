<!-- 원문: https://docs.docker.com/reference/cli/docker/manifest/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker manifest create

| 설명 | 어노테이션을 추가하고 레지스트리에 푸시할 로컬 매니페스트 목록 생성 |
| - | - |
| **사용법** | `docker manifest create MANIFEST_LIST MANIFEST [MANIFEST...]` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

어노테이션을 추가하고 레지스트리에 푸시할 로컬 매니페스트 목록을 만듭니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --amend` |  | 기존 매니페스트 목록 수정 |
| `--insecure` |  | 안전하지 않은 레지스트리와의 통신 허용 |
