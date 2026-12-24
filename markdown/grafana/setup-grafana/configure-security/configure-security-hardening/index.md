<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-security-hardening/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 보안 강화 설정하기

보안 강화를 사용하면 추가 보안을 적용하여 악의적인 공격자가 특정 취약점을 악용하는 것을 막는 데 도움을 줄 수 있습니다.

!!! note

    이러한 설정은 [grafana.ini 설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#configuration-file-location)에서 사용할 수 있습니다. 설정 파일의 변경 사항을 적용하려면 Grafana 서버를 다시 시작합니다.

## 쿠키에 대한 추가 보안

Grafana가 HTTPS를 사용하는 경우 시스템이 웹 UI 접근을 인증하는 데 사용하는 쿠키를 더욱 안전하게 보호할 수 있습니다. 쿠키에 추가 보안을 적용하면 공격자가 쿠키 값을 얻어 발생하는 특정 공격을 완화할 수 있습니다.

!!! note

    다음 설정이 제대로 작동하려면 Grafana가 HTTPS를 사용해야 합니다.

### 쿠키에 Secure 어트리뷰트 추가하기

일부 MITM 공격을 완화하려면 사용자를 인증하는 데 사용되는 쿠키에 `Secure` 어트리뷰트를 추가합니다. 이 어트리뷰트는 사용자가 유효한 HTTPS 보안 연결을 통해서만 쿠키를 보내도록 강제합니다.

예:

```toml
[security]
# Set to true if you host Grafana behind HTTPS. The default value is false.
cookie_secure = true
```

### 쿠키에 SameSite 어트리뷰트 추가하기

거의 모든 CSRF 공격을 완화하려면 *cookie_samesite* 옵션을 `strict`로 설정합니다. 이 설정은 클라이언트가 교차 사이트 요청에 쿠키를 보내는 것을 막고 쿠키를 만든 사이트에서만 보내도록 합니다.

예:

```toml
[security]
# set cookie SameSite attribute. defaults to `lax`. can be set to "lax", "strict", "none" and "disabled"
cookie_samesite = strict
```

!!! note

    SameSite 어트리뷰트를 "strict"로 설정하면 Grafana 인스턴스 안에서 사용자가 클릭하는 경우에만 작동합니다. 기본 옵션인 "lax"는 이렇게 동작하지 않습니다.

    로그인에 OAuth/SAML을 사용하려면 이 어트리뷰트를 `lax`로 설정해야 합니다.

### 쿠키 이름에 접두사 추가하기

[쿠키 접두사](https://googlechrome.github.io/samples/cookie-prefixes/)를 추가하여 쿠키 인증을 더욱 안전하게 보호할 수 있습니다. 특별한 접두사가 없는 쿠키는 사이트가 HTTPS를 사용하더라도 중간자 공격에서 덮어써질 수 있습니다. 쿠키 접두사는 특정 기준이 충족되는 경우에만 클라이언트가 쿠키를 받아들이도록 강제합니다.
현재 쿠키 이름에 `__Secure-` 또는 `__Host-` 접두사를 추가합니다. 후자는 Set-Cookie 헤더를 보낸 호스트에서만 쿠키를 만들 수 있게 하여 추가 보호를 제공합니다.

예:

```toml
[auth]
# Login cookie name
login_cookie_name = __Host-grafana_session
```

## 보안 헤더

Grafana에는 XSS 같은 특정 공격을 완화하는 데 도움이 되도록 설정할 수 있는 몇 가지 추가 헤더가 포함되어 있습니다.

### 콘텐츠 보안 정책 추가하기

콘텐츠 보안 정책(CSP)은 인라인 스크립트 실행을 허용하거나 특정 도메인에서 이미지를 로드하는 등 웹 브라우저가 콘텐츠를 처리하는 방식을 제어하는 HTTP 응답 헤더입니다. 기본 CSP 템플릿은 일부 공격에 대해 충분한 보호를 제공하도록 이미 설정되어 있습니다. 이를 통해 그러한 취약점이 있더라도 공격자가 임의의 JavaScript를 실행하기가 더 어려워집니다.

예:

```toml
[security]
# Enable adding the Content-Security-Policy header to your requests.
# CSP enables you to control the resources the user agent can load and helps prevent XSS attacks.
content_security_policy = true

# Set the Content Security Policy template that is used when the Content-Security-Policy header is added to your requests.
# $NONCE in the template includes a random nonce.
# $ROOT_PATH is server.root_url without the protocol.
content_security_policy_template = """script-src 'self' 'unsafe-eval' 'unsafe-inline' 'strict-dynamic' $NONCE;object-src 'none';font-src 'self';style-src 'self' 'unsafe-inline' blob:;img-src * data: blob:;base-uri 'self';connect-src 'self' grafana.com ws://$ROOT_PATH wss://$ROOT_PATH;manifest-src 'self';media-src 'none';form-action 'self';"""
```

### Trusted Types 활성화하기

**현재 개발 중입니다. [Trusted types](https://github.com/w3c/trusted-types/blob/main/explainer.md)는 [브라우저 지원이 제한적인](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/trusted-types#browser_compatibility) 실험적 Javascript API입니다.**

Trusted Types는 요소에 `innerHTML`을 설정하는 것 같은 주입 싱크에 사용되는 문자열을 개발자가 새니타이즈하도록 강제하여 DOM XSS의 위험을 줄입니다. 또한 Trusted Types를 활성화하면 이러한 주입 싱크는 문자열을 새니타이즈하거나 그대로 두고 "safe"로 반환하는 정책을 거쳐야 합니다. 이는 jQuery, Angular, 나아가 서드파티 플러그인 같은 서드파티 라이브러리의 클라이언트 측 주입 취약점으로부터 어느 정도 보호해 줍니다.

주입 싱크가 자동으로 새니타이즈되는 강제 모드로 Trusted Types를 활성화하려면 다음을 수행합니다.

- 설정에서 `content_security_policy`를 활성화합니다.
- 설정의 `content_security_policy_template`에 `require-trusted-types-for 'script'`를 추가합니다.

Trusted Types로 새니타이즈되지 않은 입력이 콘솔에 로깅되는 보고 모드로 Trusted Types를 활성화하려면 다음을 수행합니다.

- 설정에서 `content_security_policy_report_only`를 활성화합니다.
- 설정의 `content_security_policy_report_only_template`에 `require-trusted-types-for 'script'`를 추가합니다.

이 기능은 현재 개발 중이므로 문제가 발생할 수 있습니다. 문제가 발생하거나 다른 의견이 있으면 언제든지 [이슈를 열어](https://github.com/grafana/grafana/issues/new/choose) 주세요.

## 추가 보안 강화

Grafana 서버에는 보안을 강화하기 위해 선택적으로 사용할 수 있는 내장 보안 기능이 여러 가지 있습니다. 이 섹션에서는 보안을 강화하는 데 사용할 수 있는 추가 기법을 설명합니다.

### 버전 번호 숨기기

`true`로 설정하면 Grafana 서버가 인증되지 않은 사용자에게 실행 중인 버전 번호를 숨깁니다. 버전 번호는 오래되고 취약한 버전의 Grafana를 실행 중인지를 드러낼 수 있습니다.

예:

```toml
[auth.anonymous]
# mask the Grafana version number for unauthenticated users
hide_version = true
```

### 메트릭 인증 활성화하기

기본적으로 Grafana 자체의 메트릭은 인증 없이 접근할 수 있습니다. 이로 인해 정보가 유출될 수 있습니다.

예:

```toml
[metrics]
# If both are set, basic auth will be required for the metrics endpoints
basic_auth_username =
basic_auth_password =
```

### 도메인 검증 강제하기

`true`로 설정하면 Grafana 서버는 Host 헤더 값이 일치하지 않는 요청을 실제 도메인으로 리디렉션합니다. 일부 DNS 리바인딩 공격을 완화하는 데 도움이 될 수 있습니다.

예:

```toml
[server]
# Redirect to correct domain if host header does not match domain
# Prevents DNS rebinding attacks
enforce_domain = true
```
