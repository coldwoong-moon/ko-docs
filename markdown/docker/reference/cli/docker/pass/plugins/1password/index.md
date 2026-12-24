<!-- 원문: https://docs.docker.com/reference/cli/docker/pass/plugins/1password/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker pass plugins 1password

| 설명 | 1Password SDK 플러그인 관리 |
| - | - |
| **사용법** | `docker pass plugins 1password` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

공식 1Password SDK를 통해 1Password를 기준으로 시크릿 참조를 해석하는 `1password-sdk` 플러그인을 관리합니다.

이 플러그인은 노출하려는 볼트로 범위를 한정한 [서비스 계정 토큰](https://developer.1password.com/docs/service-accounts/get-started/)으로 인증합니다. 토큰은 로컬 OS 키체인에 저장됩니다. 하위 명령을 사용해 토큰을 설치하거나(플러그인도 활성화됨) 제거합니다(플러그인도 비활성화됨).

이 플러그인으로 접근할 수 있는 항목은 다음 중 하나로 일치시킵니다.

- 원시 1Password 항목 ID,
- `<vault-id>/<title>`,
- `<vault-name>/<title>`,
- 네이티브 1Password 시크릿 참조 경로(`<vault>/<item>/<field>` 또는 `<vault>/<item>/<section>/<field>`). 앞에 `op://`가 붙은 것처럼 SDK를 통해 직접 해석됩니다.

제목 기반 형식의 일치는 1Password의 정규화 규칙을 따르며 대소문자를 구분하지 않으므로, 기존 `op://` 참조를 그대로 재사용할 수 있습니다.

## 예제

서비스 계정 토큰을 설치하고 플러그인을 활성화합니다.

```sh
echo "$OP_SERVICE_ACCOUNT_TOKEN" | docker pass plugins 1password setup
```

토큰을 제거하고 플러그인을 비활성화합니다.

```sh
docker pass plugins 1password purge
```

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker pass plugins 1password purge`](purge.md) | 플러그인을 비활성화하고 저장된 1Password 서비스 계정 토큰 제거 |
| [`docker pass plugins 1password setup`](setup.md) | 1Password 서비스 계정 토큰을 설정하고 플러그인 활성화 |
