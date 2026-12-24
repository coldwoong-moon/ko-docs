<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/grafana/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 기본 인증 설정하기

Grafana는 비밀번호 인증이 기본적으로 활성화된 기본 인증 시스템을 제공합니다. 이 문서에서는 기본 인증을 관리하고 강화하는 설정 옵션을 자세히 설명합니다.

## 기본 인증 비활성화하기

기본 인증을 비활성화하려면 다음 설정을 사용합니다.

```bash
[auth.basic]
enabled = false
```

## 비밀번호 정책

기본적으로 Grafana의 비밀번호 정책은 기본 인증 사용자에게 최소 네 글자를 요구합니다. 더 강력한 비밀번호 정책을 적용하려면 `password_policy` 설정 옵션을 활성화합니다.

`password_policy` 옵션이 활성화되면 새 비밀번호와 업데이트된 비밀번호는 다음 기준을 충족해야 합니다.

- 12자 이상
- 대문자 하나 이상
- 소문자 하나 이상
- 숫자 하나 이상
- 특수 문자 하나 이상

```bash
[auth.basic]
password_policy = true
```

!!! note

    새 비밀번호 정책을 준수하지 않는 기존 비밀번호는 사용자가 비밀번호를 업데이트할 때까지 영향을 받지 않습니다.

## 로그인 양식 비활성화하기

Grafana 로그인 양식을 숨기려면 다음 설정을 사용합니다.

```bash
[auth]
disable_login_form = true
```

인증이 전적으로 외부 메커니즘이나 싱글 사인온(SSO)을 통해 처리되는 설정에서 유용할 수 있습니다.
