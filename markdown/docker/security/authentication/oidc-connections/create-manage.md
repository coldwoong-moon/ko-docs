<!-- 원문: https://docs.docker.com/security/authentication/oidc-connections/create-manage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OIDC 연결 생성 및 관리

**구독:** Team, Business<br>
**대상:** 관리자

조직 소유자와 편집자는 Docker Home의 **OIDC connections**에서 OIDC 연결을 생성하고 관리합니다. 연결을 만든 뒤에는 단기 토큰으로 Docker Hub에 로그인할 수 있도록 GitHub Actions 워크플로를 구성하세요.

!!! note "Note"

    OIDC 연결은 신뢰할 수 있는 서드 파티로 GitHub만 지원합니다. GitHub Enterprise Cloud(GHEC)와 GitHub Enterprise Server(GHES)는 지원하지 않습니다.

## OIDC 연결 만들기

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택한 다음 **Identity & auth**로 이동합니다.
1. **OIDC connections**를 선택합니다.
1. **Create OIDC connection**을 선택하고 양식을 작성합니다.

    - **Connection name**, **Ruleset name**, **Subject claim**은 필수입니다. **Description**은 선택 사항입니다.
    - 규칙 세트, 주체 클레임, 리소스에 대해서는 [OIDC 연결 규칙 세트와 주체 클레임](rulesets-claims.md)을 참고하세요.

1. **Create connection**을 선택합니다.
1. OIDC 연결 ID를 복사합니다.

## GitHub Actions 워크플로 구성하기

`docker/login-action` 버전 4.5.0 이상을 사용하세요. 이 액션은 GitHub OIDC 토큰 교환과 Docker Hub 로그인을 한 단계로 처리합니다.

1. 워크플로 YAML에 다음을 추가합니다. `<YOUR_ORG_NAMESPACE>`는 Docker 조직 네임스페이스로, `<YOUR_CONNECTION_ID>`는 Docker Home에서 복사한 ID로 바꿉니다.

    ```yaml
    permissions:
      contents: read
      id-token: write

    jobs:
      build:
        runs-on: ubuntu-latest
        steps:
          - name: Docker login
            uses: docker/login-action@v4 # v4.5.0+
            with:
              username: <YOUR_ORG_NAMESPACE>
            env:
              DOCKERHUB_OIDC_CONNECTIONID: <YOUR_CONNECTION_ID>
    ```

    `username` 값은 Docker 조직 네임스페이스여야 합니다. 조직 계정만 OIDC로 로그인할 수 있습니다.

1. 워크플로를 실행하고 Docker에 로그인할 수 있는지 확인합니다.

### Docker Hardened Images와 증명 읽기

Docker가 발급한 OIDC 액세스 토큰으로 `dhi.io`와 `registry.scout.docker.com`의 읽기도 인증할 수 있습니다. 접근 요구 사항은 두 레지스트리가 서로 다릅니다. `docker/login-action`의 자동 OIDC 교환은 Docker Hub에 적용됩니다. `registry: dhi.io` 또는 `registry: registry.scout.docker.com`을 설정해도 이 교환은 수행되지 않습니다. 먼저 GitHub ID 토큰을 교환한 다음, 조직 네임스페이스를 사용자 이름으로, Docker가 발급한 액세스 토큰을 레지스트리 비밀번호로 사용하세요. [DHI 증명 워크플로](../../../dhi/how-to/use.md#authenticate-with-oidc-in-github-actions)를 참고하세요.

## OIDC 연결 관리하기

**OIDC connections** 페이지에서 연결을 보고, 편집하고, 비활성화하고, 삭제할 수 있습니다.

1. **Identity & auth**를 선택한 다음 **OIDC connections**를 선택합니다.
1. 대상 연결 ID가 있는 행을 찾습니다.
1. 작업 메뉴 아이콘을 선택해 옵션을 확인합니다.

    - **Edit**는 **Edit OIDC connection** 페이지를 엽니다. 이 페이지에서 연결 ID를 복사하거나, 규칙 세트를 업데이트하거나, **Failures** 탭을 열 수 있습니다. [연결 실패 보기](#view-connection-failures)를 참고하세요.
    - **Deactivate**는 GitHub 워크플로의 접근을 일시적으로 비활성화합니다.
    - **Activate**는 GitHub 워크플로의 접근을 복원합니다.
    - **Delete**는 연결을 영구적으로 삭제합니다.

## 연결 비활성화 또는 삭제하기

OIDC 연결을 비활성화하면 연결을 삭제하지 않고 GitHub 워크플로의 Docker 리소스 접근을 일시 중지할 수 있습니다. 비활성화된 연결은 Docker 액세스 토큰을 발급하지 않으므로, 연결을 활성화할 때까지 `docker/login-action`은 토큰 교환 단계에서 실패합니다.

!!! warning "Warning"

    OIDC 연결 삭제는 영구적입니다. `DOCKERHUB_OIDC_CONNECTIONID`가 삭제된 ID로 설정된 워크플로는 모두 토큰 교환 단계에서 실패합니다. 영향을 받는 모든 워크플로를 다시 실행하기 전에 이 환경 변수를 대체 연결 ID로 업데이트하세요.

## 연결 실패 보기

워크플로가 연결의 토큰 교환 단계에 도달했지만 토큰의 클레임과 일치하는 규칙 세트가 없으면 Docker가 실패를 기록합니다. GitHub Actions의 경우 토큰의 저장소 네임스페이스가 연결에 있는 `sub` 규칙의 네임스페이스와 일치할 때만 Docker가 실패를 기록합니다. 관련 없는 저장소는 **Failures** 행 없이 `access denied`를 받을 수도 있습니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택한 다음 **Identity & auth**로 이동합니다.
1. **OIDC connections**를 선택합니다.
1. 연결을 찾아 작업 메뉴를 열고 **Edit**를 선택합니다.
1. **Edit OIDC connection** 페이지에서 **Failures** 탭을 선택합니다.

**Failures** 탭은 보기 전용입니다. 클레임과 규칙 세트를 비교할 수 있도록 과거에 실패한 교환을 나열합니다. 테스트를 실행하거나 입력을 받지는 않습니다.

Docker가 해당 연결의 실패를 기록한 적이 없으면 탭에 **No failures have been reported for this connection**이 표시됩니다.

!!! note "Note"

    잘못된 연결 ID, 비활성화된 연결, 클레임 일치 확인 전에 실패하는 토큰 문제는 **Failures**에 나타나지 않습니다. [OIDC 연결 문제 해결](troubleshoot.md)을 참고하세요.

### 실패 항목 읽기

각 실패 행에는 다음이 포함됩니다.

- 교환이 실패한 날짜와 시간
- 일치하지 않은 규칙 세트 규칙. `claim = expected value` 형식으로 표시됩니다(예: `sub = repo:my-org/my-repo:ref:refs/heads/main`).
- GitHub ID 토큰에서 들어온 클레임 값. 일치하지 않으면 ❌로 표시됩니다.

토큰의 모든 클레임을 살펴보려면 **Show all claims**를 펼치세요. 펼친 표에는 **Incoming claim**과 **Value**가 나열됩니다. 유효성 검사에 실패한 클레임은 ❌와 함께 표시됩니다.

일치하지 않은 예상 값과 들어온 값을 함께 보고, 규칙 세트를 업데이트할지 토큰을 생성한 워크플로를 업데이트할지 결정하세요.

## 다음 단계

- [OIDC 연결 규칙 세트와 주체 클레임](rulesets-claims.md)
- [OIDC 연결 문제 해결](troubleshoot.md)
