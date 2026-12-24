<!-- 원문: https://docs.docker.com/security/authentication/oidc-connections/troubleshoot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OIDC 연결 문제 해결

**구독:** Team, Business<br>
**대상:** 관리자

OIDC 연결 문제는 일치하지 않는 규칙 세트, 비활성 상태이거나 잘못된 연결 ID, 또는 GitHub Actions 워크플로에서 비롯될 수 있습니다. 다음 절에서는 흔한 오류와 해결 방법을 설명합니다.

Docker Home에서 실패한 토큰 교환을 살펴보려면 [연결 실패 보기](create-manage.md#view-connection-failures)를 참고하세요.

## 주체 클레임이 규칙 세트와 일치하지 않음

### 오류 메시지

GitHub Actions에서 로그인 단계가 토큰 교환 중에 실패합니다. Docker는 다음을 반환합니다.

```text
access denied
```

Docker가 실패를 기록하면 **Failures** 탭에 예상 주체 클레임이 GitHub에서 들어온 `sub` 값과 나란히 표시됩니다. 실패 행이 없으면 워크플로가 올바른 연결 ID를 사용하는지, 규칙 세트의 `sub` 패턴이 해당 저장소의 네임스페이스를 포함하는지 확인하세요. [연결 실패 보기](create-manage.md#view-connection-failures)를 참고하세요.

### 원인

- 워크플로의 저장소, 브랜치, 태그, 풀 리퀘스트 또는 환경이 규칙 세트가 예상하는 것과 다른 `sub` 값을 생성합니다.
- 규칙 세트가 좁은 패턴을 사용하는데 워크플로가 다른 참조에서 실행됩니다(예: `main` 대신 기능 브랜치).
- GitHub 저장소는 변경 불가능한 주체 클레임을 발급하는데 규칙 세트는 여전히 변경 가능한 `repo:org/repo:...` 주체를 사용합니다. [주체 클레임](rulesets-claims.md#subject-claims)을 참고하세요.

### 해결 방법

1. 행이 있으면 연결의 **Failures** 탭을 열고 예상 `sub` 값을 ❌로 표시된 들어온 값과 비교합니다.
1. **Rulesets** 탭에서 규칙 세트의 **Subject claim**을 워크플로와 일치하도록 업데이트하거나, 적절한 곳에 와일드카드를 사용합니다. [규칙 세트와 주체 클레임](rulesets-claims.md)을 참고하세요.
1. **Save connection**을 선택한 다음 GitHub Actions 워크플로를 다시 실행합니다.

## 연결 ID가 유효하지 않거나 연결이 비활성 상태임

### 오류 메시지

GitHub Actions에서 로그인 단계가 토큰 교환 중에 실패합니다. Docker는 다음을 반환합니다.

```text
connection_id is invalid
```

워크플로에 연결 ID가 아예 없으면 Docker는 대신 `connection_id is required when subject_token_type is id_token`을 반환합니다.

`connection_id is invalid`는 ID의 형식이 잘못되었거나, ID가 존재하지 않거나, 연결이 비활성화 또는 삭제된 경우에도 나타납니다. 비활성화되거나 삭제된 연결은 토큰 교환에 사용할 수 없으므로 Docker는 해당 ID를 유효하지 않은 것으로 처리합니다.

이 실패는 **Failures** 탭에 행을 추가하지 않습니다.

### 원인

- 워크플로에 `DOCKERHUB_OIDC_CONNECTIONID`가 없거나, 그 값이 Docker Home에 표시된 연결 ID와 일치하지 않습니다.
- **OIDC connections** 작업 메뉴에서 연결이 비활성화되었습니다. 비활성 연결에는 알 수 없는 ID와 같은 유효하지 않은 ID 오류가 사용됩니다.
- 연결이 삭제되었는데 워크플로가 여전히 이전 ID를 참조합니다.

### 해결 방법

1. Docker Home에서 **OIDC connections**를 열고 연결 상태를 확인합니다.
1. 연결이 비활성 상태이면 작업 메뉴를 열고 **Activate**를 선택합니다.
1. 연결이 삭제되었다면 새 연결을 만들고 영향을 받는 모든 워크플로에서 `DOCKERHUB_OIDC_CONNECTIONID`를 업데이트합니다. [OIDC 연결 생성 및 관리](create-manage.md)를 참고하세요.
1. 연결이 활성 상태이면 **Edit OIDC connection** 페이지에서 연결 ID를 복사하고 워크플로가 정확히 그 값을 사용하는지 확인합니다.

## 주체 토큰 오류

### 오류 메시지

GitHub Actions에서 로그인 단계가 토큰 교환 전이나 교환 중에 실패합니다. Docker는 다음 중 하나를 반환할 수 있습니다.

```text
subject_token is required
subject_token is invalid
subject_token has expired
subject_token audience mismatch
subject_token issuer mismatch
```

이러한 실패는 Docker가 규칙 세트를 평가하기 전에 교환이 실패하는 것이므로 **Failures** 탭에 나타나지 않습니다.

### 원인

- 워크플로가 로그인 단계에 GitHub OIDC ID 토큰을 제공하지 않습니다.
- 토큰이 만료되었거나, 아직 유효하지 않거나, 예상되는 발급자 또는 대상(audience)과 일치하지 않습니다.
- 공급자의 키로 토큰을 검증할 수 없습니다.

### 해결 방법

1. 작업이 GitHub에 OIDC 토큰을 발급할 권한을 부여하는지 확인합니다.

    ```yaml
    permissions:
      contents: read
      id-token: write
    ```

1. 조직 이름과 연결 ID를 지정해 `docker/login-action` 버전 4.5.0 이상을 사용합니다. [GitHub Actions 워크플로 구성하기](create-manage.md#configure-a-github-actions-workflow)를 참고하세요.
1. GitHub가 새 ID 토큰을 발급하도록 워크플로를 다시 실행합니다.

## 사용자 이름이 조직이 아님

### 원인

- `docker/login-action`의 `username` 입력이 조직 이름이 아니라 개인 Docker Hub 계정입니다.
- 조직 계정만 OIDC 연결로 로그인할 수 있습니다.

### 해결 방법

1. `username`을 OIDC 연결을 소유한 Docker 조직으로 설정합니다.
1. 해당 조직이 Docker Home에서 연결을 만든 조직과 일치하는지 확인합니다.

## 관련 정보

- [OIDC 연결 생성 및 관리](create-manage.md)
- [연결 실패 보기](create-manage.md#view-connection-failures)
- [OIDC 규칙 세트와 주체 클레임](rulesets-claims.md)
- [OIDC 연결 개요](index.md)
