<!-- 원문: https://docs.docker.com/reference/cli/docker/pass/plugins/1password/setup/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker pass plugins 1password setup

| 설명 | 1Password 서비스 계정 토큰을 설정하고 플러그인 활성화 |
| - | - |
| **사용법** | `docker pass plugins 1password setup` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

1Password [서비스 계정 토큰](https://developer.1password.com/docs/service-accounts/get-started/)을 로컬 OS 키체인에 저장하고 `1password-sdk` 플러그인을 활성화합니다.

토큰은 STDIN에서 읽으며 이전에 저장된 토큰을 대체합니다. 토큰이 저장되면 이후 조회가 1Password를 기준으로 해석되도록 시크릿 엔진에 플러그인 활성화를 요청합니다.

서비스 계정 토큰은 정해진 볼트 집합으로 범위가 한정되며, 해당 볼트의 항목만 이 플러그인으로 접근할 수 있습니다.
