<!-- 원문: https://docs.langchain.com/langsmith/self-host-sso-recovery | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 SSO용 복구 관리자 로그인

SSO ID 제공자를 사용할 수 없거나 잘못 구성되었을 때 조직 관리자가 셀프 호스팅 LangSmith에 로그인할 수 있는 로컬 비밀번호 로그인을 구성합니다.

ID 제공자(IdP)가 중단되거나 잘못 구성되면 [SSO 로그인](https://docs.langchain.com/langsmith/self-host-sso)이 동작하지 않아 아무도 로그인할 수 없습니다. 복구 관리자 로그인을 사용하면 지정된 조직 관리자가 IdP 대신 로컬 비밀번호로 로그인할 수 있습니다.

네트워크 장애, 만료된 인증서, 폐기된 IdP 테넌트, 어느 한쪽의 구성 변경 등으로 모든 사람의 SSO가 실패할 때 사용하세요. 범용 로그인 방법이 아닙니다. 미리 구성해 두고 장애가 발생했을 때만 사용하세요.

!!! note

    복구 관리자 로그인을 구성하려면 v18 안정 계열에서는 LangSmith 차트 버전 0.18.2(애플리케이션 버전 0.18.2026112200) 이상, v19 계열에서는 차트 버전 0.19.0-rc.8(애플리케이션 버전 0.19.3rc1) 이상이 필요합니다.

## 사전 준비 {#prerequisites}

- 클라이언트 시크릿으로 [OAuth2.0/OIDC를 통한 SSO](https://docs.langchain.com/langsmith/self-host-sso)를 구성한 [셀프 호스팅](self-hosted.md) LangSmith(`authType: mixed`, `oauth.enabled: true`, 그리고 `oauthClientSecret` 설정). PKCE를 사용하는 OAuth는 지원되지 않으며 기본 인증은 비활성화되어 있어야 합니다.
- SSO로 이미 프로비저닝된 기존의 활성 조직 관리자 ID. 복구 관리자 로그인은 이 ID로 인증하며, 새 사용자나 별도의 자격 증명 저장소를 만들지 않습니다.

## 복구 관리자 구성하기

복구 관리자를 구성하려면 비밀번호 해시를 생성한 다음 해시와 관리자의 이메일을 Helm 값에 추가하세요.

### 1. 비밀번호 해시 생성하기

!!! note

    LangSmith CLI `v0.5.1` 이상이 필요합니다.

Helm 구성에는 복구 비밀번호의 해시만 들어가며 평문은 절대 들어가지 않습니다. [LangSmith CLI](langsmith-cli.md#hash-a-recovery-password)로 PBKDF2-SHA256 해시를 로컬에서 생성하세요.

```bash
langsmith auth hash-password
```

이 명령은 입력 내용을 표시하지 않고 비밀번호를 물은 다음 해시를 출력합니다. 로그인이나 API 키가 필요하지 않습니다.

### 2. Helm 값 설정하기

Helm 값에서 복구 관리자 로그인을 활성화하세요. `email`을 [사전 준비](#prerequisites)의 조직 관리자로 설정하고, 비밀번호 해시를 인라인이나 기존 Kubernetes 시크릿으로 제공하세요.

=== "Inline"

    ```yaml title="Helm"
    config:
      authType: mixed
      oauth:
        enabled: true
        # ...your existing OAuth configuration
      recoveryAdmin:
        enabled: true
        email: admin@example.com # Existing, enabled SSO organization admin
        passwordHash: "pbkdf2_sha256$600000$<salt>$<hash>" # From step 1
    ```

=== "Existing secret"

    시크릿의 `recovery_admin_password_hash` 키 아래에 해시를 추가하고, 값에서는 `passwordHash`를 빼세요. 시크릿에 들어가는 다른 키는 [기존 시크릿 사용하기](self-host-using-an-existing-secret.md#parameters)를 참고하세요.

    ```yaml title="Helm"
    config:
      existingSecretName: "langsmith-secrets"
      recoveryAdmin:
        enabled: true
        email: admin@example.com
    ```

    차트는 `email`을 민감한 정보로 취급하지 않으므로, 해시를 시크릿에서 가져오더라도 항상 값에 설정하세요.

관리자 ID가 비활성화되었거나 비활성화된 조직에 속해 있으면 LangSmith는 일반 로그인과 마찬가지로 복구 로그인을 거부합니다.

## 장애 중에 로그인하기

로그인 화면에는 복구 관리자 로그인 버튼이 없습니다. 로그아웃한 상태에서 인스턴스 URL에 `?recovery=true`를 덧붙이세요.

```text
https://langsmith.example.com/?recovery=true
```

**Log in via SSO** 화면이 이메일과 비밀번호 양식으로 바뀝니다. `config.recoveryAdmin.email`의 이메일과 1단계에서 해시한 비밀번호로 로그인하세요. 세션은 해당 조직 관리자로 인증되고, 그 관리자의 기존 권한을 가지며, 15분 뒤에 만료됩니다.

!!! tip

    이 URL을 사고 대응 런북에 기록해 두세요. UI에는 이 URL로 가는 링크가 없습니다.

차트 버전 0.19.0-rc.7 이상에서는 인스턴스 관리자이기도 한 복구 관리자가 로그인한 상태로 **Settings** > **Login & Provisioning** > **SSO**에서 ID 제공자를 고칠 수 있습니다. LangSmith는 파드를 다시 시작하지 않고 다음 로그인부터 저장된 ID 제공자로 전환합니다. v18 안정 계열에서는 `values.yaml`에서 ID 제공자를 고치고 다시 배포하세요. 자세한 내용은 [LangSmith에서 ID 제공자 변경하기](https://docs.langchain.com/langsmith/self-host-sso#change-the-identity-provider-in-langsmith)를 참고하세요.

## 함께 보기

- [OAuth2.0과 OIDC로 SSO 설정하기](https://docs.langchain.com/langsmith/self-host-sso)
- [인증 방법](authentication-methods.md)
- [기존 시크릿 사용하기](self-host-using-an-existing-secret.md)
- [셀프 호스팅 LangSmith의 재해 복구](https://docs.langchain.com/langsmith/self-host-disaster-recovery)
- [LangSmith CLI](langsmith-cli.md)
