<!-- 원문: https://prometheus.io/docs/prometheus/latest/configuration/https/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# HTTPS와 인증

Prometheus는 기본 인증과 TLS를 지원합니다. 이는 **실험적**이며 앞으로 변경될 수 있습니다.

불러올 웹 설정 파일을 지정하려면 `--web.config.file` 플래그를 사용합니다.

이 파일은 [YAML 형식](https://en.wikipedia.org/wiki/YAML)으로 작성하며, 아래에서 설명하는 스키마로 정의됩니다. 대괄호는 매개변수가 선택 사항임을 나타냅니다. 목록이 아닌 매개변수의 값은 지정된 기본값으로 설정됩니다.

이 파일은 모든 http 요청마다 읽으므로, 설정과 인증서의 변경 사항이 즉시 반영됩니다.

일반적인 자리표시자는 다음과 같이 정의됩니다.

* `<boolean>`: `true` 또는 `false` 값을 가질 수 있는 불리언
* `<filename>`: 현재 작업 디렉터리의 유효한 경로
* `<secret>`: 비밀번호처럼 비밀인 일반 문자열
* `<string>`: 일반 문자열
* `<int>`: 일반 정수
* `<duration>`: `1s`, `500ms`, `1m30s`처럼 Go의 [time.ParseDuration](https://pkg.go.dev/time#ParseDuration)이 허용하는 기간. 주 설정 파일의 기간과 달리 `d`, `w`, `y` 단위는 지원되지 않습니다.

유효한 예제 파일은 [여기](https://github.com/prometheus/prometheus/blob/v3.17.0/documentation/examples/web-config.yml)에서 볼 수 있습니다.

```yaml
tls_server_config:
  # Certificate for server to use to authenticate to client.
  # Expected to be passed as a PEM encoded sequence of bytes as a string.
  #
  # NOTE: If passing the cert inline, cert_file should not be specified below.
  [ cert: <string> ]

  # Key for server to use to authenticate to client.
  # Expected to be passed as a PEM encoded sequence of bytes as a string.
  #
  # NOTE: If passing the key inline, key_file should not be specified below.
  [ key: <secret> ]

  # CA certificate for client certificate authentication to the server.
  # Expected to be passed as a PEM encoded sequence of bytes as a string.
  #
  # NOTE: If passing the client_ca inline, client_ca_file should not be specified below.
  [ client_ca: <string> ]

  # Certificate and key files for server to use to authenticate to client.
  cert_file: <filename>
  key_file: <filename>

  # Server policy for client authentication. Maps to ClientAuth Policies.
  # For more detail on clientAuth options:
  # https://golang.org/pkg/crypto/tls/#ClientAuthType
  #
  # NOTE: If you want to enable client authentication, you need to use
  # RequireAndVerifyClientCert. Other values are insecure.
  [ client_auth_type: <string> | default = "NoClientCert" ]

  # CA certificate for client certificate authentication to the server.
  [ client_ca_file: <filename> ]

  # Verify that the client certificate has a Subject Alternate Name (SAN)
  # which is an exact match to an entry in this list, else terminate the
  # connection. SAN match can be one or multiple of the following: DNS,
  # IP, e-mail, or URI address from https://pkg.go.dev/crypto/x509#Certificate.
  [ client_allowed_sans:
    [ - <string> ] ]

  # Minimum TLS version that is acceptable.
  [ min_version: <string> | default = "TLS12" ]

  # Maximum TLS version that is acceptable.
  [ max_version: <string> | default = "TLS13" ]

  # List of supported cipher suites for TLS versions up to TLS 1.2. If empty,
  # Go default cipher suites are used. Available cipher suites are documented
  # in the go documentation:
  # https://golang.org/pkg/crypto/tls/#pkg-constants
  #
  # Note that only the cipher returned by the following function are supported:
  # https://pkg.go.dev/crypto/tls#CipherSuites
  [ cipher_suites:
    [ - <string> ] ]

  # Deprecated: this setting is accepted and ignored.
  #
  # It used to control whether the server followed its own cipher suite
  # preference, as expressed in the order of elements in cipher_suites, or the
  # client's. Go has selected the cipher suite itself since Go 1.17, taking
  # into account inferred client hardware, server hardware and security, and
  # the underlying setting has had no effect since then.
  [ prefer_server_cipher_suites: <boolean> | default = true ]

  # Elliptic curves that will be used in an ECDHE handshake, in preference
  # order. Available curves are documented in the go documentation:
  # https://golang.org/pkg/crypto/tls/#CurveID
  [ curve_preferences:
    [ - <string> ] ]

http_server_config:
  # Enable HTTP/2 support. Note that HTTP/2 is only supported with TLS.
  # This can not be changed on the fly.
  [ http2: <boolean> | default = true ]
  # List of headers that can be added to HTTP responses.
  [ headers:
    # Set the Content-Security-Policy header to HTTP responses.
    # Unset if blank.
    [ Content-Security-Policy: <string> ]
    # Set the X-Frame-Options header to HTTP responses.
    # Unset if blank. Accepted values are deny and sameorigin.
    # https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options
    [ X-Frame-Options: <string> ]
    # Set the X-Content-Type-Options header to HTTP responses.
    # Unset if blank. Accepted value is nosniff.
    # https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options
    [ X-Content-Type-Options: <string> ]
    # Set the X-XSS-Protection header to all responses.
    # Unset if blank.
    # https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-XSS-Protection
    [ X-XSS-Protection: <string> ]
    # Set the Strict-Transport-Security header to HTTP responses.
    # Unset if blank.
    # Please make sure that you use this with care as this header might force
    # browsers to load Prometheus and the other applications hosted on the same
    # domain and subdomains over HTTPS.
    # https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security
    [ Strict-Transport-Security: <string> ] ]

# Usernames and hashed passwords that have full access to the web
# server via basic authentication. If empty, no basic authentication is
# required. Passwords are hashed with bcrypt.
basic_auth_users:
  [ <string>: <secret> ... ]

# Rate limiting of requests to the web server, using a token bucket.
# Requests over the limit are rejected with HTTP 429 Too Many Requests.
# A single limit applies to all requests from all clients, and is checked
# before authentication.
# This can not be changed on the fly.
[ rate_limit:
  # Average time between requests: one request is allowed per interval,
  # with bursts up to burst. Set to 0 to disable the rate limiter.
  [ interval: <duration> | default = 0 ]
  # Number of requests permitted in a burst. Must be at least 1 when the
  # rate limiter is enabled, otherwise all requests are rejected.
  [ burst: <int> | default = 0 ] ]
```
