<!-- 원문: https://docs.astral.sh/uv/concepts/authentication/certificates/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# TLS 인증서

uv는 TLS를 사용하여 패키지 인덱스와 다른 HTTPS 서버와 안전하게 통신합니다. TLS 인증서는 이러한 서버의 신원을 확인하여
연결이 가로채이지 않도록 하는 데 사용됩니다.

## TLS 백엔드

uv는 Rust로 작성된 메모리 안전 TLS 구현인 [`rustls`](https://github.com/rustls/rustls)를 사용하며, 암호화 제공자로
[`aws-lc-rs`](https://github.com/aws/aws-lc-rs)를 사용합니다.

uv는 다음 X.509 인증서 서명 알고리즘을 지원합니다:

- ECDSA(P-256, P-384, P-521)와 SHA-256, SHA-384, SHA-512
- Ed25519
- RSA PKCS#1 v1.5(2048~8192비트)와 SHA-256, SHA-384, SHA-512
- RSA-PSS(2048~8192비트)와 SHA-256, SHA-384, SHA-512

## 인증 기관 저장소

인증 기관(CA) 저장소에는 서버의 TLS 인증서를 확인할 때 uv가 신뢰하는 루트 인증서가 들어 있습니다.

macOS와 Windows에서 uv는 기본적으로 시스템 인증서 저장소를 사용합니다. Linux에서 uv는 기본적으로 번들된 Mozilla 루트
인증서를 사용합니다.

!!! note

    향후 릴리스에서는 Linux에서 시스템 저장소를 우선할 예정입니다. 지금 기본값을 바꾸려면
    [`system-certs-default`](../preview.md#system-certs-default) 미리 보기 기능을 사용하세요.

uv가 신뢰할 저장소를 선택하려면
[`--tls-ca-store`](https://docs.astral.sh/uv/reference/cli/#uv-sync--tls-ca-store)를 사용하거나,
[`UV_TLS_CA_STORE`](https://docs.astral.sh/uv/reference/environment/#uv_tls_ca_store)를 설정하거나, `uv.toml`에서
[`tls-ca-store`](https://docs.astral.sh/uv/reference/settings/#tls-ca-store)를 구성하세요.

운영 체제의 저장소를 신뢰하려면 `system`을, Mozilla의 루트를 신뢰하려면 `bundled`를, 둘 다 신뢰하려면
`system,bundled`를 사용하세요. `uv.toml`에서는 저장소가 하나이면 문자열(`tls-ca-store = "system"`)을, 둘 다이면
목록(`tls-ca-store = ["system", "bundled"]`)을 사용하세요. 저장소의 순서는 상관없습니다.

예를 들어 조직에서 회사 프록시용 비공개 CA를 시스템 저장소에 설치한다면 `uv sync --tls-ca-store system`을
실행하세요. [`--system-certs`](https://docs.astral.sh/uv/reference/cli/#uv-sync--system-certs),
[`UV_SYSTEM_CERTS=true`](https://docs.astral.sh/uv/reference/environment/#uv_system_certs), 또는 `uv.toml`의
[`system-certs = true`](https://docs.astral.sh/uv/reference/settings/#system-certs)로도 시스템 저장소를 선택할 수 있습니다.

!!! warning

    조직에서 시스템 저장소의 루트를 제거했다면, `bundled`를 포함할 경우 uv가 그 루트를 다시 신뢰하게 될 수 있습니다.

명령줄 옵션은 환경 변수보다 우선하고, 환경 변수는 구성 파일보다 우선합니다. 각 선택은 저장소 목록 전체를 대체합니다. 예를
들어 `UV_TLS_CA_STORE=system,bundled`인 경우 번들된 루트만 선택하려면 `--tls-ca-store bundled`를 사용하세요.
`--tls-ca-store`는 `--system-certs`나 `--no-system-certs`와 함께 사용할 수 없습니다. 환경에서는
`UV_TLS_CA_STORE`가 `UV_SYSTEM_CERTS`보다 우선합니다. 구성 파일 안에서는 `tls-ca-store`가 `system-certs`보다
우선합니다. [사용자 정의 인증서](#custom-certificates)는 선택된 저장소를 재정의합니다.

번들된 루트만 신뢰하려면 `--tls-ca-store bundled`를 사용하거나, `UV_TLS_CA_STORE=bundled`를 설정하거나,
`uv.toml`에서 `tls-ca-store = "bundled"`를 구성하세요. 이전의 `--no-system-certs`, `UV_SYSTEM_CERTS=false`,
`system-certs = false` 옵션도 같은 효과를 냅니다.

!!! warning

    Linux에서 `system`만 선택하면 CA 저장소가 없을 때 uv가 번들된 루트로 대체하지 않습니다. `ca-certificates`를
    설치하거나 `bundled`를 선택하세요.
    [Docker에서의 TLS 인증서](../../guides/integration/docker.md#tls-certificates)를 참조하세요.

시스템 저장소를 사용할 때 uv는
[`rustls-platform-verifier`](https://github.com/rustls/rustls-platform-verifier)에 의존합니다. macOS와
Windows에서는 인증서 확인을 운영 체제에 위임합니다. Linux에서는 시스템 루트를 불러오고 `webpki`로 인증서를
확인합니다.

## 사용자 정의 인증서

사용자 정의 CA 인증서를 사용하려면 [`SSL_CERT_FILE`](https://docs.astral.sh/uv/reference/environment/#ssl_cert_file) 환경 변수를
PEM으로 인코딩된 인증서 번들(예: `certs.pem`, `ca-bundle.crt`)의 경로로 설정하거나,
[`SSL_CERT_DIR`](https://docs.astral.sh/uv/reference/environment/#ssl_cert_dir)을 PEM으로 인코딩된 인증서 파일이 있는 하나 이상의
디렉터리로 설정하세요. 플랫폼별 구분 기호(Unix에서는 `:`, Windows에서는 `;`)로 구분하여 여러 항목을 지정할 수
있습니다.

!!! note

    `uv pip`을 한 번 호출할 때만 적용하려면 PEM으로 인코딩된 인증서 번들의 경로와 함께
    [`--cert`](https://docs.astral.sh/uv/reference/cli/#uv-pip)를 전달하세요. 그 호출에서는 이 번들이 uv의 기본 인증서 소스를
    대체합니다.

인증서는 보통 `.pem`, `.crt`, `.cer` 확장자로 저장되지만, uv는 제공된 `SSL_CERT_DIR`에 있는 모든 일반 파일에서
인증서를 읽으려고 시도합니다.

PEM 인증서로 파싱할 수 없는 파일은 무시됩니다. uv는 심볼릭 링크를 따라가며, 대상이 없는 심볼릭 링크는 무시합니다.

DER로 인코딩된 파일은 지원되지 않습니다.

`SSL_CERT_FILE`은 단일 인증서나 번들을 가리킬 수 있습니다. `SSL_CERT_DIR`에는 여러 디렉터리를 나열할 수 있습니다. 두
변수를 모두 설정하면 uv는 파일과 나열된 모든 디렉터리의 유효한 인증서를 결합합니다.

두 변수 중 하나라도 값이 비어 있지 않으면 기본 인증서 소스를 **재정의합니다**. 경로가 없거나 유효한 인증서가 없어도
uv는 기본 루트로 대체하지 않습니다.

클라이언트 인증서 인증(mTLS)을 사용하려면
[`SSL_CLIENT_CERT`](https://docs.astral.sh/uv/reference/environment/#ssl_client_cert) 환경 변수를 인증서와 그 뒤에 개인 키가 들어 있는
PEM 형식 파일의 경로로 설정하세요.

## 안전하지 않은 호스트

자체 서명된 인증서를 신뢰하거나 인증서 확인을 비활성화하려는 환경이라면,
[`allow-insecure-host`](https://docs.astral.sh/uv/reference/settings/#allow-insecure-host) 구성 옵션으로 지정한 호스트에 대한
안전하지 않은 연결을 허용하도록 uv에 지시할 수 있습니다. 예를 들어 `pyproject.toml`에 다음을 추가하면
`example.com`에 대한 안전하지 않은 연결이 허용됩니다:

```toml
[tool.uv]
allow-insecure-host = ["example.com"]
```

`allow-insecure-host`는 호스트 이름(예: `localhost`)이나 호스트 이름과 포트의 쌍(예: `localhost:8080`)을 받으며,
HTTP 연결은 본질적으로 안전하지 않으므로 HTTPS 연결에만 적용됩니다.

`allow-insecure-host`는 인증서 확인이 이루어지지 않아 보안 위험에 노출될 수 있으므로, 신뢰할 수 있는 환경에서만
주의해서 사용하세요.
