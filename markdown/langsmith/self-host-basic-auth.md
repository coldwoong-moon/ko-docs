<!-- 원문: https://docs.langchain.com/langsmith/self-host-basic-auth | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 이메일과 비밀번호를 사용한 기본 인증

기본 인증을 사용하면 외부 ID 제공자를 구성하지 않고도 사용자가 이메일과 비밀번호로 [셀프 호스팅](self-hosted.md) LangSmith에 로그인할 수 있습니다. [조직 관리자](rbac.md#organization-admin)가 LangSmith에서 직접 사용자를 관리하므로 인증이 [OAuth나 SSO](https://docs.langchain.com/langsmith/self-host-sso)에 의존하지 않고 자체적으로 동작합니다.

!!! tip

    셀프 호스팅 LangSmith에서 지원하는 인증 방법에 대한 설명은 [인증 방법](authentication-methods.md#self-hosted) 페이지를 참고하세요.

## 고려 사항

- 구성 매개변수를 바꿔 기본 인증 설치를 [클라이언트 시크릿을 사용하는 OAuth](https://docs.langchain.com/langsmith/self-host-sso)로 업그레이드할 수 있지만, 어떤 OAuth 모드에서도 기본 인증으로 되돌릴 수는 없습니다.
- 기존 [None](authentication-methods.md#none) 인증 설치에서 마이그레이션하는 경우가 아니라면([None 인증에서 마이그레이션하기](#migrating-from-none-auth) 참고), 새 기본 인증 설치에는 별도의 PostgreSQL 데이터베이스/스키마를 포함한 새 설치가 필요합니다.
- 사용자는 초대받을 때 자동 생성된 초기 비밀번호를 받으며, 이 비밀번호는 별도의 경로로 전달해야 합니다. 이후 조직 관리자라면 누구나 이 비밀번호를 변경할 수 있습니다.
- 기본 인증과 클라이언트 시크릿을 사용하는 OAuth를 동시에 활성화할 수 없습니다.
- 모든 기본 인증 사용자는 설치할 때 프로비저닝된 단일 `Default` [조직](administration-overview.md#organizations)을 공유합니다. 조직을 추가로 만드는 것은 지원되지 않습니다.

## 요구 사항과 기능

- 초기 비밀번호는 12자 이상이어야 하며 소문자, 대문자, 기호를 각각 하나 이상 포함해야 합니다([구성](#configuration) 참고).
- JWT 서명에 사용하는 시크릿에는 엄격한 요구 사항이 없지만, 안전하게 생성한 32자 이상의 문자열이어야 합니다. 예: [`openssl rand -base64 32`](https://docs.openssl.org/1.0.2/man1/rand/#description).

## None 인증에서 마이그레이션하기 {#migrating-from-none-auth}

!!! note

    [버전 0.7 이상](https://docs.langchain.com/langsmith/self-hosted-changelog)에서만 지원됩니다.

[None](authentication-methods.md#none) 인증 모드에서 기본 인증으로 마이그레이션하면 기존 트레이스, 데이터셋, 기타 리소스가 보존됩니다. LangSmith는 단일 'default' 사용자를 [구성 파일](#configuration)에 설정한 기본 인증 자격 증명으로 만든 사용자로 교체합니다. 기존 워크스페이스는 ID(`00000000-0000-0000-0000-000000000000`)를 유지하므로 기존 리소스가 계속 연결됩니다. 사용자가 교체되는 점을 제외하면, 마이그레이션된 설치는 새 기본 인증 설치와 똑같이 동작합니다.

마이그레이션하려면 [구성](#configuration)에 있는 기본 인증 구성을 적용한 다음 `helm upgrade`를 실행하세요.

## 구성 {#configuration}

!!! note

    JWT 시크릿을 변경하면 사용자가 로그아웃됩니다.

LangSmith Helm 값에 다음 블록을 추가해 기본 인증을 활성화하세요. 처음 설치할 때 LangSmith는 이 값을 사용해 `Default` 조직의 초기 조직 관리자 사용자를 만듭니다.

```yaml title="Helm"
config:
  authType: mixed
  basicAuth:
    enabled: true
    initialOrgAdminEmail: <YOUR EMAIL ADDRESS>
    initialOrgAdminPassword: <PASSWORD> # Must be at least 12 characters long and contain at least one lowercase, uppercase, and symbol
    jwtSecret: <SECRET>
```

구성하면 LangSmith에 이메일과 비밀번호를 입력하는 로그인 화면이 표시됩니다. `initialOrgAdminEmail`과 `initialOrgAdminPassword` 값으로 로그인하면 `Organization Admin` 역할을 가진 사용자가 자동으로 프로비저닝됩니다. 자세한 내용은 [조직 역할](administration-overview.md#organization-roles)을 참고하세요.
