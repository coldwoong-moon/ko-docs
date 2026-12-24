<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/troubleshoot-saml/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SAML 설정 문제 해결하기

## 문제 해결

다음은 Grafana에서 SAML 인증을 설정할 때 흔히 발생하는 문제와 그 해결 방법입니다.

### Grafana에서 SAML 인증 문제 해결하기

문제를 해결하고 더 많은 로그 정보를 얻으려면 설정 파일에서 SAML 디버그 로깅을 활성화합니다. 자세한 내용은 [설정](../../../../configure-grafana/index.md#filters)을 참고하세요.

```ini
[log]
filters = saml.auth:debug
```

### 무한 리디렉션 루프 / IdP 측에서 로그인에 성공한 후 사용자가 로그인 페이지로 리디렉션됨

`auto_login = true`일 때 무한 리디렉션 루프가 발생하거나 로그인에 성공한 후 로그인 페이지로 리디렉션된다면 `grafana_session` 쿠키의 SameSite 설정이 `Strict`로 되어 있을 가능성이 높습니다. 이 설정은 교차 사이트 요청 중에 `grafana_session` 쿠키가 Grafana로 전송되는 것을 막습니다. 이 문제를 해결하려면 Grafana 설정 파일에서 `security.cookie_samesite` 옵션을 `Lax`로 설정합니다.

### 다음 오류와 함께 SAML 인증이 실패함:

- `asn1: structure error: tags don't match`

PKCS#8이라는 한 가지 개인 키 형식만 지원합니다.

키가 다른 형식(PKCS#1 또는 PKCS#12)일 수 있습니다. 이 경우 개인 키 형식을 변환해야 할 수 있습니다.

다음 명령은 pkcs8 키 파일을 만듭니다.

```bash
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
```

#### 개인 키 형식을 base64로 **변환**하기

다음 명령은 키를 base64 형식으로 변환합니다.

cert.pem과 key.pem 파일을 Base64로 인코딩합니다.
(-w0 스위치는 Mac에서는 필요하지 않으며 Linux에서만 필요합니다)

```sh
$ base64 -w0 key.pem > key.pem.base64
$ base64 -w0 cert.pem > cert.pem.base64
```

그런 다음 base64로 인코딩된 값(`key.pem.base64, cert.pem.base64` 파일)을 인증서와 `private_key`에 사용합니다.

제공하는 키는 다음과 같은 형태여야 합니다.

```
-----BEGIN PRIVATE KEY-----
...
...
-----END PRIVATE KEY-----
```

### SAML 로그인 시도가 요청 응답 `origin not allowed`와 함께 실패함

사용자가 SAML로 로그인할 때 `origin not allowed`가 표시되면 사용자가 IdP(ID 공급자) 서비스에서 로그인을 시작했거나 리버스 프록시 뒤에 있을 수 있습니다. 이는 Grafana의 CSRF 검사가 요청을 유효하지 않은 것으로 간주하기 때문에 발생할 수 있습니다. 자세한 내용은 [CSRF](https://owasp.org/www-community/attacks/csrf)를 참고하세요.

이 문제를 해결하려면 SAML 설정에서 [`csrf_trusted_origins`](../../../../configure-grafana/index.md#csrf_trusted_origins) 또는 [`csrf_additional_headers`](../../../../configure-grafana/index.md#csrf_additional_headers) 옵션을 설정할 수 있습니다.

설정 파일의 예:

```ini
# config.ini
...
[security]
csrf_trusted_origins = https://grafana.example.com
csrf_additional_headers = X-Forwarded-Host
...
```

### SAML 로그인 시도가 요청 응답 "login session has expired"와 함께 실패함

Grafana 서버의 루트 URL이 아닌 URL에서 Grafana 로그인 페이지에 접근하면
인스턴스가 "login session has expired" 오류를 반환할 수 있습니다.

프록시 서버를 통해 Grafana에 접근하는 경우 쿠키가 Grafana의 루트 URL로
올바르게 재작성되는지 확인합니다.
쿠키는 Grafana의 `root_url`과 같은 URL에 설정되어야 합니다. 이는 보통 리버스 프록시의 도메인/주소입니다.

프록시 서버 설정에서 쿠키 설정을 검토하여 쿠키가
버려지지 않는지 확인합니다.

Grafana 설정에서 다음 설정을 검토합니다.

```ini
[security]
cookie_samesite = lax
```

Grafana 세션 쿠키가 리디렉션과 함께 올바르게 작동하려면 이 설정을 `lax`로 설정해야 합니다.

```ini
[security]
cookie_secure = true
```

보안을 강화하려면 `cookie_secure`를 `true`로 설정하여 쿠키가 HTTPS를 통해서만 전송되도록 강제합니다.

### Graph API 호출 문제 해결하기

Entra ID로 SAML 인증을 설정할 때 Graph API 호출에 문제가 발생할 수 있습니다. 이는 Entra ID 애플리케이션이 Graph API 접근을 허용하도록 올바르게 설정되지 않은 경우에 발생할 수 있습니다.

문제 해결에 도움이 되도록 다음 명령으로 Graph API 호출을 테스트합니다.

```bash
curl -X POST "{token_url}" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id={client_id}&client_secret={client_secret}&scope=https://graph.microsoft.com/.default"
```

여기서 다음 값은 [SAML 설정](../saml-configuration-options/index.md#saml-configuration-options)에서 가져옵니다.

- `token_url`: Entra ID 애플리케이션의 토큰 URL.
- `client_id`: Entra ID 애플리케이션의 클라이언트 ID.
- `client_secret`: Entra ID 애플리케이션의 클라이언트 시크릿.

응답은 다음과 같은 형태여야 합니다.

```json
{
  "access_token": "...ACCESS_TOKEN...",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

`access_token`을 사용하여 Graph API 호출을 테스트합니다.

```bash
curl -X GET "https://graph.microsoft.com/v1.0/groups" \
  -H "Authorization: Bearer ${access_token}" \
  -H "Content-Type: application/json"
```

응답은 다음과 같은 형태여야 합니다.

```json
{
  "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#Collection(Edm.String)",
  "value": ["29f2e7c8-9b9d-443c-bc62-7d8cdcfcfe59", "f0224e82-0eb8-4eda-8979-0c36e98deb00"]
}
```

두 번째 호출이 401 또는 403으로 실패하면 Entra ID 애플리케이션 설정에서 Graph API 접근이 활성화되어 있는지 확인해야 할 수 있습니다.
