<!-- 원문: https://docs.docker.com/reference/cli/docker/manifest/inspect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker manifest inspect

| 설명 | 이미지 매니페스트 또는 매니페스트 목록 표시 |
| - | - |
| **사용법** | `docker manifest inspect [OPTIONS] [MANIFEST_LIST] MANIFEST` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

이미지 매니페스트 또는 매니페스트 목록을 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--insecure` |  | 안전하지 않은 레지스트리와의 통신 허용 |
| `-v, --verbose` |  | 레이어와 플랫폼을 포함한 추가 정보 출력 |
