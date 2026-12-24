<!-- 원문: https://docs.docker.com/reference/cli/docker/manifest/annotate/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker manifest annotate

| 설명 | 로컬 이미지 매니페스트에 추가 정보 추가 |
| - | - |
| **사용법** | `docker manifest annotate [OPTIONS] MANIFEST_LIST MANIFEST` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

로컬 이미지 매니페스트에 추가 정보를 추가합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--arch` |  | 아키텍처 설정 |
| `--os` |  | 운영 체제 설정 |
| `--os-features` |  | 운영 체제 기능 설정 |
| `--os-version` |  | 운영 체제 버전 설정 |
| `--variant` |  | 아키텍처 변형 설정 |
