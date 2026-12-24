<!-- 원문: https://docs.docker.com/reference/cli/docker/pass/plugins/1password/purge/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker pass plugins 1password purge

| 설명 | 플러그인을 비활성화하고 저장된 1Password 서비스 계정 토큰 제거 |
| - | - |
| **사용법** | `docker pass plugins 1password purge` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

실행 중인 secrets-engine 데몬에서 `1password-sdk` 플러그인을 비활성화하고 로컬 OS 키체인에서 서비스 계정 토큰을 제거합니다.

purge 이후 플러그인은 더 이상 시크릿 해석에 참여하지 않으며 토큰은 로컬 스토리지에서 사라집니다. 다시 활성화하려면 `setup`을 다시 실행합니다.
