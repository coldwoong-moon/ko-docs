<!-- 원문: https://docs.docker.com/desktop/enterprise/enforce-sign-in/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 로그인 강제

**구독:** Team, Business<br>
**대상:** 관리자

기본적으로 사용자는 조직에 로그인하지 않고도 Docker Desktop을 사용할 수 있습니다. 사용자가 조직 구성원으로 로그인하지 않으면 구독 혜택을 받지 못하고, 조직에 구성된 보안 기능을 우회할 수 있습니다.

환경에 따라 다음과 같은 여러 방법으로 로그인을 강제할 수 있습니다.

- [레지스트리 키 방법(Windows 전용)](methods.md#windows-registry-key-method)
- [구성 프로필 방법(Mac 전용)](methods.md#mac-configuration-profiles-method-recommended)
- [`.plist` 방법(Mac 전용)](methods.md#mac-plist-file-method)
- [`registry.json` 방법(모든 플랫폼)](methods.md#all-platforms-registryjson-method)

[Settings Management](../hardened-desktop/settings-management/index.md)로 `admin-settings.json` 파일을 배포해도 로그인이 강제됩니다. [Settings Management와 로그인 강제](methods.md#settings-management-and-sign-in-enforcement)를 참고하세요.

이 페이지에서는 로그인 강제의 작동 방식을 개괄적으로 설명합니다.

## 로그인 강제의 작동 방식

Docker Desktop이 레지스트리 키, 구성 프로필, `.plist` 파일 또는 `registry.json` 파일을 감지하면 다음과 같이 작동합니다.

- **Sign in using your work email address** 프롬프트가 표시되어, Docker Desktop을 사용하려면 조직 구성원으로 로그인하도록 요구합니다. 프롬프트에는 필요한 조직과 이를 강제하는 방법이 표시됩니다.
- 사용자가 조직 구성원이 아닌 계정으로 로그인하면 자동으로 로그아웃되며 Docker Desktop을 사용할 수 없습니다. 프롬프트가 **You have been signed out**으로 바뀌고 그 이유를 설명합니다. 사용자는 다른 계정으로 다시 로그인할 수 있습니다.
- 사용자가 조직 구성원 계정으로 로그인하면 Docker Desktop을 정상적으로 사용할 수 있습니다.
- 사용자가 로그아웃하면 로그인 프롬프트가 다시 나타나며, 다시 로그인하기 전까지는 Docker Desktop을 더 이상 사용할 수 없습니다.

### Docker CLI에 미치는 영향

로그인 강제는 Docker CLI도 차단합니다. 로그인 프롬프트가 표시되는 동안 Docker Desktop의 API 프록시는 거의 모든 요청을 거부하고 터미널에 설명을 표시합니다. 예를 들면 다음과 같습니다.

```text
Sign in to continue using Docker Desktop. Membership in the [myorg] organization
is required. Sign in enforced by your administrators (via registry.json).
```

대괄호 안의 값은 `allowedOrgs`, `ALLOWEDORG` 또는 `--allowed-org`에 구성한 값입니다. 이 값은 조직 표시 이름이 아니라 [조직 네임스페이스](../../../accounts/organization/setup/index.md#names-versus-namespaces)여야 합니다. [로그인 강제 구성하기](methods.md)를 참고하세요.

- `docker run`, `docker pull`, `docker build`, `docker ps` 등 엔진에 접근하는 명령은 사용자가 로그인할 때까지 실패합니다.
- `docker version`, `docker info`, `docker login`은 계속 작동하므로 사용자는 CLI에서 로그인할 수 있습니다.

!!! important "Important"

    로그인 강제를 배포하기 전에 Docker CLI가 차단되는 상황에 대비하세요. 로그인이 강제된 머신에서 스크립트나 CI로 Docker CLI를 사용하는 작업은 해당 머신의 사용자가 조직 구성원으로 로그인할 때까지 작동하지 않습니다.

로그인 강제는 [SSO 강제](#enforcing-sign-in-versus-enforcing-single-sign-on-sso)와 별개입니다. SSO 강제는 사용자가 인증해야 하는지 여부가 아니라 인증하는 방법을 제어합니다.

### 이미 로그인한 사용자에게 미치는 영향

로그인 강제를 처음 배포할 때 이미 Docker Desktop을 실행 중인 사용자는 즉시 영향을 받지 않습니다. Docker Desktop은 시작할 때, 그리고 사용자가 로그인하거나 로그아웃할 때 강제 여부를 다시 평가합니다. 실행 중에는 새 구성을 폴링하지 않으므로, 새로 배포한 레지스트리 키, 구성 프로필, `.plist` 또는 `registry.json` 파일은 다음에 다시 시작할 때 적용됩니다.

다음에 Docker Desktop을 다시 시작하면 다음과 같이 작동합니다.

- 조직 구성원 계정으로 로그인한 사용자는 자동으로 다시 인증되어 중단 없이 계속 작업할 수 있습니다.
- 구성원이 아닌 계정으로 로그인한 사용자는 시작 시 즉시 로그아웃되고 **Sign in required!** 프롬프트가 표시됩니다.

## 로그인 강제와 싱글 사인온(SSO) 강제 비교

Docker Desktop 로그인 강제와 [SSO 강제](../../../security/authentication/single-sign-on/connect.md#enforce-sso)는 서로 다른 목적을 가진 별개의 기능입니다.

| 강제 유형                       | 설명                                                     | 이점                                                                                                                                                                                                                                                   |
|:----------------------------------|:----------------------------------------------------------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 로그인만 강제              | 사용자는 Docker Desktop을 사용하기 전에 로그인해야 합니다.                 | 사용자가 구독 혜택을 받고 보안 기능이 적용되도록 보장합니다. 또한 사용자 활동에 대한 인사이트를 얻을 수 있습니다.                                                                                                    |
| 싱글 사인온(SSO)만 강제 | 사용자가 로그인하는 경우 SSO를 사용해야 합니다.                  | 인증을 중앙화하고 ID 공급자가 설정한 통합 정책을 강제합니다.                                                                                                                                                                     |
| 둘 다 강제                      | 사용자는 Docker Desktop을 사용하기 전에 SSO로 로그인해야 합니다.       | 사용자가 구독 혜택을 받고 보안 기능이 적용되도록 보장합니다. 또한 사용자 활동에 대한 인사이트를 얻을 수 있습니다. 인증을 중앙화하고 ID 공급자가 설정한 통합 정책도 강제합니다. |
| 둘 다 강제하지 않음                   | 사용자가 로그인하는 경우 SSO 또는 Docker 자격 증명을 사용할 수 있습니다. | 사용자가 장벽 없이 Docker Desktop을 사용할 수 있지만, 보안과 인사이트가 줄어듭니다.                                                                                                                                                  |

## 다음 단계

- 로그인 강제를 설정하려면 [로그인 강제 구성하기](methods.md)를 참고하세요.
- SSO 강제를 구성하려면 [SSO 강제](../../../security/authentication/single-sign-on/connect.md)를 참고하세요.
