<!-- 원문: https://docs.docker.com/reference/cli/docker/pass/plugins/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker pass plugins

| 설명 | 시크릿 엔진 플러그인 관리 |
| - | - |
| **사용법** | `docker pass plugins` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

시크릿 엔진이 시크릿 참조를 해석하는 데 사용하는 플러그인을 관리합니다.

각 플러그인은 패턴으로 자신의 범위를 선언하며, 엔진은 요청된 식별자와 패턴이 일치하는 플러그인으로 모든 조회를 라우팅합니다. `**`로 등록된 플러그인은 모든 요청을 받고, `docker/auth/**`로 범위가 한정된 플러그인은 Docker 인증 조회만 처리합니다.

하위 명령을 사용해 등록된 플러그인과 현재 상태를 확인하고, 구성 가능한 플러그인을 런타임에 활성화하거나 비활성화하며, 플러그인별 자격 증명(예: 1Password 서비스 계정 토큰)을 설정하거나 해체합니다.

## 예제

등록된 모든 플러그인과 상태를 나열합니다.

```sh
docker pass plugins ls
```

구성 가능한 플러그인을 활성화하거나 비활성화합니다.

```sh
docker pass plugins enable 1password-cli
docker pass plugins disable 1password-cli
```

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker pass plugins 1password`](1password/index.md) | 1Password SDK 플러그인 관리 |
| [`docker pass plugins disable`](disable.md) | 시크릿 엔진 플러그인 비활성화 |
| [`docker pass plugins enable`](enable.md) | 시크릿 엔진 플러그인 활성화 |
| [`docker pass plugins ls`](ls.md) | 등록된 시크릿 엔진 플러그인 목록 표시 |
