<!-- 원문: https://docs.python.org/3.15/library/ssl.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `ssl` — 소켓 객체용 TLS/SSL 래퍼

**소스 코드:** [Lib/ssl.py](https://github.com/python/cpython/tree/3.15/Lib/ssl.py)

---

이 모듈은 클라이언트 측과 서버 측 모두에서 네트워크 소켓에 대한 전송 계층 보안(Transport Layer Security, 종종 “보안 소켓 계층(Secure Sockets Layer)”으로 알려져 있습니다) 암호화와 피어 인증 기능에 대한 액세스를 제공합니다. 이 모듈은 OpenSSL 라이브러리를 사용합니다.

이것은 [선택적 모듈](../glossary.md#term-optional-module)입니다. CPython 사본에 이 모듈이 없으면, 배포자(즉, 여러분에게 파이썬을 제공한 주체)의 설명서를 찾아보세요. 여러분이 배포자라면, [선택적 모듈의 요구 사항](../using/configure.md#optional-module-requirements)를 참조하세요.

참고

호출이 운영 체제 소켓 API로 이루어지므로, 일부 동작은 플랫폼에 따라 다를 수 있습니다. 설치된 OpenSSL 버전도 동작의 차이를 일으킬 수 있습니다. 예를 들어, TLSv1.3은 OpenSSL 버전 1.1.1과 함께 제공됩니다.

경고

[보안 고려 사항](#ssl-security)을 읽지 않고 이 모듈을 사용하지 마십시오. 그렇게 하면 ssl 모듈의 기본 설정이 반드시 여러분의 응용 프로그램에 적합하지는 않으므로 잘못된 보안 인식으로 이어질 수 있습니다.

[가용성](intro.md#availability): not WASI.

이 모듈은 웹어셈블리에서 작동하지 않거나 제공되지 않습니다. 자세한 내용은 [웹어셈블리 플랫폼](intro.md#wasm-availability)을 참조하세요.

이 절에서는 `ssl` 모듈의 객체와 함수를 설명합니다; TLS, SSL 및 인증서에 대한보다 일반적인 정보는, 하단의 “더 보기” 절에 있는 문서를 참조하십시오.

이 모듈은 [`ssl.SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket") 클래스를 제공합니다. 이 클래스는 [`socket.socket`](socket.md#socket.socket "socket.socket") 형에서 파생되었으며, 소켓을 통해 오가는 데이터를 SSL로 암호화하고 복호화하기도 하는 소켓류 래퍼를 제공합니다. 연결 상대편의 인증서를 가져오는 `getpeercert()`, 보안 연결에 사용되는 암호를 가져오는 `cipher()`, 인증서 체인을 가져오는 `get_verified_chain()`, `get_unverified_chain()` 같은 추가 메서드를 지원합니다.

더욱 정교한 응용 프로그램의 경우, [`ssl.SSLContext`](#ssl.SSLContext "ssl.SSLContext") 클래스는 설정과 인증서를 관리하는 데 도움이 되며, [`SSLContext.wrap_socket()`](#ssl.SSLContext.wrap_socket "ssl.SSLContext.wrap_socket") 메서드를 통해 만들어진 SSL 소켓이 상속할 수 있습니다.

버전 3.5.3에서 변경: OpenSSL 1.1.0과의 링크를 지원하도록 갱신되었습니다

버전 3.6에서 변경: OpenSSL 0.9.8, 1.0.0 및 1.0.1은 폐지되었으며 더는 지원되지 않습니다. 미래에는 ssl 모듈이 최소한 OpenSSL 1.0.2 나 1.1.0을 요구할 것입니다.

버전 3.10에서 변경: [**PEP 644**](https://peps.python.org/pep-0644/)가 구현되었습니다. ssl 모듈은 OpenSSL 1.1.1 이상을 요구합니다.

폐지된 상수와 함수를 사용하면 폐지 경고가 발생합니다.

## 함수, 상수, 예외

### 소켓 생성

[`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket")의 인스턴스는 [`SSLContext.wrap_socket()`](#ssl.SSLContext.wrap_socket "ssl.SSLContext.wrap_socket") 메서드를 사용하여 만들어야 합니다. 도우미 함수 [`create_default_context()`](#ssl.create_default_context "ssl.create_default_context")는 안전한 기본 설정이 적용된 새 컨텍스트를 반환합니다.

기본 컨텍스트와 IPv4/IPv6 이중 스택을 사용하는 클라이언트 소켓 예제:

```python
import socket
import ssl

hostname = 'www.python.org'
context = ssl.create_default_context()

with socket.create_connection((hostname, 443)) as sock:
    with context.wrap_socket(sock, server_hostname=hostname) as ssock:
        print(ssock.version())
```

사용자 정의 컨텍스트와 IPv4를 사용하는 클라이언트 소켓 예제:

```python
hostname = 'www.python.org'
# PROTOCOL_TLS_CLIENT requires valid cert chain and hostname
context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
context.load_verify_locations('path/to/cabundle.pem')

with socket.socket(socket.AF_INET, socket.SOCK_STREAM, 0) as sock:
    with context.wrap_socket(sock, server_hostname=hostname) as ssock:
        ssock.connect((hostname, 443))
        print(ssock.version())
```

localhost IPv4에서 리스닝하는 서버 소켓 예제:

```python
context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.load_cert_chain('/path/to/certchain.pem', '/path/to/private.key')

with socket.socket(socket.AF_INET, socket.SOCK_STREAM, 0) as sock:
    sock.bind(('127.0.0.1', 8443))
    sock.listen(5)
    with context.wrap_socket(sock, server_side=True) as ssock:
        conn, addr = ssock.accept()
        ...
```

### 컨텍스트 생성

편리 함수는 공통 목적을 위한 [`SSLContext`](#ssl.SSLContext "ssl.SSLContext") 객체를 만드는 데 도움이 됩니다.

**ssl.create_default_context(*purpose=Purpose.SERVER_AUTH*, *, *cafile=None*, *capath=None*, *cadata=None*)**
  주어진 *purpose*에 대한 기본 설정으로 새 [`SSLContext`](#ssl.SSLContext "ssl.SSLContext") 객체를 반환합니다. 설정은 `ssl` 모듈이 선택하며, 보통 `SSLContext` 생성자를 직접 호출할 때보다 높은 보안 수준을 나타냅니다.

  *cafile*, *capath*, *cadata*는, [`SSLContext.load_verify_locations()`](#ssl.SSLContext.load_verify_locations "ssl.SSLContext.load_verify_locations")에서와 같이, 인증서 확인을 위해 신뢰할 수 있는 선택적 CA 인증서를 나타냅니다. 세 개 모두가 [`None`](../builtins/constants.md#None "None")이면, 이 함수는 대신 시스템의 기본 CA 인증서를 신뢰하도록 선택할 수 있습니다.

  설정은 다음과 같습니다: [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT") 또는 [`PROTOCOL_TLS_SERVER`](#ssl.PROTOCOL_TLS_SERVER "ssl.PROTOCOL_TLS_SERVER"), [`OP_NO_SSLv2`](#ssl.OP_NO_SSLv2 "ssl.OP_NO_SSLv2"), [`OP_NO_SSLv3`](#ssl.OP_NO_SSLv3 "ssl.OP_NO_SSLv3"), 그리고 RC4가 없고 인증되지 않은 암호 스위트가 없는 높은 암호화 수준의 암호 스위트입니다. *purpose*로 [`SERVER_AUTH`](#ssl.Purpose.SERVER_AUTH "ssl.Purpose.SERVER_AUTH")를 전달하면 [`verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")가 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")로 설정되고, (*cafile*, *capath*, *cadata* 중 적어도 하나가 주어지면) CA 인증서를 로드하거나 [`SSLContext.load_default_certs()`](#ssl.SSLContext.load_default_certs "ssl.SSLContext.load_default_certs")를 사용하여 기본 CA 인증서를 로드합니다.

  [`keylog_filename`](#ssl.SSLContext.keylog_filename "ssl.SSLContext.keylog_filename")이 지원되고 환경 변수 `SSLKEYLOGFILE`이 설정될 때, [`create_default_context()`](#ssl.create_default_context "ssl.create_default_context")는 키 로깅을 활성화합니다.

  이 컨텍스트의 기본 설정에는 [`VERIFY_X509_PARTIAL_CHAIN`](#ssl.VERIFY_X509_PARTIAL_CHAIN "ssl.VERIFY_X509_PARTIAL_CHAIN")과 [`VERIFY_X509_STRICT`](#ssl.VERIFY_X509_STRICT "ssl.VERIFY_X509_STRICT")가 포함됩니다. 이들은 오래된 X.509 인증서와 약간 호환되지 않는 대가로, 하부 OpenSSL 구현이 [**RFC 5280**](https://datatracker.ietf.org/doc/html/rfc5280.html)을 준수하는 구현에 더 가깝게 동작하도록 합니다.

  참고

  프로토콜, 옵션, 사이퍼 및 기타 설정은 사전 폐지 없이 언제든지 더욱 제한적인 값으로 변경될 수 있습니다. 이 값은 호환성과 보안 간의 적절한 균형을 나타냅니다.

  응용 프로그램에 특정 설정이 필요하면, [`SSLContext`](#ssl.SSLContext "ssl.SSLContext")를 만들어 설정을 직접 적용해야 합니다.

  참고

  특정 이전 클라이언트나 서버가 이 함수로 만든 [`SSLContext`](#ssl.SSLContext "ssl.SSLContext")로 연결을 시도할 때 “Protocol or cipher suite mismatch”라는 에러가 발생하면, 이 함수가 [`OP_NO_SSLv3`](#ssl.OP_NO_SSLv3 "ssl.OP_NO_SSLv3")를 사용해서 제외하는 SSL3.0만 지원하는 것일 수 있습니다. SSL3.0은 [완전히 망가진](https://en.wikipedia.org/wiki/POODLE)것으로 널리 인식되고 있습니다. 이 함수를 계속 사용하면서 SSL 3.0 연결을 계속 허용하려면 다음과 같이 다시 활성화할 수 있습니다:

  ```python
  ctx = ssl.create_default_context(Purpose.CLIENT_AUTH)
  ctx.options &= ~ssl.OP_NO_SSLv3
  ```

  참고

  이 컨텍스트는 기본적으로 [`VERIFY_X509_STRICT`](#ssl.VERIFY_X509_STRICT "ssl.VERIFY_X509_STRICT")를 활성화하는데, 이는 그렇지 않으면 하부 OpenSSL 구현이 받아들일 [**RFC 5280**](https://datatracker.ietf.org/doc/html/rfc5280.html) 이전의 인증서나 형식이 잘못된 인증서를 거부할 수 있습니다. 이를 비활성화하는 것은 권장하지 않지만, 다음과 같이 할 수 있습니다:

  ```python
  ctx = ssl.create_default_context()
  ctx.verify_flags &= ~ssl.VERIFY_X509_STRICT
  ```

  버전 3.4에 추가.

  버전 3.4.4에서 변경: RC4는 기본 사이퍼 문자열에서 삭제되었습니다.

  버전 3.6에서 변경: ChaCha20/Poly1305가 기본 사이퍼 문자열에 추가되었습니다.

  3DES가 기본 사이퍼 문자열에서 삭제되었습니다.

  버전 3.8에서 변경: `SSLKEYLOGFILE`에 대한 키 로깅 지원이 추가되었습니다.

  버전 3.10에서 변경: 이제 컨텍스트는 범용 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS") 대신 [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT")나 [`PROTOCOL_TLS_SERVER`](#ssl.PROTOCOL_TLS_SERVER "ssl.PROTOCOL_TLS_SERVER") 프로토콜을 사용합니다.

  버전 3.13에서 변경: 이제 컨텍스트는 기본 검증 플래그에 [`VERIFY_X509_PARTIAL_CHAIN`](#ssl.VERIFY_X509_PARTIAL_CHAIN "ssl.VERIFY_X509_PARTIAL_CHAIN")과 [`VERIFY_X509_STRICT`](#ssl.VERIFY_X509_STRICT "ssl.VERIFY_X509_STRICT")를 사용합니다.

### 서명 알고리즘

**ssl.get_sigalgs()**
  서버가 TLS 핸드 셰이크를 완료하는 데 사용하거나 클라이언트가 인증서 기반 인증을 요청하는 데 사용하는, 사용 가능한 TLS 서명 알고리즘 이름의 리스트를 반환합니다. 예를 들면:

  ```python
  >>> ssl.get_sigalgs()
  ['ecdsa_secp256r1_sha256', 'ecdsa_secp384r1_sha384', ...]
  ```

  이 이름들은 [`SSLContext.set_client_sigalgs()`](#ssl.SSLContext.set_client_sigalgs "ssl.SSLContext.set_client_sigalgs")와 [`SSLContext.set_server_sigalgs()`](#ssl.SSLContext.set_server_sigalgs "ssl.SSLContext.set_server_sigalgs") 메서드에 전달할 문자열 값을 만들 때 사용할 수 있습니다.

  버전 3.15에 추가.

### 예외

**exception ssl.SSLError**
  하부 SSL 구현(현재 OpenSSL 라이브러리에서 제공)으로부터의 에러를 알리기 위해 발생합니다. 이는 하부 네트워크 연결에 겹쳐진 상위 수준의 암호화와 인증 계층에서 문제가 있음을 나타냅니다. 이 에러는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 서브 형입니다. [`SSLError`](#ssl.SSLError "ssl.SSLError") 인스턴스의 에러 코드와 메시지는 OpenSSL 라이브러리에 의해 제공됩니다.

  버전 3.3에서 변경: [`SSLError`](#ssl.SSLError "ssl.SSLError")는 [`socket.error`](socket.md#socket.error "socket.error")의 서브 형이었습니다.

  **library**
    `SSL`, `PEM` 또는 `X509`와 같이, 에러가 발생한 OpenSSL 하위 모듈을 지정하는 문자열 기호입니다. 가능한 값의 범위는 OpenSSL 버전에 따라 다릅니다.

    버전 3.3에 추가.

  **reason**
    이 에러가 발생한 이유를 나타내는 문자열 기호, 예를 들어, `CERTIFICATE_VERIFY_FAILED`. 가능한 값의 범위는 OpenSSL 버전에 따라 다릅니다.

    버전 3.3에 추가.

**exception ssl.SSLZeroReturnError**
  읽기나 쓰기를 시도하고 SSL 연결이 정상적으로 닫혔을 때 발생하는 [`SSLError`](#ssl.SSLError "ssl.SSLError")의 서브 클래스. 이것이 하부 트랜스포트(TCP 읽기)가 닫혔음을 뜻하지는 않습니다.

  버전 3.3에 추가.

**exception ssl.SSLWantReadError**
  데이터를 읽거나 쓰려고 하지만, 요청을 만족하려면 하부 TCP 트랜스포트에서 데이터를 더 수신해야 할 때, [비 블로킹 SSL 소켓](#ssl-nonblocking)에 의해 발생하는 [`SSLError`](#ssl.SSLError "ssl.SSLError")의 서브 클래스.

  버전 3.3에 추가.

**exception ssl.SSLWantWriteError**
  데이터를 읽거나 쓰려고 하지만, 요청을 만족하려면 하부 TCP 트랜스포트로 데이터를 더 보내야 할 때, [비 블로킹 SSL 소켓](#ssl-nonblocking)에 의해 발생하는 [`SSLError`](#ssl.SSLError "ssl.SSLError")의 서브 클래스.

  버전 3.3에 추가.

**exception ssl.SSLSyscallError**
  SSL 소켓에서 작업을 수행하는 동안 시스템 에러를 만났을 때 발생하는 [`SSLError`](#ssl.SSLError "ssl.SSLError")의 서브 클래스. 불행히도 원래의 errno 번호를 검사하는 쉬운 방법은 없습니다.

  버전 3.3에 추가.

**exception ssl.SSLEOFError**
  SSL 연결이 갑자기 종료되었을 때 발생하는 [`SSLError`](#ssl.SSLError "ssl.SSLError")의 서브 클래스. 일반적으로, 이 에러가 발생하면 하부 트랜스포트를 다시 사용하지 않아야 합니다.

  버전 3.3에 추가.

**exception ssl.SSLCertVerificationError**
  인증서 유효성 검사가 실패했을 때 발생하는 [`SSLError`](#ssl.SSLError "ssl.SSLError")의 서브 클래스.

  버전 3.7에 추가.

  **verify_code**
    유효성 검사 에러를 나타내는 숫자 에러 번호.

  **verify_message**
    사람이 읽을 수 있는 유효성 검사 에러 문자열.

**exception ssl.CertificateError**
  [`SSLCertVerificationError`](#ssl.SSLCertVerificationError "ssl.SSLCertVerificationError")의 별칭.

  버전 3.7에서 변경: 예외는 이제 [`SSLCertVerificationError`](#ssl.SSLCertVerificationError "ssl.SSLCertVerificationError")의 별칭입니다.

### 난수 생성

**ssl.RAND_bytes(*num*, */*)**
  길이 *num*의 암호학적으로 강한 의사 난수 바이트열을 반환합니다. PRNG에 충분한 데이터가 시드(seed) 되지 않았거나 현재 RAND 메서드에서 지원되지 않는 연산이면 [`SSLError`](#ssl.SSLError "ssl.SSLError")를 발생시킵니다. [`RAND_status()`](#ssl.RAND_status "ssl.RAND_status")를 PRNG의 상태를 확인하는 데 사용할 수 있으며 [`RAND_add()`](#ssl.RAND_add "ssl.RAND_add")는 PRNG를 시드 하는 데 사용할 수 있습니다.

  거의 모든 응용 프로그램에서 [`os.urandom()`](os.md#os.urandom "os.urandom")을 선호합니다.

  암호학적으로 강한 생성기의 요구 사항을 얻으려면 위키피디아 기사 [Cryptographically secure pseudorandom number generator (CSPRNG)](https://en.wikipedia.org/wiki/Cryptographically_secure_pseudorandom_number_generator)를 읽으십시오.

  버전 3.3에 추가.

**ssl.RAND_status()**
  SSL 의사 난수 생성기가 ‘충분한’ 무작위성으로 시드 되었으면 `True`를, 그렇지 않으면 `False`를 반환합니다. [`ssl.RAND_add()`](#ssl.RAND_add "ssl.RAND_add")를 사용하여 의사 난수 생성기의 무작위성을 높이세요.

**ssl.RAND_add(*bytes*, *entropy*, */*)**
  주어진 *bytes*를 SSL 의사 난수 생성기에 섞습니다. 매개변수 *entropy*(float)는 문자열에 포함된 엔트로피의 하한입니다 (따라서 항상 `0.0`을 사용할 수 있습니다). 엔트로피의 원천에 대한 자세한 정보는 [**RFC 1750**](https://datatracker.ietf.org/doc/html/rfc1750.html)을 참조하세요.

  버전 3.5에서 변경: 이제 쓰기 가능한 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 받아들입니다.

### 인증서 처리

**ssl.cert_time_to_seconds(*cert_time*)**
  인증서의 “notBefore”나 “notAfter” 날짜를 `"%b %d %H:%M:%S %Y %Z"` strptime 형식(C 로케일)으로 나타내는 `cert_time` 문자열이 주어지면, 에포크 이후의 시간을 초 단위로 반환합니다.

  여기 예제가 있습니다:

  ```pycon
  >>> import ssl
  >>> import datetime as dt
  >>> timestamp = ssl.cert_time_to_seconds("Jan  5 09:34:43 2018 GMT")
  >>> timestamp
  1515144883
  >>> print(dt.datetime.fromtimestamp(timestamp, dt.UTC))
  2018-01-05 09:34:43+00:00
  ```

  “notBefore” 나 “notAfter” 날짜는 GMT([**RFC 5280**](https://datatracker.ietf.org/doc/html/rfc5280.html))를 사용해야 합니다.

  버전 3.5에서 변경: 입력된 시간을 입력 문자열의 ‘GMT’ 시간대로 지정된 UTC 시간으로 해석합니다. 이전에는 지역 시간대가 사용되었습니다. 정수를 반환합니다 (입력 형식에는 부분 초가 없습니다).

**ssl.get_server_certificate(*addr*, *ssl_version=PROTOCOL_TLS_CLIENT*, *ca_certs=None*[, *timeout*])**
  SSL로 보호되는 서버의 주소 `addr`이 (*hostname*, *port-number*) 쌍으로 주어지면, 서버의 인증서를 가져와서 PEM으로 인코딩된 문자열로 반환합니다. `ssl_version`이 지정되면, 서버에 연결을 시도할 때 해당 버전의 SSL 프로토콜을 사용합니다. *ca_certs*가 지정되면, [`SSLContext.load_verify_locations()`](#ssl.SSLContext.load_verify_locations "ssl.SSLContext.load_verify_locations")의 *cafile* 매개변수에 사용되는 것과 같은 형식의, 루트 인증서 목록이 담긴 파일이어야 합니다. 이 호출은 그 루트 인증서 집합에 대해 서버 인증서의 유효성 검사를 시도하고, 유효성 검사가 실패하면 실패합니다. `timeout` 매개변수로 시간제한을 지정할 수 있습니다.

  버전 3.3에서 변경: 이 함수는 이제 IPv6와 호환됩니다.

  버전 3.5에서 변경: 최신 서버와의 호환성을 최대화하기 위해 기본 *ssl_version*이 [`PROTOCOL_SSLv3`](#ssl.PROTOCOL_SSLv3 "ssl.PROTOCOL_SSLv3")에서 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")로 변경되었습니다.

  버전 3.10에서 변경: *timeout* 매개 변수가 추가되었습니다.

**ssl.DER_cert_to_PEM_cert(*der_cert_bytes*)**
  인증서가 DER-인코딩된 바이트열로 주어지면, 같은 인증서의 PEM-인코딩된 문자열 버전을 반환합니다.

**ssl.PEM_cert_to_DER_cert(*pem_cert_string*)**
  인증서가 ASCII PEM 문자열로 주어지면, 같은 인증서의 DER-인코딩된 바이트열 시퀀스를 반환합니다.

**ssl.get_default_verify_paths()**
  OpenSSL의 기본 cafile 및 capath에 대한 경로가 있는 네임드 튜플을 반환합니다. 경로는 [`SSLContext.set_default_verify_paths()`](#ssl.SSLContext.set_default_verify_paths "ssl.SSLContext.set_default_verify_paths")에서 사용하는 경로와 같습니다. 반환 값은 [네임드 튜플](../glossary.md#term-named-tuple) `DefaultVerifyPaths`입니다.:

  - `cafile` - cafile에 대한 확인된 경로나 파일이 존재하지 않으면 `None`,
  - `capath` - capath에 대한 확인된 경로나 디렉터리가 존재하지 않으면 `None`,
  - `openssl_cafile_env` - cafile을 가리키는 OpenSSL의 환경 키,
  - `openssl_cafile` - cafile에 대한 하드 코딩된 경로,
  - `openssl_capath_env` - capath를 가리키는 OpenSSL의 환경 키,
  - `openssl_capath` - capath 디렉터리에 대한 하드 코딩된 경로

  버전 3.4에 추가.

**ssl.enum_certificates(*store_name*)**
  윈도우의 시스템 인증서 저장소에서 인증서를 꺼냅니다. *store_name*은 `CA`, `ROOT` 또는 `MY` 중 하나일 수 있습니다. 윈도우가 추가 인증서 저장소를 제공 할 수도 있습니다.

  이 함수는 (cert_bytes, encoding_type, trust) 튜플의 리스트를 반환합니다. encoding_type은 cert_bytes의 인코딩을 지정합니다. X.509 ASN.1 데이터의 경우 `'x509_asn'`이고, PKCS#7 ASN.1 데이터의 경우 `'pkcs_7_asn'`입니다. trust는 인증서의 목적을 OID의 집합으로 지정하거나, 인증서를 모든 목적에 대해 신뢰할 수 있으면 정확히 `True`입니다.

  예제:

  ```python
  >>> ssl.enum_certificates("CA")
  [(b'data...', 'x509_asn', {'1.3.6.1.5.5.7.3.1', '1.3.6.1.5.5.7.3.2'}),
   (b'data...', 'x509_asn', True)]
  ```

  [가용성](intro.md#availability): Windows.

  버전 3.4에 추가.

**ssl.enum_crls(*store_name*)**
  윈도우의 시스템 인증서 저장소에서 CRL을 꺼냅니다. *store_name*는 `CA`, `ROOT` 또는 `MY` 중 하나일 수 있습니다. 윈도우가 추가 인증서 저장소를 제공 할 수도 있습니다.

  이 함수는 (cert_bytes, encoding_type) 튜플의 리스트를 반환합니다. encoding_type은 cert_bytes의 인코딩을 지정합니다. X.509 ASN.1 데이터의 경우 `'x509_asn'`이고, PKCS#7 ASN.1 데이터의 경우 `'pkcs_7_asn'`입니다.

  [가용성](intro.md#availability): Windows.

  버전 3.4에 추가.

### 상수

> 모든 상수는 이제 [`enum.IntEnum`](enum.md#enum.IntEnum "enum.IntEnum") 이나 [`enum.IntFlag`](enum.md#enum.IntFlag "enum.IntFlag") 컬렉션입니다.
>
> 버전 3.6에 추가.

**ssl.CERT_NONE**
  [`SSLContext.verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")의 가능한 값. [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT")를 제외하고 기본 모드입니다. 클라이언트 측 소켓에서는 거의 모든 인증서가 받아들여집니다. 신뢰할 수 없거나 만료된 인증서와 같은 유효성 검사 에러는 무시되며 TLS/SSL 핸드 셰이크를 중단시키지 않습니다.

  서버 모드에서는, 클라이언트에서 인증서를 요청하지 않으므로 클라이언트는 클라이언트 인증서 인증을 위해 인증서를 보내지 않습니다.

  아래의 [보안 고려 사항](#ssl-security)의 논의를 참조하십시오.

**ssl.CERT_OPTIONAL**
  [`SSLContext.verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")의 가능한 값. 클라이언트 모드에서, [`CERT_OPTIONAL`](#ssl.CERT_OPTIONAL "ssl.CERT_OPTIONAL")은 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")와 같은 의미입니다. 클라이언트 측 소켓에는 대신 `CERT_REQUIRED`를 사용하는 것이 좋습니다.

  서버 모드에서는, 클라이언트 인증서 요청이 클라이언트로 전송됩니다. 클라이언트는 요청을 무시하거나 TLS 클라이언트 인증서 인증을 수행하기 위해 인증서를 보낼 수 있습니다. 클라이언트가 인증서를 보내기로 선택하면, 인증서가 유효성 검사됩니다. 모든 유효성 검사 에러는, TLS 핸드 셰이크를 즉시 중단합니다.

  이 설정을 사용하려면 유효한 CA 인증서 집합을 [`SSLContext.load_verify_locations()`](#ssl.SSLContext.load_verify_locations "ssl.SSLContext.load_verify_locations")에 전달해야 합니다.

**ssl.CERT_REQUIRED**
  [`SSLContext.verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")의 가능한 값. 이 모드에서는, 소켓 연결의 상대편에게서 인증서가 요구됩니다. 인증서가 제공되지 않거나 유효성 검사가 실패하면 [`SSLError`](#ssl.SSLError "ssl.SSLError")가 발생합니다. 이 모드는 호스트 이름을 일치시키지 않으므로 클라이언트 모드에서 인증서를 검증하기에 충분하지 **않습니다**. 인증서의 진위를 검증하려면 [`check_hostname`](#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")도 활성화해야 합니다. [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT")는 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")를 사용하고 기본적으로 `check_hostname`을 활성화합니다.

  서버 소켓에서, 이 모드는 필수 TLS 클라이언트 인증서 인증을 제공합니다. 클라이언트 인증서 요청이 클라이언트에 보내지고 클라이언트는 유효하고 신뢰할 수 있는 인증서를 제공해야 합니다.

  이 설정을 사용하려면 유효한 CA 인증서 집합을 [`SSLContext.load_verify_locations()`](#ssl.SSLContext.load_verify_locations "ssl.SSLContext.load_verify_locations")에 전달해야 합니다.

**class ssl.VerifyMode**
  CERT_* 상수의 [`enum.IntEnum`](enum.md#enum.IntEnum "enum.IntEnum") 컬렉션.

  버전 3.6에 추가.

**ssl.VERIFY_DEFAULT**
  [`SSLContext.verify_flags`](#ssl.SSLContext.verify_flags "ssl.SSLContext.verify_flags")의 가능한 값. 이 모드에서는 인증서 해지 목록(CRL)을 검사하지 않습니다. 기본적으로 OpenSSL은 CRL을 요구하지도 검사하지도 않습니다.

  버전 3.4에 추가.

**ssl.VERIFY_CRL_CHECK_LEAF**
  [`SSLContext.verify_flags`](#ssl.SSLContext.verify_flags "ssl.SSLContext.verify_flags")의 가능한 값. 이 모드에서는, 피어 인증서만 확인할 뿐 중간 CA 인증서는 확인하지 않습니다. 이 모드는 피어 인증서의 발급자(그것의 직계 조상 CA)가 서명한 유효한 CRL을 요구합니다. 적절한 CRL이 [`SSLContext.load_verify_locations`](#ssl.SSLContext.load_verify_locations "ssl.SSLContext.load_verify_locations")로 로드되지 않았으면 유효성 검사가 실패합니다.

  버전 3.4에 추가.

**ssl.VERIFY_CRL_CHECK_CHAIN**
  [`SSLContext.verify_flags`](#ssl.SSLContext.verify_flags "ssl.SSLContext.verify_flags")의 가능한 값. 이 모드에서는, 피어 인증서 체인의 모든 인증서에 대한 CRL이 확인됩니다.

  버전 3.4에 추가.

**ssl.VERIFY_X509_STRICT**
  망가진 X.509 인증서에 대한 우회를 사용하지 못하도록 하는 [`SSLContext.verify_flags`](#ssl.SSLContext.verify_flags "ssl.SSLContext.verify_flags")의 가능한 값.

  버전 3.4에 추가.

**ssl.VERIFY_ALLOW_PROXY_CERTS**
  프록시 인증서 검증을 활성화하는 [`SSLContext.verify_flags`](#ssl.SSLContext.verify_flags "ssl.SSLContext.verify_flags")의 가능한 값.

  버전 3.10에 추가.

**ssl.VERIFY_X509_TRUSTED_FIRST**
  [`SSLContext.verify_flags`](#ssl.SSLContext.verify_flags "ssl.SSLContext.verify_flags")의 가능한 값. OpenSSL이 인증서의 유효성을 검사하기 위해 트러스트 체인을 구축할 때 신뢰할 수 있는 인증서를 선호하도록 지시합니다. 이 플래그는 기본적으로 활성화됩니다.

  버전 3.4.4에 추가.

**ssl.VERIFY_X509_PARTIAL_CHAIN**
  [`SSLContext.verify_flags`](#ssl.SSLContext.verify_flags "ssl.SSLContext.verify_flags")의 가능한 값. 신뢰 저장소의 중간 CA를 자체 서명된 루트 CA 인증서와 같은 방식으로 신뢰 앵커로 취급하여 받아들이도록 OpenSSL에 지시합니다. 이를 통해 상위 루트 CA를 신뢰하지 않고도 중간 CA가 발급한 인증서를 신뢰할 수 있습니다.

  버전 3.10에 추가.

**class ssl.VerifyFlags**
  VERIFY_* 상수의 [`enum.IntFlag`](enum.md#enum.IntFlag "enum.IntFlag") 컬렉션.

  버전 3.6에 추가.

**ssl.PROTOCOL_TLS**
  클라이언트와 서버가 모두 지원하는 가장 높은 프로토콜 버전을 선택합니다. 이름에도 불구하고, 이 옵션은 “SSL” 과 “TLS” 프로토콜을 모두 선택할 수 있습니다.

  버전 3.6에 추가.

  버전 3.10부터 폐지됨: TLS 클라이언트와 서버는 보안 통신을 위해 서로 다른 기본 설정이 필요합니다. 범용 TLS 프로토콜 상수는 폐지되었으며 [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT")와 [`PROTOCOL_TLS_SERVER`](#ssl.PROTOCOL_TLS_SERVER "ssl.PROTOCOL_TLS_SERVER")로 대체되었습니다.

**ssl.PROTOCOL_TLS_CLIENT**
  클라이언트와 서버가 모두 지원하는 가장 높은 프로토콜 버전을 자동 협상하고, 컨텍스트를 클라이언트 측 연결용으로 구성합니다. 이 프로토콜은 기본적으로 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")와 [`check_hostname`](#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")을 활성화합니다.

  버전 3.6에 추가.

**ssl.PROTOCOL_TLS_SERVER**
  클라이언트와 서버가 모두 지원하는 가장 높은 프로토콜 버전을 자동 협상하고, 컨텍스트를 서버 측 연결용으로 구성합니다.

  버전 3.6에 추가.

**ssl.PROTOCOL_SSLv23**
  [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")의 별칭.

  버전 3.6부터 폐지됨: 대신 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")를 사용하십시오.

**ssl.PROTOCOL_SSLv3**
  채널 암호화 프로토콜로 SSL 버전 3을 선택합니다.

  OpenSSL이 `no-ssl3` 옵션으로 컴파일되면 이 프로토콜을 사용할 수 없습니다.

  경고

  SSL 버전 3은 안전하지 않습니다. 사용하지 말도록 강력히 권고합니다.

  버전 3.6부터 폐지됨: OpenSSL은 모든 버전별 프로토콜을 폐지했습니다. 대신 기본 프로토콜 [`PROTOCOL_TLS_SERVER`](#ssl.PROTOCOL_TLS_SERVER "ssl.PROTOCOL_TLS_SERVER")나 [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT")를 [`SSLContext.minimum_version`](#ssl.SSLContext.minimum_version "ssl.SSLContext.minimum_version"), [`SSLContext.maximum_version`](#ssl.SSLContext.maximum_version "ssl.SSLContext.maximum_version")과 함께 사용하세요.

**ssl.PROTOCOL_TLSv1**
  채널 암호화 프로토콜로 TLS 버전 1.0을 선택합니다.

  버전 3.6부터 폐지됨: OpenSSL은 모든 버전별 프로토콜을 폐지했습니다.

**ssl.PROTOCOL_TLSv1_1**
  채널 암호화 프로토콜로 TLS 버전 1.1을 선택합니다. openssl 버전 1.0.1+ 에서만 사용할 수 있습니다.

  버전 3.4에 추가.

  버전 3.6부터 폐지됨: OpenSSL은 모든 버전별 프로토콜을 폐지했습니다.

**ssl.PROTOCOL_TLSv1_2**
  TLS 버전 1.2를 채널 암호화 프로토콜로 선택합니다. openssl 버전 1.0.1 이상에서만 사용할 수 있습니다.

  버전 3.4에 추가.

  버전 3.6부터 폐지됨: OpenSSL은 모든 버전별 프로토콜을 폐지했습니다.

**ssl.OP_ALL**
  다른 SSL 구현에 있는 다양한 버그에 대한 해결 방법을 활성화합니다. 이 옵션은 기본적으로 설정됩니다. 반드시 OpenSSL의 `SSL_OP_ALL` 상수와 같은 플래그를 설정할 필요는 없습니다.

  버전 3.2에 추가.

**ssl.OP_NO_SSLv2**
  SSLv2 연결을 방지합니다. 이 옵션은 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")와 결합해서만 적용할 수 있습니다. 피어가 SSLv2를 프로토콜 버전으로 선택하지 못하도록 합니다.

  버전 3.2에 추가.

  버전 3.6부터 폐지됨: SSLv2는 폐지되었습니다.

**ssl.OP_NO_SSLv3**
  SSLv3 연결을 방지합니다. 이 옵션은 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")와 결합해서만 적용할 수 있습니다. 피어가 프로토콜 버전으로 SSLv3을 선택하지 못하게 합니다.

  버전 3.2에 추가.

  버전 3.6부터 폐지됨: SSLv3은 폐지되었습니다.

**ssl.OP_NO_TLSv1**
  TLSv1 연결을 금지합니다. 이 옵션은 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")와 결합해서만 적용할 수 있습니다. 피어가 TLSv1을 프로토콜 버전으로 선택하지 못하게 합니다.

  버전 3.2에 추가.

  버전 3.7부터 폐지됨: 이 옵션은 OpenSSL 1.1.0부터 폐지되었습니다, 새로운 [`SSLContext.minimum_version`](#ssl.SSLContext.minimum_version "ssl.SSLContext.minimum_version")과 [`SSLContext.maximum_version`](#ssl.SSLContext.maximum_version "ssl.SSLContext.maximum_version")을 대신 사용하십시오.

**ssl.OP_NO_TLSv1_1**
  TLSv1.1 연결을 금지합니다. 이 옵션은 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")와 결합해서만 적용할 수 있습니다. 피어가 TLSv1.1을 프로토콜 버전으로 선택하지 못하게 합니다. openssl 버전 1.0.1+ 에서만 사용할 수 있습니다.

  버전 3.4에 추가.

  버전 3.7부터 폐지됨: 이 옵션은 OpenSSL 1.1.0부터 폐지되었습니다.

**ssl.OP_NO_TLSv1_2**
  TLSv1.2 연결을 방지합니다. 이 옵션은 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")와 결합해서만 적용할 수 있습니다. 피어가 프로토콜 버전으로 TLSv1.2를 선택하지 못하게 합니다. openssl 버전 1.0.1+ 에서만 사용할 수 있습니다.

  버전 3.4에 추가.

  버전 3.7부터 폐지됨: 이 옵션은 OpenSSL 1.1.0부터 폐지되었습니다.

**ssl.OP_NO_TLSv1_3**
  TLSv1.3 연결을 방지합니다. 이 옵션은 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")와 결합해서만 적용할 수 있습니다. 피어가 프로토콜 버전으로 TLSv1.3을 선택하지 못하게 합니다. TLS 1.3은 OpenSSL 1.1.1 이상에서 사용할 수 있습니다. 파이썬이 OpenSSL의 이전 버전에 대해 컴파일되면, 플래그의 기본값은 *0*입니다.

  버전 3.6.3에 추가.

  버전 3.7부터 폐지됨: 이 옵션은 OpenSSL 1.1.0부터 폐지되었습니다. OpenSSL 1.0.2와의 하위 호환성을 위해 2.7.15와 3.6.3에 추가되었습니다.

**ssl.OP_NO_RENEGOTIATION**
  TLSv1.2와 그 이전 버전에서 모든 재협상을 비활성화합니다. HelloRequest 메시지를 보내지 않고, ClientHello를 통한 재협상 요청을 무시합니다.

  이 옵션은 OpenSSL 1.1.0h 이상에서만 사용할 수 있습니다.

  버전 3.7에 추가.

**ssl.OP_CIPHER_SERVER_PREFERENCE**
  클라이언트보다는 서버의 사이퍼 순서 선호를 사용합니다. 이 옵션은 클라이언트 소켓과 SSLv2 서버 소켓에는 영향을 미치지 않습니다.

  버전 3.3에 추가.

**ssl.OP_SINGLE_DH_USE**
  서로 다른 SSL 세션에 같은 DH 키를 재사용하는 것을 막습니다. 이는 순방향 비밀성을 개선하지만 더 많은 계산 자원이 필요합니다. 이 옵션은 서버 소켓에만 적용됩니다.

  버전 3.3에 추가.

**ssl.OP_SINGLE_ECDH_USE**
  서로 다른 SSL 세션에 같은 ECDH 키를 재사용하는 것을 막습니다. 이는 순방향 비밀성을 개선하지만 더 많은 계산 자원이 필요합니다. 이 옵션은 서버 소켓에만 적용됩니다.

  버전 3.3에 추가.

**ssl.OP_ENABLE_MIDDLEBOX_COMPAT**
  TLS 1.3 연결을 더 TLS 1.2 연결처럼 보이게 하려고 TLS 1.3 핸드 셰이크에서 더미 암호 변경 사양(CCS - Change Cipher Spec) 메시지를 보냅니다.

  이 옵션은 OpenSSL 1.1.1 이상에서만 사용할 수 있습니다.

  버전 3.8에 추가.

**ssl.OP_NO_COMPRESSION**
  SSL 채널에서 압축을 사용하지 않습니다. 응용 프로그램 프로토콜이 자체 압축 방법을 지원할 때 유용합니다.

  버전 3.3에 추가.

**class ssl.Options**
  OP_* 상수의 [`enum.IntFlag`](enum.md#enum.IntFlag "enum.IntFlag") 컬렉션.

**ssl.OP_NO_TICKET**
  클라이언트 측에서 세션 티켓을 요청하지 못하게 합니다.

  버전 3.6에 추가.

**ssl.OP_IGNORE_UNEXPECTED_EOF**
  TLS 연결의 예기치 않은 종료를 무시합니다.

  이 옵션은 OpenSSL 3.0.0 이상에서만 사용할 수 있습니다.

  버전 3.10에 추가.

**ssl.OP_ENABLE_KTLS**
  커널 TLS의 사용을 활성화합니다. 이 기능의 이점을 얻으려면, OpenSSL이 이를 지원하도록 컴파일되어 있어야 하고, 협상된 암호 스위트와 확장이 이 기능에서 지원되어야 합니다 (지원되는 목록은 플랫폼과 커널 버전에 따라 다를 수 있습니다).

  커널 TLS가 활성화되면 일부 암호화 연산은 사용 가능한 OpenSSL 프로바이더를 거치지 않고 커널이 직접 수행한다는 점에 유의하세요. 예를 들어, 응용 프로그램이 모든 암호화 연산을 FIPS 프로바이더가 수행하도록 요구한다면 이것은 바람직하지 않을 수 있습니다.

  이 옵션은 OpenSSL 3.0.0 이상에서만 사용할 수 있습니다.

  버전 3.12에 추가.

**ssl.OP_LEGACY_SERVER_CONNECT**
  OpenSSL과 패치되지 않은 서버 사이에서만 레거시 비보안 재협상을 허용합니다.

  버전 3.12에 추가.

**ssl.HAS_ALPN**
  OpenSSL 라이브러리가 [**RFC 7301**](https://datatracker.ietf.org/doc/html/rfc7301.html)에서 설명한 대로 *응용 계층 프로토콜 협상(Application-Layer Protocol Negotiation)* TLS 확장에 대한 지원을 기본 제공하는지 여부

  버전 3.5에 추가.

**ssl.HAS_NEVER_CHECK_COMMON_NAME**
  OpenSSL 라이브러리가 SCN(subject common name)을 검사하지 않는 지원을 기본 제공하고 [`SSLContext.hostname_checks_common_name`](#ssl.SSLContext.hostname_checks_common_name "ssl.SSLContext.hostname_checks_common_name")가 쓰기 가능한지 아닌지.

  버전 3.7에 추가.

**ssl.HAS_ECDH**
  OpenSSL 라이브러리가 타원 곡선(Elliptic Curve) 기반 Diffie-Hellman 키 교환 지원을 기본 제공하는지 여부. 기능이 배포자에 의해 명시적으로 비활성화되어 있지 않은 한, 참이어야 합니다.

  버전 3.3에 추가.

**ssl.HAS_SNI**
  OpenSSL 라이브러리가 *서버 이름 표시(Server Name Indication)* 확장([**RFC 6066**](https://datatracker.ietf.org/doc/html/rfc6066.html)에 정의된 대로)에 대한 지원을 기본 제공하는지 여부.

  버전 3.2에 추가.

**ssl.HAS_NPN**
  OpenSSL 라이브러리가 [Application Layer Protocol Negotiation](https://en.wikipedia.org/wiki/Application-Layer_Protocol_Negotiation)에 설명된 대로 *NPN(Next Protocol Negotiation)*에 대한 지원을 기본 제공하는지 여부. 참이면 [`SSLContext.set_npn_protocols()`](#ssl.SSLContext.set_npn_protocols "ssl.SSLContext.set_npn_protocols") 메서드를 사용하여 지원할 프로토콜을 알릴 수 있습니다.

  버전 3.3에 추가.

**ssl.HAS_SSLv2**
  OpenSSL 라이브러리가 SSL 2.0 프로토콜 지원을 기본 제공하는지 여부

  버전 3.7에 추가.

**ssl.HAS_SSLv3**
  OpenSSL 라이브러리가 SSL 3.0 프로토콜 지원을 기본 제공하는지 여부

  버전 3.7에 추가.

**ssl.HAS_TLSv1**
  OpenSSL 라이브러리가 TLS 1.0 프로토콜 지원을 기본 제공하는지 여부

  버전 3.7에 추가.

**ssl.HAS_TLSv1_1**
  OpenSSL 라이브러리가 TLS 1.1 프로토콜 지원을 기본 제공하는지 여부

  버전 3.7에 추가.

**ssl.HAS_TLSv1_2**
  OpenSSL 라이브러리가 TLS 1.2 프로토콜 지원을 기본 제공하는지 여부

  버전 3.7에 추가.

**ssl.HAS_TLSv1_3**
  OpenSSL 라이브러리가 TLS 1.3 프로토콜 지원을 기본 제공하는지 여부

  버전 3.7에 추가.

**ssl.HAS_PSK**
  OpenSSL 라이브러리에 TLS-PSK에 대한 지원이 내장되어 있는지 여부.

  버전 3.13에 추가.

**ssl.HAS_PSK_TLS13**
  OpenSSL 라이브러리에 [**RFC 9258**](https://datatracker.ietf.org/doc/html/rfc9258.html)에 설명된 대로 TLS 1.3의 외부 PSK에 대한 지원이 내장되어 있는지 여부.

  버전 3.15에 추가.

**ssl.HAS_PHA**
  OpenSSL 라이브러리에 TLS-PHA에 대한 지원이 내장되어 있는지 여부.

  버전 3.14에 추가.

**ssl.CHANNEL_BINDING_TYPES**
  지원되는 TLS 채널 바인딩 유형의 리스트. 이 리스트의 문자열은 [`SSLSocket.get_channel_binding()`](#ssl.SSLSocket.get_channel_binding "ssl.SSLSocket.get_channel_binding")에 대한 인자로 사용될 수 있습니다.

  버전 3.3에 추가.

**ssl.OPENSSL_VERSION**
  인터프리터에 의해 로드된 OpenSSL 라이브러리의 버전 문자열:

  ```python
  >>> ssl.OPENSSL_VERSION
  'OpenSSL 1.0.2k  26 Jan 2017'
  ```

  버전 3.2에 추가.

**ssl.OPENSSL_VERSION_INFO**
  OpenSSL 라이브러리에 대한 버전 정보를 나타내는 5개의 정수 튜플:

  ```python
  >>> ssl.OPENSSL_VERSION_INFO
  (1, 0, 2, 11, 15)
  ```

  버전 3.2에 추가.

**ssl.OPENSSL_VERSION_NUMBER**
  단일 정수로 표현되는, OpenSSL 라이브러리의 원시 버전 번호:

  ```python
  >>> ssl.OPENSSL_VERSION_NUMBER
  268443839
  >>> hex(ssl.OPENSSL_VERSION_NUMBER)
  '0x100020bf'
  ```

  버전 3.2에 추가.

**ssl.ALERT_DESCRIPTION_HANDSHAKE_FAILURE**

**ssl.ALERT_DESCRIPTION_INTERNAL_ERROR**

**ALERT_DESCRIPTION_***
  [**RFC 5246**](https://datatracker.ietf.org/doc/html/rfc5246.html) 및 기타의 경고 설명. [IANA TLS Alert Registry](https://www.iana.org/assignments/tls-parameters/tls-parameters.xml#tls-parameters-6)에는 이 목록과 그 의미가 정의된 RFC에 대한 참조가 들어 있습니다.

  [`SSLContext.set_servername_callback()`](#ssl.SSLContext.set_servername_callback "ssl.SSLContext.set_servername_callback")에서 콜백 함수의 반환 값으로 사용됩니다.

  버전 3.4에 추가.

**class ssl.AlertDescription**
  ALERT_DESCRIPTION_* 상수의 [`enum.IntEnum`](enum.md#enum.IntEnum "enum.IntEnum") 컬렉션.

  버전 3.6에 추가.

**Purpose.SERVER_AUTH**
  [`create_default_context()`](#ssl.create_default_context "ssl.create_default_context")와 [`SSLContext.load_default_certs()`](#ssl.SSLContext.load_default_certs "ssl.SSLContext.load_default_certs")용 옵션. 이 값은 컨텍스트를 웹 서버를 인증하는 데 사용할 수 있음을 나타냅니다 (따라서, 클라이언트 측 소켓을 만드는 데 사용됩니다).

  버전 3.4에 추가.

**Purpose.CLIENT_AUTH**
  [`create_default_context()`](#ssl.create_default_context "ssl.create_default_context")와 [`SSLContext.load_default_certs()`](#ssl.SSLContext.load_default_certs "ssl.SSLContext.load_default_certs")용 옵션. 이 값은 컨텍스트를 웹 클라이언트를 인증하는 데 사용할 수 있음을 나타냅니다 (따라서, 서버 측 소켓을 만드는 데 사용됩니다).

  버전 3.4에 추가.

**class ssl.SSLErrorNumber**
  SSL_ERROR_* 상수의 [`enum.IntEnum`](enum.md#enum.IntEnum "enum.IntEnum") 컬렉션.

  버전 3.6에 추가.

**class ssl.TLSVersion**
  [`SSLContext.maximum_version`](#ssl.SSLContext.maximum_version "ssl.SSLContext.maximum_version")과 [`SSLContext.minimum_version`](#ssl.SSLContext.minimum_version "ssl.SSLContext.minimum_version") 용 SSL과 TLS 버전의 [`enum.IntEnum`](enum.md#enum.IntEnum "enum.IntEnum") 컬렉션.

  버전 3.7에 추가.

**TLSVersion.MINIMUM_SUPPORTED**

**TLSVersion.MAXIMUM_SUPPORTED**
  지원되는 SSL 또는 TLS 버전의 최소 또는 최대. 이것들은 마법 상수(magic constant)입니다. 이들의 값은 사용 가능한 가장 낮거나 높은 TLS/SSL 버전을 반영하지 않습니다.

**TLSVersion.SSLv3**

**TLSVersion.TLSv1**

**TLSVersion.TLSv1_1**

**TLSVersion.TLSv1_2**

**TLSVersion.TLSv1_3**
  SSL 3.0 에서 TLS 1.3.

  버전 3.10부터 폐지됨: [`TLSVersion.TLSv1_2`](#ssl.TLSVersion.TLSv1_2 "ssl.TLSVersion.TLSv1_2")와 [`TLSVersion.TLSv1_3`](#ssl.TLSVersion.TLSv1_3 "ssl.TLSVersion.TLSv1_3")을 제외한 모든 [`TLSVersion`](#ssl.TLSVersion "ssl.TLSVersion") 멤버는 폐지되었습니다.

## SSL 소켓

**class ssl.SSLSocket(*socket.socket*)**
  SSL 소켓은 다음과 같은 [소켓 객체](socket.md#socket-objects) 메서드를 제공합니다:

  - [`accept()`](socket.md#socket.socket.accept "socket.socket.accept")
  - [`bind()`](socket.md#socket.socket.bind "socket.socket.bind")
  - [`close()`](socket.md#socket.socket.close "socket.socket.close")
  - [`connect()`](socket.md#socket.socket.connect "socket.socket.connect")
  - [`detach()`](socket.md#socket.socket.detach "socket.socket.detach")
  - [`fileno()`](socket.md#socket.socket.fileno "socket.socket.fileno")
  - [`getpeername()`](socket.md#socket.socket.getpeername "socket.socket.getpeername"), [`getsockname()`](socket.md#socket.socket.getsockname "socket.socket.getsockname")
  - [`getsockopt()`](socket.md#socket.socket.getsockopt "socket.socket.getsockopt"), [`setsockopt()`](socket.md#socket.socket.setsockopt "socket.socket.setsockopt")
  - [`gettimeout()`](socket.md#socket.socket.gettimeout "socket.socket.gettimeout"), [`settimeout()`](socket.md#socket.socket.settimeout "socket.socket.settimeout"),
    [`setblocking()`](socket.md#socket.socket.setblocking "socket.socket.setblocking")
  - [`listen()`](socket.md#socket.socket.listen "socket.socket.listen")
  - [`makefile()`](socket.md#socket.socket.makefile "socket.socket.makefile")
  - [`recv()`](socket.md#socket.socket.recv "socket.socket.recv"), [`recv_into()`](socket.md#socket.socket.recv_into "socket.socket.recv_into") (그러나 0이 아닌 `flags` 인자를 전달하는 것은 허용되지 않습니다)
  - [`send()`](socket.md#socket.socket.send "socket.socket.send"), [`sendall()`](socket.md#socket.socket.sendall "socket.socket.sendall") (같은 제한이 적용됩니다)
  - [`sendfile()`](socket.md#socket.socket.sendfile "socket.socket.sendfile") ([`OP_ENABLE_KTLS`](#ssl.OP_ENABLE_KTLS "ssl.OP_ENABLE_KTLS")를 설정하여 커널 TLS를 활성화했거나 소켓이 일반 텍스트일 때만 고성능일 수 있으며, 그렇지 않으면 [`send()`](socket.md#socket.socket.send "socket.socket.send")가 사용됩니다)
  - [`shutdown()`](socket.md#socket.socket.shutdown "socket.socket.shutdown")

  그러나 SSL (및 TLS) 프로토콜은 TCP 위에 자체 프레임을 가지고 있으므로, SSL 소켓 추상화는 특정 측면에서 정상적인 OS 수준 소켓의 사양에서 벗어날 수 있습니다. 특히 [비 블로킹 소켓에 대한 참고 사항](#ssl-nonblocking)을 보십시오.

  [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket")의 인스턴스는 [`SSLContext.wrap_socket()`](#ssl.SSLContext.wrap_socket "ssl.SSLContext.wrap_socket") 메서드를 사용하여 민들어야 합니다.

  버전 3.5에서 변경: `sendfile()` 메서드가 추가되었습니다.

  버전 3.5에서 변경: `shutdown()`은 바이트열을 받거나 보낼 때마다 소켓 시간제한을 재설정하지 않습니다. 이제 소켓 시간제한은 종료(shutdown)의 최대 총 지속 시간입니다.

  버전 3.6부터 폐지됨: [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket") 인스턴스를 직접 만드는 것은 폐지되었습니다, [`SSLContext.wrap_socket()`](#ssl.SSLContext.wrap_socket "ssl.SSLContext.wrap_socket")를 사용하여 소켓을 감싸십시오.

  버전 3.7에서 변경: [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket") 인스턴스는 [`wrap_socket()`](#ssl.SSLContext.wrap_socket "ssl.SSLContext.wrap_socket")으로 만들어야 합니다. 이전 버전에서는 인스턴스를 직접 만들 수 있었습니다. 이것은 문서화되거나 공식적으로 지원된 적이 없습니다.

  버전 3.10에서 변경: 파이썬은 이제 내부적으로 `SSL_read_ex`와 `SSL_write_ex`를 사용합니다. 이 함수들은 2 GB보다 큰 데이터의 읽기와 쓰기를 지원합니다. 길이가 0인 데이터를 쓰는 것이 더는 프로토콜 위반 에러로 실패하지 않습니다.

  버전 3.15에서 변경: 파이썬은 이제 가능하면 내부적으로 `SSL_sendfile`을 사용합니다. 이 함수는 추가적인 컨텍스트 전환을 피하기 위해 커널에서 TLS 암호화를 수행하므로 파일을 더 효율적으로 보냅니다.

SSL 소켓에는 다음과 같은 추가 메서드와 어트리뷰트도 있습니다:

**SSLSocket.read(*len=1024*, *buffer=None*)**
  SSL 소켓에서 최대 *len* 바이트의 데이터를 읽고 그 결과를 `bytes` 인스턴스로 반환합니다. *buffer*가 지정되면, 대신 버퍼로 읽어 들이고, 읽은 바이트 수를 반환합니다.

  소켓이 [비 블로킹](#ssl-nonblocking)이고 읽기가 블록 되려고 하면 [`SSLWantReadError`](#ssl.SSLWantReadError "ssl.SSLWantReadError") 나 [`SSLWantWriteError`](#ssl.SSLWantWriteError "ssl.SSLWantWriteError")를 발생시킵니다.

  언제나 재협상이 가능하므로, [`read()`](#ssl.SSLSocket.read "ssl.SSLSocket.read")를 호출해도 쓰기 연산이 발생할 수 있습니다.

  버전 3.5에서 변경: 바이트열을 받거나 보낼 때마다 소켓 시간제한이 더는 재설정되지 않습니다. 이제 소켓 시간제한은 최대 *len* 바이트를 읽는 데 걸리는 최대 총 지속 시간입니다.

  버전 3.6부터 폐지됨: [`read()`](#ssl.SSLSocket.read "ssl.SSLSocket.read") 대신 `recv()`를 사용하십시오.

**SSLSocket.write(*data*)**
  *data*를 SSL 소켓에 쓰고 쓴 바이트 수를 반환합니다. *data* 인자는 버퍼 인터페이스를 지원하는 객체여야 합니다.

  소켓이 [비 블로킹](#ssl-nonblocking)이고, 쓰기가 블록 하려고 하면 [`SSLWantReadError`](#ssl.SSLWantReadError "ssl.SSLWantReadError") 나 [`SSLWantWriteError`](#ssl.SSLWantWriteError "ssl.SSLWantWriteError")를 발생시킵니다.

  언제나 재협상이 가능하므로, [`write()`](#ssl.SSLSocket.write "ssl.SSLSocket.write")를 호출해도 읽기 연산이 발생할 수 있습니다.

  버전 3.5에서 변경: 바이트열을 받거나 보낼 때마다 소켓 시간제한이 더는 재설정되지 않습니다. 이제 소켓 시간제한은 *data*를 쓰는 데 걸리는 최대 총 지속 시간입니다.

  버전 3.6부터 폐지됨: [`write()`](#ssl.SSLSocket.write "ssl.SSLSocket.write") 대신 `send()`를 사용하십시오.

참고

[`read()`](#ssl.SSLSocket.read "ssl.SSLSocket.read") 과 [`write()`](#ssl.SSLSocket.write "ssl.SSLSocket.write") 메서드는 암호화되지 않은 응용 프로그램 수준 데이터를 읽고 쓰고 그것을 암호화되고 와이어 수준(wire-level) 데이터로 복호화/암호화하는 저수준 메서드입니다. 이 메서드는 활성화된 SSL 연결, 즉, 핸드 셰이크가 완료되고, [`SSLSocket.unwrap()`](#ssl.SSLSocket.unwrap "ssl.SSLSocket.unwrap")가 호출되지 않은 것이 필요합니다.

일반적으로 이러한 메서드 대신 [`recv()`](socket.md#socket.socket.recv "socket.socket.recv") 와 [`send()`](socket.md#socket.socket.send "socket.socket.send")와 같은 소켓 API 메서드를 사용해야합니다.

**SSLSocket.do_handshake(*block=False*)**
  SSL 설정 핸드 셰이크를 수행합니다.

  *block*이 참이고 [`gettimeout()`](socket.md#socket.socket.gettimeout "socket.socket.gettimeout")으로 얻은 시간제한이 0이면, 핸드 셰이크가 수행될 때까지 소켓이 블로킹 모드로 설정됩니다.

  버전 3.4에서 변경: 소켓의 [`context`](#ssl.SSLSocket.context "ssl.SSLSocket.context")의 [`check_hostname`](#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname") 어트리뷰트가 참이면 핸드 셰이크 메서드는 `match_hostname()`도 수행합니다.

  버전 3.5에서 변경: 바이트열을 받거나 보낼 때마다 소켓 시간제한이 더는 재설정되지 않습니다. 이제 소켓 시간제한은 핸드 셰이크의 최대 총 지속 시간입니다.

  버전 3.7에서 변경: 호스트 이름이나 IP 주소는 핸드 셰이크 중에 OpenSSL에 의해 일치 여부가 확인됩니다. `match_hostname()` 함수는 더는 사용되지 않습니다. OpenSSL이 호스트 이름이나 IP 주소를 거부하면, 핸드 셰이크가 일찍 중단되고 TLS 경고 메시지가 피어로 전송됩니다.

**SSLSocket.getpeercert(*binary_form=False*)**
  연결의 다른 끝의 피어에 대한 인증서가 없으면 `None`을 반환합니다. SSL 핸드 셰이크가 아직 수행되지 않았으면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  `binary_form` 매개 변수가 [`False`](../builtins/constants.md#False "False")이고, 피어에서 인증서를 받았으면, 이 메서드는 [`dict`](../builtins/stdtypes.md#dict "dict") 인스턴스를 반환합니다. 인증서의 유효성을 검사하지 않았으면, 딕셔너리는 비어 있습니다. 인증서의 유효성을 검사했으면 `subject`(인증서가 발행된 주체)와 `issuer`(인증서를 발급한 주체)와 같은 몇 가지 키가 있는 dict를 반환합니다. 인증서가 *SAN(Subject Alternative Name)* 확장([**RFC 3280**](https://datatracker.ietf.org/doc/html/rfc3280.html) 참조)의 인스턴스를 포함하면 딕셔너리에 `subjectAltName` 키도 있습니다.

  `subject` 와 `issuer` 필드는 각 필드에 대한 인증서의 데이터 구조에 제공된 RDN(relative distinguished name)의 시퀀스를 포함하는 튜플이며, 각 RDN은 이름-값 쌍의 시퀀스입니다. 실제 예를 들어 보겠습니다:

  ```python
  {'issuer': ((('countryName', 'IL'),),
              (('organizationName', 'StartCom Ltd.'),),
              (('organizationalUnitName',
                'Secure Digital Certificate Signing'),),
              (('commonName',
                'StartCom Class 2 Primary Intermediate Server CA'),)),
   'notAfter': 'Nov 22 08:15:19 2013 GMT',
   'notBefore': 'Nov 21 03:09:52 2011 GMT',
   'serialNumber': '95F0',
   'subject': ((('description', '571208-SLe257oHY9fVQ07Z'),),
               (('countryName', 'US'),),
               (('stateOrProvinceName', 'California'),),
               (('localityName', 'San Francisco'),),
               (('organizationName', 'Electronic Frontier Foundation, Inc.'),),
               (('commonName', '*.eff.org'),),
               (('emailAddress', 'hostmaster@eff.org'),)),
   'subjectAltName': (('DNS', '*.eff.org'), ('DNS', 'eff.org')),
   'version': 3}
  ```

  `binary_form` 매개 변수가 [`True`](../builtins/constants.md#True "True")이고, 인증서가 제공되었으면, 이 메서드는 전체 인증서의 DER-인코딩 형식을 바이트 시퀀스로 반환하고, 피어가 인증서를 제공하지 않았으면 [`None`](../builtins/constants.md#None "None")을 반환합니다. 피어가 인증서를 제공하는지는 SSL 소켓의 역할에 따라 다릅니다:

  - 클라이언트 SSL 소켓의 경우, 서버는 유효성 검사가 필요한지에 관계없이 항상 인증서를 제공합니다.
  - 서버 SSL 소켓의 경우, 클라이언트는 서버가 요청할 때만 인증서를 제공합니다; 따라서 [`CERT_NONE`](#ssl.CERT_NONE "ssl.CERT_NONE")([`CERT_OPTIONAL`](#ssl.CERT_OPTIONAL "ssl.CERT_OPTIONAL") 나 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED") 대신)을 사용하면 [`getpeercert()`](#ssl.SSLSocket.getpeercert "ssl.SSLSocket.getpeercert")는 [`None`](../builtins/constants.md#None "None")을 반환합니다.

  [`SSLContext.check_hostname`](#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")도 참조하세요.

  버전 3.2에서 변경: 반환된 딕셔너리에는 `issuer` 와 `notBefore`와 같은 추가 항목이 포함됩니다.

  버전 3.4에서 변경: 핸드 셰이크가 완료되지 않았으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 반환된 딕셔너리에는 `crlDistributionPoints`, `caIssuers` 및 `OCSP` URI와 같은 추가 X509v3 확장 항목이 포함됩니다.

  버전 3.9에서 변경: IPv6 주소 문자열에는 더는 후행 줄 바꿈이 없습니다.

**SSLSocket.get_verified_chain()**
  SSL 채널의 상대편이 제공한 검증된 인증서 체인을 DER로 인코딩된 바이트열의 리스트로 반환합니다. 인증서 검증이 비활성화되어 있으면 이 메서드는 [`get_unverified_chain()`](#ssl.SSLSocket.get_unverified_chain "ssl.SSLSocket.get_unverified_chain")과 똑같이 작동합니다.

  검증된 체인은 세션과 함께 저장되지 않으므로, 세션이 재개되면 리스트가 비어 있습니다 ([`session_reused`](#ssl.SSLSocket.session_reused "ssl.SSLSocket.session_reused")를 참조하세요).

  버전 3.13에 추가.

**SSLSocket.get_unverified_chain()**
  SSL 채널의 상대편이 제공한 원시 인증서 체인을 DER로 인코딩된 바이트열의 리스트로 반환합니다.

  세션이 재개될 때는 인증서가 교환되지 않습니다 ([`session_reused`](#ssl.SSLSocket.session_reused "ssl.SSLSocket.session_reused")를 참조하세요). 이때 리스트는 세션과 함께 저장된 것을 담고 있는데, 서버 측에서 티켓으로 재개된 세션의 경우 피어 자신의 인증서뿐입니다.

  버전 3.13에 추가.

**SSLSocket.cipher()**
  사용되는 사이퍼의 이름, 그것의 사용을 정의하는 SSL 프로토콜의 버전 및 사용되는 비밀 비트의 수를 포함하는 3-튜플을 반환합니다. 연결이 이루어지지 않았으면 `None`을 반환합니다.

**SSLSocket.shared_ciphers()**
  클라이언트와 서버 모두에서 사용할 수 있는 암호의 리스트를 반환합니다. 반환된 리스트의 각 항목은 암호의 이름, 그 사용을 정의하는 SSL 프로토콜의 버전, 암호가 사용하는 비밀 비트 수를 담은 세 값 튜플입니다. 연결이 이루어지지 않았거나 소켓이 클라이언트 소켓이면 [`shared_ciphers()`](#ssl.SSLSocket.shared_ciphers "ssl.SSLSocket.shared_ciphers")는 `None`을 반환합니다.

  버전 3.5에 추가.

**SSLSocket.group()**
  이 연결에서 키 합의를 하는 데 사용된 그룹을 반환합니다. 연결이 이루어지지 않았으면, `None`을 반환합니다.

  버전 3.15에 추가.

**SSLSocket.client_sigalg()**
  이 연결에서 인증서 기반 클라이언트 인증을 수행하는 데 사용된 서명 알고리즘을 반환하거나, 연결이 이루어지지 않았거나 클라이언트 인증이 일어나지 않았으면 `None`을 반환합니다.

  버전 3.15에 추가.

**SSLSocket.server_sigalg()**
  이 연결에서 서버가 TLS 핸드 셰이크를 완료하는 데 사용한 서명 알고리즘을 반환하거나, 연결이 이루어지지 않았거나 암호 스위트에 서명이 없으면 `None`을 반환합니다.

  버전 3.15에 추가.

**SSLSocket.compression()**
  사용되는 압축 알고리즘을 문자열로 반환하거나, 연결이 압축되지 않으면 `None`을 반환합니다.

  상위-수준 프로토콜이 자체 압축 메커니즘을 지원하면, [`OP_NO_COMPRESSION`](#ssl.OP_NO_COMPRESSION "ssl.OP_NO_COMPRESSION")을 사용하여 SSL-수준 압축을 비활성화할 수 있습니다.

  버전 3.3에 추가.

**SSLSocket.get_channel_binding(*cb_type='tls-unique'*)**
  현재 연결에 대한 채널 바인딩 데이터를 바이트열 객체로 가져옵니다. 연결되어 있지 않거나 핸드 셰이크가 완료되지 않았으면 `None`을 반환합니다.

  *cb_type* 매개 변수를 사용하여 원하는 채널 바인딩 유형을 선택할 수 있습니다. 유효한 채널 바인딩 유형은 [`CHANNEL_BINDING_TYPES`](#ssl.CHANNEL_BINDING_TYPES "ssl.CHANNEL_BINDING_TYPES") 리스트에 나열됩니다. 현재는 [**RFC 5929**](https://datatracker.ietf.org/doc/html/rfc5929.html)가 정의한 ‘tls-unique’ 채널 바인딩만 지원됩니다. 지원되지 않는 채널 바인딩 유형이 요청되면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  버전 3.3에 추가.

**SSLSocket.selected_alpn_protocol()**
  TLS 핸드 셰이크 중에 선택된 프로토콜을 반환합니다. [`SSLContext.set_alpn_protocols()`](#ssl.SSLContext.set_alpn_protocols "ssl.SSLContext.set_alpn_protocols")가 호출되지 않았거나, 상대방이 ALPN을 지원하지 않거나, 이 소켓이 클라이언트가 제안한 프로토콜 중 어떤 것도 지원하지 않거나, 핸드 셰이크가 아직 발생하지 않았으면 `None`이 반환됩니다.

  버전 3.5에 추가.

**SSLSocket.selected_npn_protocol()**
  TLS/SSL 핸드 셰이크 중에 선택된 상위-수준의 프로토콜을 반환합니다. [`SSLContext.set_npn_protocols()`](#ssl.SSLContext.set_npn_protocols "ssl.SSLContext.set_npn_protocols")가 호출되지 않았거나, 상대방이 NPN을 지원하지 않거나, 핸드 셰이크가 아직 발생하지 않았으면 `None`을 반환합니다.

  버전 3.3에 추가.

  버전 3.10부터 폐지됨: NPN은 ALPN으로 대체되었습니다

**SSLSocket.unwrap()**
  SSL 종료 핸드 셰이크를 수행해서 하부 소켓에서 TLS 계층을 제거하고, 하부 소켓 객체를 반환합니다. 이것은 연결을 통한 암호화된 연산에서 암호화되지 않은 것으로 이동하는 데 사용할 수 있습니다. 원래 소켓이 아닌 반환된 소켓을 연결의 다른 쪽과 계속 통신하기 위해 항상 사용해야 합니다.

**SSLSocket.verify_client_post_handshake()**
  TLS 1.3 클라이언트로부터 PHA(post-handshake authentication)를 요청합니다. PHA는 양쪽에서 PHA가 활성화된 초기 TLS 핸드 셰이크 후에 서버 측 소켓에서 TLS 1.3 연결에 대해서만 시작할 수 있습니다, [`SSLContext.post_handshake_auth`](#ssl.SSLContext.post_handshake_auth "ssl.SSLContext.post_handshake_auth")를 참조하세요.

  이 메서드는 즉시 인증서 교환을 수행하지 않습니다. 서버 측은 다음 쓰기 이벤트 중에 CertificateRequest를 보내고 클라이언트가 다음 읽기 이벤트에서 인증서로 응답할 것으로 기대합니다.

  사전 조건이 모두 충족되지 않으면 (예를 들어, TLS 1.3이 아니거나 PHA가 활성화되지 않았을 때), [`SSLError`](#ssl.SSLError "ssl.SSLError")가 발생합니다.

  참고

  OpenSSL 1.1.1과 TLS 1.3이 활성화된 경우에만 사용할 수 있습니다. TLS 1.3 지원이 없으면, 이 메서드는 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

  버전 3.8에 추가.

**SSLSocket.version()**
  연결이 협상한 실제 SSL 프로토콜 버전을 문자열로 반환하거나, 보안 연결이 이루어지지 않았으면 `None`을 반환합니다. 이 글을 쓰는 시점에서, 가능한 반환 값에는 `"SSLv2"`, `"SSLv3"`, `"TLSv1"`, `"TLSv1.1"`, `"TLSv1.2"`가 포함됩니다. 최신 OpenSSL 버전은 더 많은 반환 값을 정의할 수 있습니다.

  버전 3.5에 추가.

**SSLSocket.pending()**
  접속에 계류 중인, 읽기용으로 이미 복호화된 바이트의 수를 돌려줍니다.

**SSLSocket.context**
  이 SSL 소켓이 묶여 있는 [`SSLContext`](#ssl.SSLContext "ssl.SSLContext") 객체.

  버전 3.2에 추가.

**SSLSocket.server_side**
  서버 측 소켓에서는 `True`이고 클라이언트 측 소켓에서는 `False` 인 논릿값.

  버전 3.2에 추가.

**SSLSocket.server_hostname**
  서버의 호스트 이름: [`str`](../builtins/stdtypes.md#str "str") 형, 또는 서버 측 소켓이거나 호스트 이름이 생성자에 지정되지 않았으면 `None`.

  버전 3.2에 추가.

  버전 3.7에서 변경: 어트리뷰트는 이제 항상 ASCII 텍스트입니다. `server_hostname`이 국제화 된 도메인 이름(IDN)일 때, 이 어트리뷰트는 이제 U-레이블 형식(`"pythön.org"`) 대신 A-레이블 형식(`"xn--pythn-mua.org"`)을 저장합니다.

**SSLSocket.session**
  이 SSL 연결을 위한 [`SSLSession`](#ssl.SSLSession "ssl.SSLSession"). 이 세션은 TLS 핸드 셰이크가 수행된 후 클라이언트와 서버 측 소켓에서 사용할 수 있습니다. 클라이언트 소켓의 경우 세션을 다시 사용하기 위해 [`do_handshake()`](#ssl.SSLSocket.do_handshake "ssl.SSLSocket.do_handshake")가 호출되기 전에 세션을 설정할 수 있습니다.

  버전 3.6에 추가.

**SSLSocket.session_reused**
  버전 3.6에 추가.

## SSL 컨텍스트

버전 3.2에 추가.

SSL 컨텍스트는 SSL 구성 옵션, 인증서 및 개인 키와 같이 단일 SSL 연결보다 수명이 긴 다양한 데이터를 보관합니다. 또한, 같은 클라이언트의 반복된 연결 속도를 높이기 위해 서버 측 소켓에 대한 SSL 세션 캐시를 관리합니다.

**class ssl.SSLContext(*protocol=None*)**
  새 SSL 컨텍스트를 만듭니다. *protocol*를 전달할 수 있는데, 이 모듈에 정의된 `PROTOCOL_*` 상수 중 하나여야 합니다. 매개 변수는 사용할 SSL 프로토콜의 버전을 지정합니다. 일반적으로 서버는 특정 프로토콜 버전을 선택하고, 클라이언트는 서버의 선택에 적응해야 합니다. 대부분의 버전은 다른 버전과 상호 운용할 수 없습니다. 지정하지 않으면, 기본값은 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")입니다; 다른 버전과의 호환성이 가장 뛰어납니다.

  다음은 클라이언트의 어느 버전(행)이 서버의 어떤 버전(열)에 연결할 수 있는지 보여주는 표입니다:

  |  |  |  |  |  |  |  |
  | --- | --- | --- | --- | --- | --- | --- |
  | *클라이언트* / **서버** | **SSLv2** | **SSLv3** | **TLS** [[3]](#id9) | **TLSv1** | **TLSv1.1** | **TLSv1.2** |
  | *SSLv2* | yes | no | no [[1]](#id7) | no | no | no |
  | *SSLv3* | no | yes | no [[2]](#id8) | no | no | no |
  | *TLS* (*SSLv23*) [[3]](#id9) | no [[1]](#id7) | no [[2]](#id8) | yes | yes | yes | yes |
  | *TLSv1* | no | no | yes | yes | no | no |
  | *TLSv1.1* | no | no | yes | no | yes | no |
  | *TLSv1.2* | no | no | yes | no | no | yes |

  각주

  [1]
  ([1](#id2),[2](#id5))

  [`SSLContext`](#ssl.SSLContext "ssl.SSLContext")는 기본적으로 [`OP_NO_SSLv2`](#ssl.OP_NO_SSLv2 "ssl.OP_NO_SSLv2")로 SSLv2를 비활성화합니다.

  [2]
  ([1](#id3),[2](#id6))

  [`SSLContext`](#ssl.SSLContext "ssl.SSLContext")는 기본적으로 [`OP_NO_SSLv3`](#ssl.OP_NO_SSLv3 "ssl.OP_NO_SSLv3")으로 SSLv3을 비활성화합니다.

  [3]
  ([1](#id1),[2](#id4))

  TLS 1.3 프로토콜은 OpenSSL >= 1.1.1에서 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS")로 사용할 수 있습니다. TLS 1.3만을 위한 전용 PROTOCOL 상수는 없습니다.

  더 보기

  [`create_default_context()`](#ssl.create_default_context "ssl.create_default_context")를 사용하면 `ssl` 모듈이 주어진 목적에 맞는 보안 설정을 선택합니다.

  버전 3.6에서 변경: 컨텍스트는 안전한 기본값으로 만들어집니다. 옵션 [`OP_NO_COMPRESSION`](#ssl.OP_NO_COMPRESSION "ssl.OP_NO_COMPRESSION"), [`OP_CIPHER_SERVER_PREFERENCE`](#ssl.OP_CIPHER_SERVER_PREFERENCE "ssl.OP_CIPHER_SERVER_PREFERENCE"), [`OP_SINGLE_DH_USE`](#ssl.OP_SINGLE_DH_USE "ssl.OP_SINGLE_DH_USE"), [`OP_SINGLE_ECDH_USE`](#ssl.OP_SINGLE_ECDH_USE "ssl.OP_SINGLE_ECDH_USE"), [`OP_NO_SSLv2`](#ssl.OP_NO_SSLv2 "ssl.OP_NO_SSLv2"), [`OP_NO_SSLv3`](#ssl.OP_NO_SSLv3 "ssl.OP_NO_SSLv3")([`PROTOCOL_SSLv3`](#ssl.PROTOCOL_SSLv3 "ssl.PROTOCOL_SSLv3")은 제외)이 기본적으로 설정됩니다. 초기 암호 스위트 목록에는 `HIGH` 암호만 포함되며, `NULL` 암호와 `MD5` 암호는 없습니다.

  버전 3.10부터 폐지됨: 프로토콜 인자가 없는 [`SSLContext`](#ssl.SSLContext "ssl.SSLContext")는 폐지되었습니다. 향후 컨텍스트 클래스는 [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT")나 [`PROTOCOL_TLS_SERVER`](#ssl.PROTOCOL_TLS_SERVER "ssl.PROTOCOL_TLS_SERVER") 프로토콜을 요구하게 됩니다.

  버전 3.10에서 변경: 기본 암호 스위트에는 이제 순방향 비밀성과 보안 수준 2를 갖춘 안전한 AES와 ChaCha20 암호만 포함됩니다. 2048비트 미만의 RSA와 DH 키, 224비트 미만의 ECC 키는 금지됩니다. [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS"), [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT"), [`PROTOCOL_TLS_SERVER`](#ssl.PROTOCOL_TLS_SERVER "ssl.PROTOCOL_TLS_SERVER")는 최소 TLS 버전으로 TLS 1.2를 사용합니다.

  참고

  [`SSLContext`](#ssl.SSLContext "ssl.SSLContext")는 일단 연결에서 사용된 후에는 제한된 변경만 지원합니다. 내부 신뢰 저장소에 새 인증서를 추가하는 것은 허용되지만, 암호, 검증 설정 또는 mTLS 인증서를 변경하면 예상치 못한 동작이 생길 수 있습니다.

  참고

  [`SSLContext`](#ssl.SSLContext "ssl.SSLContext")는 여러 연결이 공유하고 사용하도록 설계되었습니다. 따라서, 연결에서 사용된 후 다시 구성되지 않는 한 스레드 안전합니다.

[`SSLContext`](#ssl.SSLContext "ssl.SSLContext") 객체에는 다음과 같은 메서드와 어트리뷰트가 있습니다:

**SSLContext.cert_store_stats()**
  로드된 X.509 인증서 수량, CA 인증서로 표시된 X.509 인증서 및 인증서 취소 목록(CRL)의 수에 대한 통계를 딕셔너리로 가져옵니다.

  하나의 CA 인증서와 다른 인증서 하나를 가진 컨텍스트 예:

  ```python
  >>> context.cert_store_stats()
  {'crl': 0, 'x509_ca': 1, 'x509': 2}
  ```

  버전 3.4에 추가.

**SSLContext.load_cert_chain(*certfile*, *keyfile=None*, *password=None*)**
  개인 키와 해당 인증서를 로드합니다. *certfile* 문자열은 인증서와 함께 인증서의 진위를 확립하는 데 필요한 임의의 수의 CA 인증서가 담긴 PEM 형식의 단일 파일에 대한 경로여야 합니다. *keyfile* 문자열이 있으면, 개인 키가 담긴 파일을 가리켜야 합니다. 그렇지 않으면 개인 키도 *certfile*에서 가져옵니다. 인증서가 *certfile*에 저장되는 방법에 대한 자세한 내용은 [인증서](#ssl-certificates)의 설명을 참조하세요.

  *password* 인자는 개인 키의 복호화를 위한 암호를 얻기 위해 호출하는 함수가 될 수 있습니다. 개인 키가 암호화되어있고 암호가 필요한 경우에만 호출됩니다. 인자 없이 호출되며, 문자열, 바이트열 또는 bytearray를 반환해야 합니다. 반환 값이 문자열이면 키를 해독하기 전에 UTF-8로 인코딩됩니다. 또는 문자열, 바이트열 또는 bytearray 값을 *password* 인자로 직접 제공할 수 있습니다. 개인 키가 암호화되지 않고 암호가 필요 없으면 무시됩니다.

  *password* 인자가 지정되지 않고 암호가 필요하면, OpenSSL의 기본 암호 프롬프트 메커니즘을 사용하여 대화식으로 사용자에게 암호를 묻습니다.

  개인 키가 인증서와 일치하지 않으면 [`SSLError`](#ssl.SSLError "ssl.SSLError")가 발생합니다.

  버전 3.3에서 변경: 새로운 선택적 인자 *password*.

**SSLContext.load_default_certs(*purpose=Purpose.SERVER_AUTH*)**
  기본 위치에서 기본 “인증 기관(certification authority, CA)” 인증서 집합을 로드합니다. 윈도우에서는 `CA`와 `ROOT` 시스템 저장소에서 CA 인증서를 로드합니다. 모든 시스템에서 [`SSLContext.set_default_verify_paths()`](#ssl.SSLContext.set_default_verify_paths "ssl.SSLContext.set_default_verify_paths")를 호출합니다. 향후 이 메서드는 다른 위치에서도 CA 인증서를 로드할 수 있습니다.

  *purpose* 플래그는 어떤 종류의 CA 인증서를 로드할지 지정합니다. 기본 설정 [`Purpose.SERVER_AUTH`](#ssl.Purpose.SERVER_AUTH "ssl.Purpose.SERVER_AUTH")는 TLS 웹 서버 인증(클라이언트 측 소켓)에 대해 플래그가 지정되고 신뢰하는 인증서를 로드합니다. [`Purpose.CLIENT_AUTH`](#ssl.Purpose.CLIENT_AUTH "ssl.Purpose.CLIENT_AUTH")는 서버 측에서 클라이언트 인증서 검증을 위한 CA 인증서를 로드합니다.

  버전 3.4에 추가.

**SSLContext.load_verify_locations(*cafile=None*, *capath=None*, *cadata=None*)**
  [`verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")가 [`CERT_NONE`](#ssl.CERT_NONE "ssl.CERT_NONE")가 아닐 때, 다른 피어의 인증서를 확인하는 데 사용되는 “인증 기관” (CA) 인증서 집합을 로드합니다. *cafile* 나 *capath* 중 적어도 하나는 지정해야 합니다.

  이 메서드는 PEM 이나 DER 형식으로 인증서 해지 목록(CRL)을 로드할 수도 있습니다. CRL을 사용하려면 [`SSLContext.verify_flags`](#ssl.SSLContext.verify_flags "ssl.SSLContext.verify_flags")를 올바르게 구성해야 합니다.

  *cafile* 문자열이 있으면 이어붙인 PEM 형식의 CA 인증서 파일 경로입니다. 이 파일에 인증서를 정렬하는 방법에 대한 자세한 내용은 [인증서](#ssl-certificates)의 논의를 참조하십시오.

  *capath* 문자열이 있으면, [OpenSSL 전용 배치](https://docs.openssl.org/master/man3/SSL_CTX_load_verify_locations/)를 따르는 PEM 형식의 여러 CA 인증서가 담긴 디렉터리에 대한 경로입니다.

  *cadata* 객체가 있으면, 하나 이상의 PEM-인코딩된 인증서의 ASCII 문자열이거나 DER-인코딩된 인증서의 [바이트열류 객체](../glossary.md#term-bytes-like-object)입니다. *capath*와 마찬가지로 PEM-인코딩된 인증서 주위에 추가한 줄은 무시되지만 적어도 하나의 인증서가 있어야 합니다.

  버전 3.4에서 변경: 새로운 선택적 인자 *cadata*

**SSLContext.get_ca_certs(*binary_form=False*)**
  로드된 “인증 기관” (CA) 인증서 목록을 가져옵니다. `binary_form` 매개 변수가 [`False`](../builtins/constants.md#False "False")면 각 리스트 항목은 [`SSLSocket.getpeercert()`](#ssl.SSLSocket.getpeercert "ssl.SSLSocket.getpeercert")의 출력과 같은 딕셔너리입니다. 그렇지 않으면, 이 메서드는 DER-인코딩된 인증서의 리스트를 반환합니다. 반환된 리스트에는 인증서가 SSL 연결이 요청하고 로드되지 않는 한 *capath*의 인증서가 포함되어 있지 않습니다.

  참고

  capath 디렉터리의 인증서는 적어도 한 번 이상 사용하지 않으면 로드되지 않습니다.

  버전 3.4에 추가.

**SSLContext.get_ciphers()**
  활성화된 사이퍼의 리스트를 가져옵니다. 리스트는 사이퍼 우선순위 순입니다. [`SSLContext.set_ciphers()`](#ssl.SSLContext.set_ciphers "ssl.SSLContext.set_ciphers")를 참조하십시오.

  예제:

  ```python
  >>> ctx = ssl.SSLContext(ssl.PROTOCOL_SSLv23)
  >>> ctx.set_ciphers('ECDHE+AESGCM:!ECDSA')
  >>> ctx.get_ciphers()
  [{'aead': True,
    'alg_bits': 256,
    'auth': 'auth-rsa',
    'description': 'ECDHE-RSA-AES256-GCM-SHA384 TLSv1.2 Kx=ECDH     Au=RSA  '
                   'Enc=AESGCM(256) Mac=AEAD',
    'digest': None,
    'id': 50380848,
    'kea': 'kx-ecdhe',
    'name': 'ECDHE-RSA-AES256-GCM-SHA384',
    'protocol': 'TLSv1.2',
    'strength_bits': 256,
    'symmetric': 'aes-256-gcm'},
   {'aead': True,
    'alg_bits': 128,
    'auth': 'auth-rsa',
    'description': 'ECDHE-RSA-AES128-GCM-SHA256 TLSv1.2 Kx=ECDH     Au=RSA  '
                   'Enc=AESGCM(128) Mac=AEAD',
    'digest': None,
    'id': 50380847,
    'kea': 'kx-ecdhe',
    'name': 'ECDHE-RSA-AES128-GCM-SHA256',
    'protocol': 'TLSv1.2',
    'strength_bits': 128,
    'symmetric': 'aes-128-gcm'}]
  ```

  버전 3.6에 추가.

**SSLContext.get_groups(*, *include_aliases=False*)**
  현재 TLS [`minimum_version`](#ssl.SSLContext.minimum_version "ssl.SSLContext.minimum_version")과 [`maximum_version`](#ssl.SSLContext.maximum_version "ssl.SSLContext.maximum_version") 값을 고려하여, 키 합의용으로 구현된 그룹의 리스트를 가져옵니다. 예를 들면:

  ```python
  >>> ctx = ssl.create_default_context()
  >>> ctx.minimum_version = ssl.TLSVersion.TLSv1_3
  >>> ctx.maximum_version = ssl.TLSVersion.TLSv1_3
  >>> ctx.get_groups()
  ['secp256r1', 'secp384r1', 'secp521r1', 'x25519', 'x448', ...]
  ```

  기본적으로, 이 메서드는 사용 가능한 그룹에 대해 선호되는 IANA 이름만 반환합니다. 그러나, `include_aliases` 매개변수를 [`True`](../builtins/constants.md#True "True")로 설정하면 이 메서드는 이전 버전의 OpenSSL에서 지원되는 ECDH 곡선 이름과 같은 관련 별칭도 반환합니다.

  버전 3.15에 추가.

**SSLContext.set_default_verify_paths()**
  OpenSSL 라이브러리를 빌드할 때 정의된 파일 시스템 경로에서 기본 “인증 기관” (CA) 인증서 집합을 로드합니다. 불행히도, 이 메서드가 성공하는지를 쉽게 알 방법이 없습니다: 인증서를 찾을 수 없어도 에러가 반환되지 않습니다. 하지만 OpenSSL 라이브러리가 운영 체제 일부로 제공되면 올바르게 구성되었을 가능성이 큽니다.

**SSLContext.set_ciphers(*ciphers*, */*)**
  TLS 1.2 이하를 사용하여 연결할 때 이 컨텍스트로 만들어진 소켓에 허용되는 암호를 설정합니다. *ciphers* 인자는 [OpenSSL 암호 목록 형식](https://docs.openssl.org/master/man1/openssl-ciphers/#cipher-list-format)의 문자열이어야 합니다. 허용되는 TLS 1.3 암호를 설정하려면 [`SSLContext.set_ciphersuites()`](#ssl.SSLContext.set_ciphersuites "ssl.SSLContext.set_ciphersuites")를 사용하세요.

  (컴파일 시간 옵션이나 다른 구성이 지정된 모든 암호의 사용을 금지하여) 암호를 선택할 수 없으면, [`SSLError`](#ssl.SSLError "ssl.SSLError")가 발생합니다.

  참고

  연결되면, SSL 소켓의 [`SSLSocket.cipher()`](#ssl.SSLSocket.cipher "ssl.SSLSocket.cipher") 메서드는 협상된 암호에 대한 세부 정보를 반환합니다.

**SSLContext.set_ciphersuites(*ciphersuites*, */*)**
  TLS 1.3을 사용하여 연결할 때 이 컨텍스트로 만들어진 소켓에 허용되는 암호를 설정합니다. *ciphersuites* 인자는 콜론으로 구분된 TLS 1.3 암호 이름의 문자열이어야 합니다. (컴파일 시간 옵션이나 다른 구성이 지정된 모든 암호의 사용을 금지하여) 암호를 선택할 수 없으면, [`SSLError`](#ssl.SSLError "ssl.SSLError")가 발생합니다.

  참고

  연결되면, SSL 소켓의 [`SSLSocket.cipher()`](#ssl.SSLSocket.cipher "ssl.SSLSocket.cipher") 메서드는 협상된 암호에 대한 세부 정보를 반환합니다.

  버전 3.15에 추가.

**SSLContext.set_groups(*groups*, */*)**
  이 컨텍스트로 만들어진 소켓의 키 합의에 허용되는 그룹을 설정합니다. [OpenSSL 그룹 목록 형식](https://docs.openssl.org/master/man3/SSL_CTX_set1_groups_list/)의 문자열이어야 합니다.

  참고

  연결되면, SSL 소켓의 [`SSLSocket.group()`](#ssl.SSLSocket.group "ssl.SSLSocket.group") 메서드는 그 연결의 키 합의에 사용된 그룹을 반환합니다.

  버전 3.15에 추가.

**SSLContext.set_client_sigalgs(*sigalgs*, */*)**
  인증서 기반 클라이언트 인증에 허용되는 서명 알고리즘을 설정합니다. [OpenSSL 클라이언트 sigalgs 목록 형식](https://docs.openssl.org/master/man3/SSL_CTX_set1_client_sigalgs_list/)의 문자열이어야 합니다.

  참고

  연결되면, SSL 소켓의 [`SSLSocket.client_sigalg()`](#ssl.SSLSocket.client_sigalg "ssl.SSLSocket.client_sigalg") 메서드는 그 연결에서 인증서 기반 클라이언트 인증을 수행하는 데 사용된 서명 알고리즘을 반환합니다.

  버전 3.15에 추가.

**SSLContext.set_server_sigalgs(*sigalgs*, */*)**
  서버가 TLS 핸드 셰이크를 완료하는 데 허용되는 서명 알고리즘을 설정합니다. [OpenSSL sigalgs 목록 형식](https://docs.openssl.org/master/man3/SSL_CTX_set1_sigalgs_list/)의 문자열이어야 합니다.

  참고

  연결되면, SSL 소켓의 [`SSLSocket.server_sigalg()`](#ssl.SSLSocket.server_sigalg "ssl.SSLSocket.server_sigalg") 메서드는 그 연결에서 서버가 TLS 핸드 셰이크를 완료하는 데 사용한 서명 알고리즘을 반환합니다.

  버전 3.15에 추가.

**SSLContext.set_alpn_protocols(*alpn_protocols*)**
  SSL/TLS 핸드 셰이크 중에 소켓이 알려야 하는 프로토콜을 지정합니다. 우선순위에 따라 정렬된 `['http/1.1', 'spdy/2']`와 같은 ASCII 문자열 리스트여야 합니다. 프로토콜 선택은 핸드 셰이크 중에 발생하며, [**RFC 7301**](https://datatracker.ietf.org/doc/html/rfc7301.html)에 따라 처리됩니다. 성공적인 핸드 셰이크가 끝나면, [`SSLSocket.selected_alpn_protocol()`](#ssl.SSLSocket.selected_alpn_protocol "ssl.SSLSocket.selected_alpn_protocol") 메서드는 합의된 프로토콜을 반환합니다.

  [`HAS_ALPN`](#ssl.HAS_ALPN "ssl.HAS_ALPN")이 `False`면, 이 메서드는 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

  버전 3.5에 추가.

**SSLContext.set_npn_protocols(*npn_protocols*)**
  SSL/TLS 핸드 셰이크 중에 소켓이 알려야 하는 프로토콜을 지정합니다. 우선순위에 따라 정렬된 `['http/1.1', 'spdy/2']`와 같은 문자열 리스트여야 합니다. 프로토콜 선택은 핸드 셰이크 중에 발생하며, [Application Layer Protocol Negotiation](https://en.wikipedia.org/wiki/Application-Layer_Protocol_Negotiation)에 따라 처리됩니다. 성공적인 핸드 셰이크가 끝나면, [`SSLSocket.selected_npn_protocol()`](#ssl.SSLSocket.selected_npn_protocol "ssl.SSLSocket.selected_npn_protocol") 메서드는 합의된 프로토콜을 반환합니다.

  [`HAS_NPN`](#ssl.HAS_NPN "ssl.HAS_NPN")이 `False`면, 이 메서드는 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

  버전 3.3에 추가.

  버전 3.10부터 폐지됨: NPN은 ALPN으로 대체되었습니다

**SSLContext.sni_callback**
  TLS 클라이언트가 서버 이름 표시를 지정할 때 SSL/TLS 서버에서 TLS 클라이언트 Hello 핸드 셰이크 메시지를 받은 후 호출될 콜백 함수를 등록합니다. 서버 이름 표시 메커니즘은 [**RFC 6066**](https://datatracker.ietf.org/doc/html/rfc6066.html) section 3 - Server Name Indication에서 지정됩니다.

  `SSLContext` 당 하나의 콜백 만 설정할 수 있습니다. *sni_callback*이 `None`으로 설정되면 콜백이 비활성화됩니다. 이 함수를 호출하면 이전에 등록된 콜백이 비활성화됩니다.

  콜백 함수는 세 개의 인자로 호출됩니다. 첫 번째는 [`ssl.SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket")이고, 두 번째는 클라이언트가 통신하려는 서버 이름을 나타내는 문자열(또는 TLS 클라이언트 Hello에 서버 이름이 없으면 [`None`](../builtins/constants.md#None "None"))이며, 세 번째 인자는 원래 [`SSLContext`](#ssl.SSLContext "ssl.SSLContext")입니다. 서버 이름 인자는 텍스트입니다. 국제화된 도메인 이름의 경우, 서버 이름은 IDN A-레이블(`"xn--pythn-mua.org"`)입니다.

  이 콜백은 일반적으로 [`ssl.SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket")의 [`SSLSocket.context`](#ssl.SSLSocket.context "ssl.SSLSocket.context") 어트리뷰트를 서버 이름과 일치하는 인증서 체인을 나타내는 [`SSLContext`](#ssl.SSLContext "ssl.SSLContext") 형의 새 객체로 변경하는 데 사용됩니다.

  콜백이 [`SSLSocket.context`](#ssl.SSLSocket.context "ssl.SSLSocket.context")에 새 컨텍스트를 대입하면, 같은 연결의 이후 ClientHello 메시지(예를 들어 TLS 1.3 HelloRetryRequest 이후)는 새 컨텍스트에 *sni_callback*이 있으면 그것으로 전달됩니다. 원래 콜백은 그 연결에 대해 다시 호출되지 않습니다.

  TLS 연결의 초기 협상 단계로 인해, [`SSLSocket.selected_alpn_protocol()`](#ssl.SSLSocket.selected_alpn_protocol "ssl.SSLSocket.selected_alpn_protocol")과 [`SSLSocket.context`](#ssl.SSLSocket.context "ssl.SSLSocket.context") 같은 제한된 메서드와 어트리뷰트만 사용할 수 있습니다. [`SSLSocket.getpeercert()`](#ssl.SSLSocket.getpeercert "ssl.SSLSocket.getpeercert"), [`SSLSocket.get_verified_chain()`](#ssl.SSLSocket.get_verified_chain "ssl.SSLSocket.get_verified_chain"), [`SSLSocket.get_unverified_chain()`](#ssl.SSLSocket.get_unverified_chain "ssl.SSLSocket.get_unverified_chain"), [`SSLSocket.cipher()`](#ssl.SSLSocket.cipher "ssl.SSLSocket.cipher"), [`SSLSocket.compression()`](#ssl.SSLSocket.compression "ssl.SSLSocket.compression") 메서드는 TLS 연결이 TLS Client Hello를 넘어 진행되었을 것을 요구하므로, 의미 있는 값을 반환하지 않으며 안전하게 호출할 수도 없습니다.

  TLS 협상을 계속하려면 *sni_callback* 함수가 `None`을 반환해야 합니다. TLS 실패가 필요하면, 상수 [`ALERT_DESCRIPTION_*`](#ssl.ALERT_DESCRIPTION_INTERNAL_ERROR "ssl.ALERT_DESCRIPTION_INTERNAL_ERROR")를 반환할 수 있습니다. 다른 반환 값은 `ALERT_DESCRIPTION_INTERNAL_ERROR`로 TLS 치명적인 에러를 발생시킵니다.

  *sni_callback* 함수에서 예외가 발생하면, TLS 연결이 치명적인 TLS 경고 메시지 [`ALERT_DESCRIPTION_HANDSHAKE_FAILURE`](#ssl.ALERT_DESCRIPTION_HANDSHAKE_FAILURE "ssl.ALERT_DESCRIPTION_HANDSHAKE_FAILURE")로 종료됩니다.

  이 메서드는 OpenSSL 라이브러리가 빌드될 때 OPENSSL_NO_TLSEXT가 정의되었으면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

  버전 3.7에 추가.

  버전 3.15에서 변경: 콜백이 새 [`SSLSocket.context`](#ssl.SSLSocket.context "ssl.SSLSocket.context")를 대입한 후, 그 연결의 이후 ClientHello 메시지는 새 컨텍스트의 *sni_callback*으로 전달됩니다.

**SSLContext.set_servername_callback(*server_name_callback*)**
  이전 버전과의 호환성을 위해 유지되는 기존 API입니다. 가능하면, 대신 [`sni_callback`](#ssl.SSLContext.sni_callback "ssl.SSLContext.sni_callback")을 사용해야 합니다. 주어진 *server_name_callback*은 *sni_callback*과 비슷하지만, 서버 호스트 이름이 IDN-인코딩된 국제화된 도메인 이름일 때 *server_name_callback*은 디코딩된 U-레이블(`"pythön.org"`)을 받습니다.

  서버 이름에 디코딩 에러가 있으면, TLS 연결은 클라이언트에 치명적인 TLS 경고 메시지 [`ALERT_DESCRIPTION_INTERNAL_ERROR`](#ssl.ALERT_DESCRIPTION_INTERNAL_ERROR "ssl.ALERT_DESCRIPTION_INTERNAL_ERROR")를 보내며 종료됩니다.

  버전 3.4에 추가.

**SSLContext.load_dh_params(*dhfile*, */*)**
  Diffie-Hellman (DH) 키 교환을 위한 키 생성 매개 변수를 로드합니다. DH 키 교환을 사용하면 계산 자원(서버와 클라이언트 모두)을 희생하여 FS(forward secrecy)를 향상합니다. *dhfile* 매개 변수는 PEM 형식의 DH 매개 변수를 포함하는 파일의 경로여야 합니다.

  이 설정은 클라이언트 소켓에는 적용되지 않습니다. [`OP_SINGLE_DH_USE`](#ssl.OP_SINGLE_DH_USE "ssl.OP_SINGLE_DH_USE") 옵션을 사용하여 보안을 더 향상할 수도 있습니다.

  버전 3.3에 추가.

**SSLContext.set_ecdh_curve(*curve_name*, */*)**
  타원 곡선(Elliptic Curve) 기반 Diffie-Hellman (ECDH) 키 교환을 위한 곡선 이름을 설정합니다. 보안성에 대한 논란의 여지는 있지만 ECDH는 일반 DH보다 상당히 빠릅니다. *curve_name* 매개 변수는 잘 알려진 타원 곡선을 설명하는 문자열이어야 합니다, 예를 들어, 널리 지원되는 곡선인 `prime256v1`.

  이 설정은 클라이언트 소켓에는 적용되지 않습니다. [`OP_SINGLE_ECDH_USE`](#ssl.OP_SINGLE_ECDH_USE "ssl.OP_SINGLE_ECDH_USE") 옵션을 사용하여 보안을 더 향상할 수도 있습니다.

  [`HAS_ECDH`](#ssl.HAS_ECDH "ssl.HAS_ECDH")가 `False`면 이 메서드를 사용할 수 없습니다.

  버전 3.3에 추가.

  더 보기

  **[SSL/TLS & Perfect Forward Secrecy](https://vincent.bernat.ch/en/blog/2011-ssl-perfect-forward-secrecy)**
    Vincent Bernat.

**SSLContext.wrap_socket(*sock*, *server_side=False*, *do_handshake_on_connect=True*, *suppress_ragged_eofs=True*, *server_hostname=None*, *session=None*)**
  기존 파이썬 소켓 *sock*을 감싸고 [`SSLContext.sslsocket_class`](#ssl.SSLContext.sslsocket_class "ssl.SSLContext.sslsocket_class")(기본값은 [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket"))의 인스턴스를 반환합니다. 반환된 SSL 소켓은 컨텍스트와 그 설정 및 인증서에 묶입니다. *sock*은 [`SOCK_STREAM`](socket.md#socket.SOCK_STREAM "socket.SOCK_STREAM") 소켓이어야 하며, 다른 소켓 유형은 지원되지 않습니다.

  매개 변수 `server_side`는 서버 측과 클라이언트 측 동작 중 어느 것이 소켓에서 필요한지를 식별하는 논릿값입니다.

  클라이언트 측 소켓의 경우, *sock*이 아직 연결되지 않았으면 하부 SSL 객체는 [`connect()`](socket.md#socket.socket.connect "socket.socket.connect")가 호출될 때 만들어집니다. 서버 측 소켓의 경우, 소켓에 원격 피어가 없으면 리스닝 소켓으로 간주하고, [`accept()`](socket.md#socket.socket.accept "socket.socket.accept") 메서드를 통해 받아들인 클라이언트 연결에 대해 서버 측 SSL 감싸기가 자동으로 수행됩니다. 이 메서드는 [`SSLError`](#ssl.SSLError "ssl.SSLError")를 발생시킬 수 있습니다.

  클라이언트 연결에서, 선택적 매개 변수 *server_hostname*는 연결하려는 서비스의 호스트 이름을 지정합니다. 이를 통해 단일 서버는 HTTP 가상 호스트와 매우 흡사하게 서로 다른 인증서로 여러 SSL 기반 서비스를 호스팅 할 수 있습니다. *server_side*가 참일 때 *server_hostname*를 지정하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  매개 변수 `do_handshake_on_connect`는 `socket.connect()`를 수행한 후 SSL 핸드 셰이크를 자동으로 수행할지, 또는 응용 프로그램이 [`SSLSocket.do_handshake()`](#ssl.SSLSocket.do_handshake "ssl.SSLSocket.do_handshake") 메서드를 호출하여 명시적으로 호출할지를 지정합니다. `SSLSocket.do_handshake()`를 명시적으로 호출하면, 핸드 셰이크에 수반되는 소켓 I/O의 블로킹 동작을 프로그램에서 제어할 수 있습니다.

  매개 변수 `suppress_ragged_eofs`는 `SSLSocket.recv()` 메서드가 연결의 다른 끝으로부터의 예기치 않은 EOF를 알리는 방법을 지정합니다. [`True`](../builtins/constants.md#True "True")(기본값)로 지정되면, 하부 소켓에서 발생한 예기치 않은 EOF 에러에 대한 응답으로 정상 EOF(빈 바이트열 객체)를 반환합니다. [`False`](../builtins/constants.md#False "False")면 예외를 호출자에게 다시 발생시킵니다.

  *session*, [`session`](#ssl.SSLSocket.session "ssl.SSLSocket.session")을 참조하십시오.

  [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket")을 다른 `SSLSocket`으로 감싸려면, [`SSLContext.wrap_bio()`](#ssl.SSLContext.wrap_bio "ssl.SSLContext.wrap_bio")를 사용하세요.

  버전 3.5에서 변경: OpenSSL에 SNI가 없더라도 항상 server_hostname을 전달할 수 있습니다.

  버전 3.6에서 변경: *session* 인자가 추가되었습니다.

  버전 3.7에서 변경: 이 메서드는 하드 코딩된 [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket") 대신 [`SSLContext.sslsocket_class`](#ssl.SSLContext.sslsocket_class "ssl.SSLContext.sslsocket_class")의 인스턴스를 반환합니다.

**SSLContext.sslsocket_class**
  [`SSLContext.wrap_socket()`](#ssl.SSLContext.wrap_socket "ssl.SSLContext.wrap_socket")의 반환형, 기본값은 [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket")입니다. `SSLSocket`의 사용자 정의 서브 클래스를 반환하기 위해 [`SSLContext`](#ssl.SSLContext "ssl.SSLContext") 인스턴스에서 이 어트리뷰트에 대입할 수 있습니다.

  버전 3.7에 추가.

**SSLContext.wrap_bio(*incoming*, *outgoing*, *server_side=False*, *server_hostname=None*, *session=None*)**
  BIO 객체 *incoming* 과 *outgoing*을 감싸고 [`SSLContext.sslobject_class`](#ssl.SSLContext.sslobject_class "ssl.SSLContext.sslobject_class")(기본값 [`SSLObject`](#ssl.SSLObject "ssl.SSLObject"))의 인스턴스를 반환합니다. SSL 루틴은 incoming BIO에서 입력 데이터를 읽고 outgoing BIO에 데이터를 씁니다.

  *server_side*, *server_hostname*, *session* 매개변수는 [`SSLContext.wrap_socket()`](#ssl.SSLContext.wrap_socket "ssl.SSLContext.wrap_socket")에서와 같은 의미이며, 같은 방식으로 유효성을 검사합니다: 특히 [`check_hostname`](#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")이 활성화되었지만 *server_hostname*이 주어지지 않으면, 피어의 인증서와 일치시킬 이름이 없으므로 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  버전 3.6에서 변경: *session* 인자가 추가되었습니다.

  버전 3.7에서 변경: 이 메서드는 하드 코딩된 [`SSLObject`](#ssl.SSLObject "ssl.SSLObject") 대신 [`SSLContext.sslobject_class`](#ssl.SSLContext.sslobject_class "ssl.SSLContext.sslobject_class")의 인스턴스를 반환합니다.

  버전 3.15에서 변경: 이제 *server_side*, *server_hostname*, *session* 매개변수의 유효성을 [`SSLContext.wrap_socket()`](#ssl.SSLContext.wrap_socket "ssl.SSLContext.wrap_socket")과 같은 방식으로 검사합니다. 이전에는 [`check_hostname`](#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")이 활성화되고 *server_hostname*이 없는 컨텍스트가 받아들여졌고, 인증서 체인은 검증했지만 피어의 아이덴티티는 전혀 검증하지 않았습니다.

**SSLContext.sslobject_class**
  [`SSLContext.wrap_bio()`](#ssl.SSLContext.wrap_bio "ssl.SSLContext.wrap_bio")의 반환형, 기본값은 [`SSLObject`](#ssl.SSLObject "ssl.SSLObject")입니다. 이 어트리뷰트는 `SSLObject`의 사용자 정의 서브 클래스를 반환하기 위해 클래스의 인스턴스에서 재정의될 수 있습니다.

  버전 3.7에 추가.

**SSLContext.session_stats()**
  이 컨텍스트가 만들었거나 관리하는 SSL 세션에 대한 통계를 가져옵니다. 각 [정보 항목](https://docs.openssl.org/1.1.1/man3/SSL_CTX_sess_number/)의 이름을 숫자 값으로 매핑하는 딕셔너리가 반환됩니다. 예를 들어, 다음은 컨텍스트가 만들어진 이후 세션 캐시의 총 적중 수와 실패 수입니다:

  ```python
  >>> stats = context.session_stats()
  >>> stats['hits'], stats['misses']
  (0, 0)
  ```

**SSLContext.check_hostname**
  [`SSLSocket.do_handshake()`](#ssl.SSLSocket.do_handshake "ssl.SSLSocket.do_handshake")에서 피어 인증서의 호스트 이름을 일치시킬지 여부. 컨텍스트의 [`verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")는 [`CERT_OPTIONAL`](#ssl.CERT_OPTIONAL "ssl.CERT_OPTIONAL")나 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")로 설정되어야 하며, 호스트 이름을 일치시키려면 *server_hostname*을 [`wrap_socket()`](#ssl.SSLContext.wrap_socket "ssl.SSLContext.wrap_socket")로 전달해야 합니다. 호스트 이름 확인을 활성화하면 `verify_mode`가 [`CERT_NONE`](#ssl.CERT_NONE "ssl.CERT_NONE")에서 `CERT_REQUIRED`로 자동 설정됩니다. 호스트 이름 검사가 활성화되어 있으면 `CERT_NONE`로 다시 설정할 수 없습니다. [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT") 프로토콜은 기본적으로 호스트 이름 확인을 활성화합니다. 다른 프로토콜의 경우, 호스트 이름 확인을 명시적으로 활성화해야 합니다.

  예제:

  ```python
  import socket, ssl

  context = ssl.SSLContext(ssl.PROTOCOL_TLSv1_2)
  context.verify_mode = ssl.CERT_REQUIRED
  context.check_hostname = True
  context.load_default_certs()

  s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
  ssl_sock = context.wrap_socket(s, server_hostname='www.verisign.com')
  ssl_sock.connect(('www.verisign.com', 443))
  ```

  버전 3.4에 추가.

  버전 3.7에서 변경: 호스트 이름 검사가 활성화되고 [`verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")가 [`CERT_NONE`](#ssl.CERT_NONE "ssl.CERT_NONE")이면 이제 `verify_mode`가 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")로 자동 변경됩니다. 이전에는 같은 작업이 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")로 실패했을 것입니다.

**SSLContext.keylog_filename**
  키 자료가 생성되거나 수신될 때마다, TLS 키를 키로그(keylog) 파일에 기록합니다. 키로그 파일은 디버깅 목적으로만 설계되었습니다. 파일 형식은 NSS에 의해 지정되었고 Wireshark과 같은 많은 트래픽 분석기에서 사용됩니다. 로그 파일은 덧붙이기 전용 모드로 열립니다. 쓰기는 스레드 간에 동기화되지만, 프로세스 간에는 동기화되지 않습니다.

  버전 3.8에 추가.

**SSLContext.maximum_version**
  지원되는 가장 높은 TLS 버전을 나타내는 [`TLSVersion`](#ssl.TLSVersion "ssl.TLSVersion") 열거형 멤버. 기본값은 [`TLSVersion.MAXIMUM_SUPPORTED`](#ssl.TLSVersion.MAXIMUM_SUPPORTED "ssl.TLSVersion.MAXIMUM_SUPPORTED")입니다. 이 어트리뷰트는 [`PROTOCOL_TLS`](#ssl.PROTOCOL_TLS "ssl.PROTOCOL_TLS"), [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT"), [`PROTOCOL_TLS_SERVER`](#ssl.PROTOCOL_TLS_SERVER "ssl.PROTOCOL_TLS_SERVER") 이외의 프로토콜에서는 읽기 전용입니다.

  어트리뷰트 [`maximum_version`](#ssl.SSLContext.maximum_version "ssl.SSLContext.maximum_version"), [`minimum_version`](#ssl.SSLContext.minimum_version "ssl.SSLContext.minimum_version"), [`SSLContext.options`](#ssl.SSLContext.options "ssl.SSLContext.options")는 모두 컨텍스트가 지원하는 SSL과 TLS 버전에 영향을 줍니다. 구현은 잘못된 조합을 막지 않습니다. 예를 들어 `options`에 [`OP_NO_TLSv1_2`](#ssl.OP_NO_TLSv1_2 "ssl.OP_NO_TLSv1_2")가 있고 `maximum_version`이 [`TLSVersion.TLSv1_2`](#ssl.TLSVersion.TLSv1_2 "ssl.TLSVersion.TLSv1_2")로 설정된 컨텍스트는 TLS 1.2 연결을 할 수 없습니다.

  버전 3.7에 추가.

**SSLContext.minimum_version**
  가장 낮은 지원 버전 또는 [`TLSVersion.MINIMUM_SUPPORTED`](#ssl.TLSVersion.MINIMUM_SUPPORTED "ssl.TLSVersion.MINIMUM_SUPPORTED")이라는 것만 제외하면 [`SSLContext.maximum_version`](#ssl.SSLContext.maximum_version "ssl.SSLContext.maximum_version")과 같습니다.

  버전 3.7에 추가.

**SSLContext.num_tickets**
  [`PROTOCOL_TLS_SERVER`](#ssl.PROTOCOL_TLS_SERVER "ssl.PROTOCOL_TLS_SERVER") 컨텍스트의 TLS 1.3 세션 티켓 수를 제어합니다. 이 설정은 TLS 1.0부터 1.2까지의 연결에는 영향을 주지 않습니다.

  버전 3.8에 추가.

**SSLContext.options**
  이 컨텍스트에서 활성화된 SSL 옵션 집합을 나타내는 정수. 기본값은 [`OP_ALL`](#ssl.OP_ALL "ssl.OP_ALL")이지만, [`OP_NO_SSLv2`](#ssl.OP_NO_SSLv2 "ssl.OP_NO_SSLv2")와 같은 다른 옵션을 함께 OR로 연결하여 지정할 수 있습니다.

  버전 3.6에서 변경: [`SSLContext.options`](#ssl.SSLContext.options "ssl.SSLContext.options")는 [`Options`](#ssl.Options "ssl.Options") 플래그를 반환합니다.:

  ```python
  >>> ssl.create_default_context().options
  <Options.OP_ALL|OP_NO_SSLv3|OP_NO_SSLv2|OP_NO_COMPRESSION: 2197947391>
  ```

  버전 3.7부터 폐지됨: 모든 `OP_NO_SSL*`과 `OP_NO_TLS*` 옵션은 파이썬 3.7부터 폐지되었습니다. 대신 [`SSLContext.minimum_version`](#ssl.SSLContext.minimum_version "ssl.SSLContext.minimum_version")과 [`SSLContext.maximum_version`](#ssl.SSLContext.maximum_version "ssl.SSLContext.maximum_version")을 사용하세요.

**SSLContext.post_handshake_auth**
  TLS 1.3 포스트 핸드 셰이크 클라이언트 인증을 사용합니다. 포스트 핸드 셰이크 인증은 기본적으로 사용되지 않으며 서버는 초기 핸드 셰이크 중에 TLS 클라이언트 인증서만 요청할 수 있습니다. 활성화되면, 서버는 핸드 셰이크 후에 언제든지 TLS 클라이언트 인증서를 요청할 수 있습니다.

  클라이언트 측 소켓에서 활성화될 때, 클라이언트는 포스트 핸드 셰이크 인증을 지원하는 서버에 신호를 보냅니다.

  서버 측 소켓에서 활성화될 때, [`SSLContext.verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")도 [`CERT_OPTIONAL`](#ssl.CERT_OPTIONAL "ssl.CERT_OPTIONAL")이나 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")로 설정해야 합니다. 실제 클라이언트 인증서 교환은 [`SSLSocket.verify_client_post_handshake()`](#ssl.SSLSocket.verify_client_post_handshake "ssl.SSLSocket.verify_client_post_handshake")가 호출되고 일부 I/O가 수행될 때까지 지연됩니다.

  버전 3.8에 추가.

**SSLContext.protocol**
  컨텍스트를 구성할 때 선택한 프로토콜 버전. 이 어트리뷰트는 읽기 전용입니다.

**SSLContext.hostname_checks_common_name**
  [`check_hostname`](#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")가 SAN(subject alternative name) 확장이 없을 때 인증서의 SCN(subject common name)을 유효성 검사하는 것으로 폴백 할지 아닐지 (기본값: 참)

  버전 3.7에 추가.

  버전 3.10에서 변경: 이 플래그는 버전 1.1.1l 이전의 OpenSSL에서는 효과가 없었습니다. 파이썬 3.8.9, 3.9.3, 3.10에는 이전 버전에 대한 해결 방법이 포함되어 있습니다.

**SSLContext.security_level**
  컨텍스트의 [보안 수준](https://docs.openssl.org/master/man3/SSL_CTX_get_security_level/)을 나타내는 정수. 이 어트리뷰트는 읽기 전용입니다.

  버전 3.10에 추가.

**SSLContext.verify_flags**
  인증서 검증 연산을 위한 플래그. [`VERIFY_CRL_CHECK_LEAF`](#ssl.VERIFY_CRL_CHECK_LEAF "ssl.VERIFY_CRL_CHECK_LEAF")와 같은 플래그를 함께 OR 연산하여 설정할 수 있습니다. 기본적으로 OpenSSL은 인증서 해지 목록(CRL)을 요구하지도 검증하지도 않습니다.

  버전 3.4에 추가.

  버전 3.6에서 변경: [`SSLContext.verify_flags`](#ssl.SSLContext.verify_flags "ssl.SSLContext.verify_flags")는 [`VerifyFlags`](#ssl.VerifyFlags "ssl.VerifyFlags") 플래그를 반환합니다.:

  ```python
  >>> ssl.create_default_context().verify_flags
  <VerifyFlags.VERIFY_X509_TRUSTED_FIRST: 32768>
  ```

**SSLContext.verify_mode**
  다른 피어의 인증서를 확인할지와 확인이 실패할 때 어떻게 해야 하는지를 나타냅니다. 이 어트리뷰트는 [`CERT_NONE`](#ssl.CERT_NONE "ssl.CERT_NONE"), [`CERT_OPTIONAL`](#ssl.CERT_OPTIONAL "ssl.CERT_OPTIONAL") 또는 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED") 중 하나여야 합니다.

  버전 3.6에서 변경: [`SSLContext.verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")는 [`VerifyMode`](#ssl.VerifyMode "ssl.VerifyMode") 열거형을 반환합니다.:

  ```python
  >>> ssl.create_default_context().verify_mode
  <VerifyMode.CERT_REQUIRED: 2>
  ```

**SSLContext.set_psk_client_callback(*callback*)**
  클라이언트 측 연결에서 TLS-PSK(사전 공유 키) 인증을 활성화합니다.

  일반적으로, 이 방법보다 인증서 기반 인증을 선호해야 합니다.

  매개변수 `callback`은 다음 서명을 가진 콜러블 객체입니다: `def callback(hint: str | None) -> tuple[str | None, bytes]`. `hint` 매개변수는 서버가 보낸 선택적 신원 힌트입니다. 반환 값은 (client-identity, psk) 형식의 튜플입니다. client-identity는 서버가 클라이언트에 해당하는 PSK를 선택하는 데 사용할 수 있는 선택적 문자열입니다. 이 문자열은 UTF-8로 인코딩했을 때 `256` 옥텟 이하여야 합니다. PSK는 사전 공유 키를 나타내는 [바이트열류 객체](../glossary.md#term-bytes-like-object)입니다. TLS 1.2 이하에서는, 연결을 거부하려면 길이가 0인 PSK를 반환하세요.

  `callback`을 [`None`](../builtins/constants.md#None "None")으로 설정하면 기존 콜백이 제거됩니다.

  참고

  TLS 1.3을 사용할 때:

  - `hint` 매개변수는 항상 [`None`](../builtins/constants.md#None "None")입니다.
  - client-identity는 비어 있지 않은 문자열이어야 합니다.
  - PSK는 서버에 제안될 뿐이며, 서버는 이를 거절하고 대신 인증서로 인증할 수 있습니다. 그 인증서는 [`verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")에 따라 검사되므로, 서버를 인증하는 데 PSK에 의존하는 클라이언트는 이를 [`CERT_NONE`](#ssl.CERT_NONE "ssl.CERT_NONE")으로 설정하지 않아야 하거나, PSK가 사용되었으면 참인 [`SSLSocket.session_reused`](#ssl.SSLSocket.session_reused "ssl.SSLSocket.session_reused")를 확인해야 합니다. PSK 핸드 셰이크는 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")를 사용할 때 CA 인증서를 로드할 필요가 없습니다.
  - 길이가 0인 PSK는 연결을 거부하지 않으며, 단지 PSK가 제안되지 않음을 뜻합니다. 콜백이 발생시킨 예외도 같은 효과를 냅니다.
  - PSK는 SHA-256 핸드 셰이크 다이제스트와 함께 사용되므로, 서버는 SHA-256을 사용하는 암호 스위트로만 이를 받아들일 수 있습니다.

  사용 예:

  ```python
  context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
  context.check_hostname = False
  context.maximum_version = ssl.TLSVersion.TLSv1_2
  context.set_ciphers('PSK')

  # A simple lambda:
  psk = bytes.fromhex('c0ffee')
  context.set_psk_client_callback(lambda hint: (None, psk))

  # A table using the hint from the server:
  psk_table = { 'ServerId_1': bytes.fromhex('c0ffee'),
                'ServerId_2': bytes.fromhex('facade')
  }
  def callback(hint):
      return 'ClientId_1', psk_table.get(hint, b'')
  context.set_psk_client_callback(callback)
  ```

  [`HAS_PSK`](#ssl.HAS_PSK "ssl.HAS_PSK")가 `False`면, 이 메서드는 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

  버전 3.13에 추가.

**SSLContext.set_psk_server_callback(*callback*, *identity_hint=None*)**
  서버 측 연결에서 TLS-PSK(사전 공유 키) 인증을 활성화합니다.

  일반적으로, 이 방법보다 인증서 기반 인증을 선호해야 합니다.

  매개변수 `callback`은 다음 서명을 가진 콜러블 객체입니다: `def callback(identity: str | None) -> bytes`. `identity` 매개변수는 클라이언트가 보낸 선택적 신원으로, 해당하는 PSK를 선택하는 데 사용할 수 있습니다. 반환 값은 사전 공유 키를 나타내는 [바이트열류 객체](../glossary.md#term-bytes-like-object)입니다. TLS 1.2 이하에서는, 연결을 거부하려면 길이가 0인 PSK를 반환하세요.

  `callback`을 [`None`](../builtins/constants.md#None "None")으로 설정하면 기존 콜백이 제거됩니다.

  매개변수 `identity_hint`는 클라이언트로 보내는 선택적 신원 힌트 문자열입니다. 이 문자열은 UTF-8로 인코딩했을 때 `256` 옥텟 이하여야 합니다.

  참고

  TLS 1.3을 사용할 때:

  - `identity_hint` 매개변수는 클라이언트로 전송되지 않습니다.
  - 길이가 0인 PSK나 콜백이 발생시킨 예외는 클라이언트의 PSK를 거절할 뿐입니다. [`load_cert_chain()`](#ssl.SSLContext.load_cert_chain "ssl.SSLContext.load_cert_chain")으로 인증서가 로드되었으면, 핸드 셰이크는 실패하는 대신 인증서 인증으로 계속되므로, 클라이언트를 인증하는 데 PSK에 의존하는 서버는 인증서를 로드하지 않아야 하거나, PSK가 사용되었으면 참인 [`SSLSocket.session_reused`](#ssl.SSLSocket.session_reused "ssl.SSLSocket.session_reused")를 확인해야 합니다.
  - PSK는 SHA-256을 사용하는 암호 스위트로만 받아들일 수 있습니다. 인증서가 로드되면, OpenSSL의 기본 TLS 1.3 암호 스위트 순서는 대신 SHA-384 스위트를 선택하므로, PSK가 일치하더라도 거절됩니다.

  사용 예:

  ```python
  context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
  context.maximum_version = ssl.TLSVersion.TLSv1_2
  context.set_ciphers('PSK')

  # A simple lambda:
  psk = bytes.fromhex('c0ffee')
  context.set_psk_server_callback(lambda identity: psk)

  # A table using the identity of the client:
  psk_table = { 'ClientId_1': bytes.fromhex('c0ffee'),
                'ClientId_2': bytes.fromhex('facade')
  }
  def callback(identity):
      return psk_table.get(identity, b'')
  context.set_psk_server_callback(callback, 'ServerId_1')
  ```

  [`HAS_PSK`](#ssl.HAS_PSK "ssl.HAS_PSK")가 `False`면, 이 메서드는 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

  버전 3.13에 추가.

## 인증서

인증서는 일반적으로 공개키/개인키 시스템 일부입니다. 이 시스템에서, 각 *주체(principal)*(시스템, 사람 또는 조직일 수 있습니다)에게는 고유한 두 부분으로 된 암호화 키가 지정됩니다. 열쇠의 한 부분은 공개(public)며, *공개키(public key)*라고 불립니다; 다른 부분은 비밀로 유지되며, *개인키(private key)*라고 합니다. 두 부분은 관련이 있습니다. 두 부분 중 하나를 사용하여 메시지를 암호화하면, 다른 부분으로 해독할 수 있고, **오직** 다른 부분으로만 해독할 수 있습니다.

인증서에는 두 주체에 대한 정보가 들어 있습니다. *주체(subject)*의 이름과 주체의 공개키가 들어 있습니다. 또한 *발행자(issuer)*라는 두 번째 주체의 진술을 포함하는데, 해당 주체(subject)는 자신이 주장하는 존재며, 실제로 공개키 또한 주체(subject)의 것이 맞는다는 내용입니다. 발행자의 진술은 발행자만이 알고 있는 발행자의 개인키로 서명됩니다. 그러나 누구든지 발행자의 공개키를 찾고 이를 사용하여 진술을 해독하고 인증서의 다른 정보와 비교함으로써 발행자의 진술을 확인할 수 있습니다. 또한, 인증서에는 유효 기간에 대한 정보가 들어 있습니다. 이것은 “notBefore”와 “notAfter”라고 하는 두 개의 필드로 표현됩니다.

파이썬에서 인증서를 사용할 때, 클라이언트나 서버는 인증서를 사용하여 자신이 누구인지 증명할 수 있습니다. 네트워크 연결의 다른 쪽은 인증서 생성을 요구받을 수도 있으며, 해당 인증서는 이러한 유효성 검사가 필요한 클라이언트나 서버를 만족하도록 유효성을 검사할 수 있습니다. 유효성 검증이 실패하면 연결 시도가 예외를 발생시키도록 설정할 수 있습니다. 유효성 검사는 하부 OpenSSL 프레임워크에 의해 자동으로 수행됩니다; 응용 프로그램은 그 메커니즘에 관심을 두지 않아도 됩니다. 그러나 응용 프로그램은 일반적으로 이 절차를 수행할 수 있도록 인증서 집합을 제공해야 합니다.

파이썬은 인증서를 포함하기 위해 파일을 사용합니다. 그들은 “PEM”([**RFC 1422**](https://datatracker.ietf.org/doc/html/rfc1422.html)를 참조하세요)으로 포맷해야 합니다. 머릿줄과 꼬리 줄로 감싼 base-64 로 인코딩된 형식입니다:

```python
-----BEGIN CERTIFICATE-----
... (certificate in base64 PEM encoding) ...
-----END CERTIFICATE-----
```

### 인증서 체인

인증서를 포함하는 파이썬 파일에는 인증서 시퀀스가 포함될 수 있는데, 때로 *인증서 체인(*certificate chain)*이라고 부릅니다. 이 체인은 클라이언트 또는 서버 “당사자” 주체에 대한 특정 인증서로 시작해야 하며, 그다음에 그 인증서의 발행자에 대한 인증서가 오고, 그다음에 *직전* 인증서 발행자에 대한 인증서가 오는 식으로 이어지다가, 결국에는 *자체 서명(self-signed)* 인증서를 얻게 되는데, 주체와 발행자가 같은 인증서로 때로 *루트 인증서*라고도 부릅니다. 인증서는 인증서 파일에 함께 이어붙여야 합니다. 예를 들어, 서버 인증서에서 서버 인증서에 서명한 인증 기관의 인증서를 거쳐 인증 기관의 인증서를 발행한 기관의 루트 인증서에 이르는 세 개의 인증서 체인이 있다고 가정합시다:

```python
-----BEGIN CERTIFICATE-----
... (certificate for your server)...
-----END CERTIFICATE-----
-----BEGIN CERTIFICATE-----
... (the certificate for the CA)...
-----END CERTIFICATE-----
-----BEGIN CERTIFICATE-----
... (the root certificate for the CA's issuer)...
-----END CERTIFICATE-----
```

### CA 인증서

연결의 반대편의 인증서의 유효성 검사가 필요하면, 신뢰할 수 있는 각 발행자의 인증서 체인으로 채워진 “CA 인증서” 파일을 제공해야 합니다. 다시 말하지만, 이 파일은 단지 이러한 체인들을 함께 이어붙인 것입니다. 유효성 검사를 위해, 파이썬은 일치하는 파일에서 찾은 첫 번째 체인을 사용합니다. 플랫폼의 인증서 파일은 [`SSLContext.load_default_certs()`](#ssl.SSLContext.load_default_certs "ssl.SSLContext.load_default_certs")를 호출하여 사용할 수 있습니다, 이는 [`create_default_context()`](#ssl.create_default_context "ssl.create_default_context")로 자동으로 수행됩니다.

### 결합한 키와 인증서

종종 개인 키는 인증서와 같은 파일에 저장됩니다. 이 경우, [`SSLContext.load_cert_chain()`](#ssl.SSLContext.load_cert_chain "ssl.SSLContext.load_cert_chain")에 `certfile` 매개변수만 전달하면 됩니다. 개인 키가 인증서와 함께 저장되면, 인증서 체인의 첫 번째 인증서 앞에 와야 합니다:

```python
-----BEGIN RSA PRIVATE KEY-----
... (private key in base64 encoding) ...
-----END RSA PRIVATE KEY-----
-----BEGIN CERTIFICATE-----
... (certificate in base64 PEM encoding) ...
-----END CERTIFICATE-----
```

### 자체 서명 인증서

SSL-암호화된 연결 서비스를 제공하는 서버를 만들려면, 해당 서비스에 대한 인증서를 얻어야 합니다. 인증 기관에서 사는 등 다양한 방법으로 적절한 인증서를 얻을 수 있습니다. 또 다른 일반적인 관행은 자체 서명 인증서를 생성하는 것입니다. 이렇게 하는 가장 간단한 방법은 OpenSSL 패키지에서 다음과 같은 방법을 사용하는 것입니다:

```python
% openssl req -new -x509 -days 365 -nodes -out cert.pem -keyout cert.pem
Generating a 1024 bit RSA private key
.......++++++
.............................++++++
writing new private key to 'cert.pem'
-----
You are about to be asked to enter information that will be incorporated
into your certificate request.
What you are about to enter is what is called a Distinguished Name or a DN.
There are quite a few fields but you can leave some blank
For some fields there will be a default value,
If you enter '.', the field will be left blank.
-----
Country Name (2 letter code) [AU]:US
State or Province Name (full name) [Some-State]:MyState
Locality Name (eg, city) []:Some City
Organization Name (eg, company) [Internet Widgits Pty Ltd]:My Organization, Inc.
Organizational Unit Name (eg, section) []:My Group
Common Name (eg, YOUR name) []:myserver.mygroup.myorganization.com
Email Address []:ops@myserver.mygroup.myorganization.com
%
```

자체 서명 인증서의 단점은 그 자신이 루트 인증서이고, 아무도 그들의 알려진(그리고 신뢰할 수 있는) 루트 인증서의 캐시에 이 인증서를 갖고 있지 않다는 것입니다.

## 예제

### SSL 지원 검사하기

파이썬 설치에 SSL 지원이 있는지를 검사하려면, 사용자 코드는 다음과 같은 관용구를 사용해야 합니다:

```python
try:
    import ssl
except ImportError:
    pass
else:
    ...  # do something that requires SSL support
```

### 클라이언트 측 연산

이 예제는 자동 인증서 확인을 포함하여 클라이언트 소켓에 대해 권장되는 보안 설정을 사용하여 SSL 컨텍스트를 만듭니다:

```python
>>> context = ssl.create_default_context()
```

보안 설정을 직접 조정하려면, 처음부터 컨텍스트를 만들 수 있습니다 (그러나 올바른 설정을 얻지 못할 수도 있습니다):

```python
>>> context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
>>> context.load_verify_locations("/etc/ssl/certs/ca-bundle.crt")
```

(이 코드 조각은 운영 체제가 모든 CA 인증서 번들을 `/etc/ssl/certs/ca-bundle.crt`에 배치한다고 가정합니다; 그렇지 않으면, 에러가 발생하고 위치를 조정해야 합니다)

[`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT") 프로토콜은 인증서 유효성 검사와 호스트 이름 확인을 위한 컨텍스트를 구성합니다. [`verify_mode`](#ssl.SSLContext.verify_mode "ssl.SSLContext.verify_mode")는 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")로 설정되고 [`check_hostname`](#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")는 `True`로 설정됩니다. 다른 모든 프로토콜은 안전하지 않은 기본값으로 SSL 컨텍스트를 만듭니다.

컨텍스트를 사용하여 서버에 연결할 때, [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")와 [`check_hostname`](#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")은 서버 인증서의 유효성을 검사합니다: 서버 인증서가 CA 인증서 중 하나를 사용하여 서명되었는지 확인하고, 서명의 정확성을 검사하고, 호스트 이름의 유효성과 아이덴티티와 같은 다른 속성을 확인합니다:

```python
>>> conn = context.wrap_socket(socket.socket(socket.AF_INET),
...                            server_hostname="www.python.org")
>>> conn.connect(("www.python.org", 443))
```

그런 다음 인증서를 가져올 수 있습니다:

```python
>>> cert = conn.getpeercert()
```

시각적인 검사는 인증서가 원하는 서비스(즉, HTTPS 호스트 `www.python.org`)를 식별함을 보여줍니다:

```python
>>> pprint.pprint(cert)
{'OCSP': ('http://ocsp.digicert.com',),
 'caIssuers': ('http://cacerts.digicert.com/DigiCertSHA2ExtendedValidationServerCA.crt',),
 'crlDistributionPoints': ('http://crl3.digicert.com/sha2-ev-server-g1.crl',
                           'http://crl4.digicert.com/sha2-ev-server-g1.crl'),
 'issuer': ((('countryName', 'US'),),
            (('organizationName', 'DigiCert Inc'),),
            (('organizationalUnitName', 'www.digicert.com'),),
            (('commonName', 'DigiCert SHA2 Extended Validation Server CA'),)),
 'notAfter': 'Sep  9 12:00:00 2016 GMT',
 'notBefore': 'Sep  5 00:00:00 2014 GMT',
 'serialNumber': '01BB6F00122B177F36CAB49CEA8B6B26',
 'subject': ((('businessCategory', 'Private Organization'),),
             (('1.3.6.1.4.1.311.60.2.1.3', 'US'),),
             (('1.3.6.1.4.1.311.60.2.1.2', 'Delaware'),),
             (('serialNumber', '3359300'),),
             (('streetAddress', '16 Allen Rd'),),
             (('postalCode', '03894-4801'),),
             (('countryName', 'US'),),
             (('stateOrProvinceName', 'NH'),),
             (('localityName', 'Wolfeboro'),),
             (('organizationName', 'Python Software Foundation'),),
             (('commonName', 'www.python.org'),)),
 'subjectAltName': (('DNS', 'www.python.org'),
                    ('DNS', 'python.org'),
                    ('DNS', 'pypi.org'),
                    ('DNS', 'docs.python.org'),
                    ('DNS', 'testpypi.org'),
                    ('DNS', 'bugs.python.org'),
                    ('DNS', 'wiki.python.org'),
                    ('DNS', 'hg.python.org'),
                    ('DNS', 'mail.python.org'),
                    ('DNS', 'packaging.python.org'),
                    ('DNS', 'pythonhosted.org'),
                    ('DNS', 'www.pythonhosted.org'),
                    ('DNS', 'test.pythonhosted.org'),
                    ('DNS', 'us.pycon.org'),
                    ('DNS', 'id.python.org')),
 'version': 3}
```

이제 SSL 채널이 설정되고 인증서가 확인되었습니다, 서버와 대화할 수 있습니다:

```python
>>> conn.sendall(b"HEAD / HTTP/1.0\r\nHost: www.python.org\r\n\r\n")
>>> pprint.pprint(conn.recv(1024).split(b"\r\n"))
[b'HTTP/1.1 200 OK',
 b'Date: Sat, 18 Oct 2014 18:27:20 GMT',
 b'Server: nginx',
 b'Content-Type: text/html; charset=utf-8',
 b'X-Frame-Options: SAMEORIGIN',
 b'Content-Length: 45679',
 b'Accept-Ranges: bytes',
 b'Via: 1.1 varnish',
 b'Age: 2188',
 b'X-Served-By: cache-lcy1134-LCY',
 b'X-Cache: HIT',
 b'X-Cache-Hits: 11',
 b'Vary: Cookie',
 b'Strict-Transport-Security: max-age=63072000; includeSubDomains',
 b'Connection: close',
 b'',
 b'']
```

아래의 [보안 고려 사항](#ssl-security)의 논의를 참조하십시오.

### 서버 측 연산

서버 연산의 경우, 일반적으로 서버 인증서와 개인 키가 각각 파일에 있어야 합니다. 먼저 클라이언트가 여러분의 신원을 확인할 수 있도록 키와 인증서가 있는 컨텍스트를 만듭니다. 그런 다음 소켓을 열고, 포트에 바인드 하고, `listen()`을 호출한 다음 클라이언트가 연결하기를 기다립니다:

```python
import socket, ssl

context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
context.load_cert_chain(certfile="mycertfile", keyfile="mykeyfile")

bindsocket = socket.socket()
bindsocket.bind(('myaddr.example.com', 10023))
bindsocket.listen(5)
```

클라이언트가 연결하면, 소켓에서 `accept()`를 호출하여 다른 쪽 끝과 연결된 새 소켓을 얻고, 컨텍스트의 [`SSLContext.wrap_socket()`](#ssl.SSLContext.wrap_socket "ssl.SSLContext.wrap_socket") 메서드를 사용하여 연결을 위한 서버 측 SSL 소켓을 만듭니다.:

```python
while True:
    newsocket, fromaddr = bindsocket.accept()
    connstream = context.wrap_socket(newsocket, server_side=True)
    try:
        deal_with_client(connstream)
    finally:
        connstream.shutdown(socket.SHUT_RDWR)
        connstream.close()
```

그런 다음 `connstream`에서 데이터를 읽고 클라이언트와 작업을 마칠 때까지 (또는 클라이언트가 마칠 때까지) 뭔가 합니다:

```python
def deal_with_client(connstream):
    data = connstream.recv(1024)
    # empty data means the client is finished with us
    while data:
        if not do_something(connstream, data):
            # we'll assume do_something returns False
            # when we're finished with client
            break
        data = connstream.recv(1024)
    # finished with client
```

그리고는 새로운 클라이언트 연결을 리스닝하는 것으로 돌아갑니다 (물론, 실제 서버는 별도의 스레드에서 각 클라이언트 연결을 처리하거나 소켓을 [비 블로킹 모드](#ssl-nonblocking)로 만들고 이벤트 루프를 사용합니다).

## 비 블로킹 소켓에 대한 참고 사항

SSL 소켓은 비 블로킹 모드에서 일반 소켓과 약간 다르게 작동합니다. 비 블로킹 소켓으로 작업할 때 주의해야 할 몇 가지 사항이 있습니다:

- 대부분 [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket") 메서드는 I/O 연산이 블록하려고 할 때 [`BlockingIOError`](../builtins/exceptions.md#BlockingIOError "BlockingIOError") 대신 [`SSLWantWriteError`](#ssl.SSLWantWriteError "ssl.SSLWantWriteError") 나 [`SSLWantReadError`](#ssl.SSLWantReadError "ssl.SSLWantReadError")를 발생시킵니다. 하부 소켓에서의 읽기 연산이 필요하면 `SSLWantReadError`가 발생하고, 하부 소켓에서의 쓰기 연산이 필요하면 `SSLWantWriteError`가 발생합니다. SSL 소켓에 대한 *쓰기* 시도는 우선 하부 소켓에서 *읽기*가 필요할 수 있으며, SSL 소켓에서 *읽기*를 시도하면 하부 소켓에서 선행 *쓰기*가 필요할 수 있습니다.

  버전 3.5에서 변경: 이전 파이썬 버전에서는, `SSLSocket.send()` 메서드가 [`SSLWantWriteError`](#ssl.SSLWantWriteError "ssl.SSLWantWriteError") 나 [`SSLWantReadError`](#ssl.SSLWantReadError "ssl.SSLWantReadError")를 발생시키는 대신 0을 반환했습니다.
- [`select()`](select.md#select.select "select.select")를 호출하면 OS-수준 소켓을 읽을 수 있음을 (또는 쓸 수 있음을) 알려줄 수 있습니다만, 이것이 상위 SSL 계층에 충분한 데이터가 있음을 의미하지는 않습니다. 예를 들어, SSL 프레임의 일부만 도착했을 수 있습니다. 따라서, `SSLSocket.recv()` 와 `SSLSocket.send()` 실패를 처리할 준비가 되어 있어야 하며, `select()`를 다시 호출한 후 재시도해야 합니다.
- 반대로, SSL 계층에는 자체 프레임이 있으므로, SSL 소켓에는 [`select()`](select.md#select.select "select.select")가 인식하지 못하더라도 읽을 수 있는 데이터가 있을 수 있습니다. 따라서, 먼저 `SSLSocket.recv()`를 호출하여 잠재적으로 사용 가능한 모든 데이터를 꺼낸 다음, 여전히 필요할 때만 `select()` 호출에 블록해야 합니다.

  (물론, [`poll()`](select.md#select.poll "select.poll") 이나 [`selectors`](selectors.md#module-selectors "selectors: High-level I/O multiplexing.") 모듈에 있는 것과 같은 다른 프리미티브를 사용할 때도 비슷한 조항이 적용됩니다)
- SSL 핸드 셰이크 자체는 비 블로킹입니다: [`SSLSocket.do_handshake()`](#ssl.SSLSocket.do_handshake "ssl.SSLSocket.do_handshake") 메서드는 성공적으로 반환될 때까지 재시도해야 합니다. 다음은 [`select()`](select.md#select.select "select.select")를 사용하여 소켓의 준비 상태를 기다리는 개요입니다:

  ```python
  while True:
      try:
          sock.do_handshake()
          break
      except ssl.SSLWantReadError:
          select.select([sock], [], [])
      except ssl.SSLWantWriteError:
          select.select([], [sock], [])
  ```

더 보기

[`asyncio`](asyncio.md#module-asyncio "asyncio: Asynchronous I/O.") 모듈은 [비 블로킹 SSL 소켓](#ssl-nonblocking)을 지원하고 더 고수준의 [스트림 API](asyncio-stream.md#asyncio-streams)를 제공합니다. [`selectors`](selectors.md#module-selectors "selectors: High-level I/O multiplexing.") 모듈을 사용하여 이벤트를 폴링하고 [`SSLWantWriteError`](#ssl.SSLWantWriteError "ssl.SSLWantWriteError"), [`SSLWantReadError`](#ssl.SSLWantReadError "ssl.SSLWantReadError"), [`BlockingIOError`](../builtins/exceptions.md#BlockingIOError "BlockingIOError") 예외를 처리합니다. SSL 핸드 셰이크도 비동기적으로 실행합니다.

## 메모리 BIO 지원

버전 3.5에 추가.

SSL 모듈이 파이썬 2.6에서 소개된 이래로, [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket") 클래스는 관련성이 있지만, 별개의 두 기능 영역을 제공했습니다:

- SSL 프로토콜 처리
- 네트워크 IO

네트워크 IO API는 [`socket.socket`](socket.md#socket.socket "socket.socket")가 제공하는 것과 같으며, [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket")는 그 것을 상속합니다. 이렇게해서 SSL 소켓을 일반 소켓의 드롭 인 대체품으로 사용할 수 있으므로, 기존 응용 프로그램에 SSL 지원을 쉽게 추가 할 수 있습니다.

SSL 프로토콜 처리와 네트워크 IO의 결합은 일반적으로 잘 작동하지만, 그렇지 않은 경우도 있습니다. [`socket.socket`](socket.md#socket.socket "socket.socket") 과 내부 OpenSSL 소켓 IO 루틴이 가정하는 “파일 기술자에 대한 select/poll” (준비 상태 기반) 모델과 다른 IO 멀티플렉싱 모델을 사용하려는 비동기 IO 프레임워크가 그 예입니다. 이것은 주로 이 모델이 효율적이지 않은 윈도우와 같은 플랫폼과 관련이 있습니다. 이를 위해, [`SSLObject`](#ssl.SSLObject "ssl.SSLObject")라는 [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket")의 축소된 범위 변형이 제공됩니다.

**class ssl.SSLObject**
  네트워크 IO 메서드를 포함하지 않는 SSL 프로토콜 인스턴스를 나타내는 [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket")의 축소 범위 변형입니다. 이 클래스는 일반적으로 메모리 버퍼를 통해 SSL 용 비동기 IO를 구현하려는 프레임워크 작성자가 사용합니다.

  이 클래스는 OpenSSL에 의해 구현된 저수준 SSL 객체 위에 인터페이스를 구현합니다. 이 객체는 SSL 연결의 상태를 캡처하지만, 네트워크 IO 자체를 제공하지는 않습니다. IO는 OpenSSL의 IO 추상화 계층인 별도의 “BIO” 객체를 통해 수행되어야 합니다.

  이 클래스에는 공개된 생성자가 없습니다. [`SSLObject`](#ssl.SSLObject "ssl.SSLObject") 인스턴스는 [`wrap_bio()`](#ssl.SSLContext.wrap_bio "ssl.SSLContext.wrap_bio") 메서드를 사용해서 만들어야 합니다. 이 메서드는 `SSLObject` 인스턴스를 생성하고 BIO 쌍에 연결합니다. *incoming* BIO는 파이썬에서 SSL 프로토콜 인스턴스로 데이터를 전달하는 데 사용되는 반면, *outgoing* BIO는 반대 방향으로 데이터를 전달하는 데 사용됩니다.

  다음 메서드를 사용할 수 있습니다:

  - [`context`](#ssl.SSLSocket.context "ssl.SSLSocket.context")
  - [`server_side`](#ssl.SSLSocket.server_side "ssl.SSLSocket.server_side")
  - [`server_hostname`](#ssl.SSLSocket.server_hostname "ssl.SSLSocket.server_hostname")
  - [`session`](#ssl.SSLSocket.session "ssl.SSLSocket.session")
  - [`session_reused`](#ssl.SSLSocket.session_reused "ssl.SSLSocket.session_reused")
  - [`read()`](#ssl.SSLSocket.read "ssl.SSLSocket.read")
  - [`write()`](#ssl.SSLSocket.write "ssl.SSLSocket.write")
  - [`getpeercert()`](#ssl.SSLSocket.getpeercert "ssl.SSLSocket.getpeercert")
  - [`get_verified_chain()`](#ssl.SSLSocket.get_verified_chain "ssl.SSLSocket.get_verified_chain")
  - [`get_unverified_chain()`](#ssl.SSLSocket.get_unverified_chain "ssl.SSLSocket.get_unverified_chain")
  - [`selected_alpn_protocol()`](#ssl.SSLSocket.selected_alpn_protocol "ssl.SSLSocket.selected_alpn_protocol")
  - [`selected_npn_protocol()`](#ssl.SSLSocket.selected_npn_protocol "ssl.SSLSocket.selected_npn_protocol")
  - [`cipher()`](#ssl.SSLSocket.cipher "ssl.SSLSocket.cipher")
  - [`shared_ciphers()`](#ssl.SSLSocket.shared_ciphers "ssl.SSLSocket.shared_ciphers")
  - [`compression()`](#ssl.SSLSocket.compression "ssl.SSLSocket.compression")
  - [`pending()`](#ssl.SSLSocket.pending "ssl.SSLSocket.pending")
  - [`do_handshake()`](#ssl.SSLSocket.do_handshake "ssl.SSLSocket.do_handshake")
  - [`verify_client_post_handshake()`](#ssl.SSLSocket.verify_client_post_handshake "ssl.SSLSocket.verify_client_post_handshake")
  - [`unwrap()`](#ssl.SSLSocket.unwrap "ssl.SSLSocket.unwrap")
  - [`get_channel_binding()`](#ssl.SSLSocket.get_channel_binding "ssl.SSLSocket.get_channel_binding")
  - [`version()`](#ssl.SSLSocket.version "ssl.SSLSocket.version")

  [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket")와 비교할 때, 이 객체에는 다음과 같은 기능이 없습니다:

  - 모든 형태의 네트워크 IO. `read()`와 `write()`는 하부 [`MemoryBIO`](#ssl.MemoryBIO "ssl.MemoryBIO") 버퍼에만 읽고 씁니다.
  - *do_handshake_on_connect* 기작이 없습니다. 핸드 셰이크를 시작하려면 항상 [`do_handshake()`](#ssl.SSLSocket.do_handshake "ssl.SSLSocket.do_handshake")를 수동으로 호출해야 합니다.
  - *suppress_ragged_eofs*는 처리되지 않습니다. 프로토콜을 위반하는 모든 파일 끝(end-of-file) 조건은 [`SSLEOFError`](#ssl.SSLEOFError "ssl.SSLEOFError") 예외를 통해 보고됩니다.
  - 메서드 [`unwrap()`](#ssl.SSLSocket.unwrap "ssl.SSLSocket.unwrap") 호출은 하부 소켓을 반환하는 SSL 소켓과 달리 아무것도 반환하지 않습니다.
  - [`SSLContext.set_servername_callback()`](#ssl.SSLContext.set_servername_callback "ssl.SSLContext.set_servername_callback")에 전달된 *server_name_callback* 콜백은 첫 번째 매개 변수로 [`SSLSocket`](#ssl.SSLSocket "ssl.SSLSocket") 인스턴스 대신 [`SSLObject`](#ssl.SSLObject "ssl.SSLObject") 인스턴스를 받습니다.

  [`SSLObject`](#ssl.SSLObject "ssl.SSLObject") 사용과 관련된 몇 가지 참고 사항:

  - [`SSLObject`](#ssl.SSLObject "ssl.SSLObject")의 모든 IO는 [비 블로킹](#ssl-nonblocking)입니다. 이것은 예를 들어 [`read()`](#ssl.SSLSocket.read "ssl.SSLSocket.read")는 incoming BIO에 있는 것보다 많은 데이터가 필요하면 [`SSLWantReadError`](#ssl.SSLWantReadError "ssl.SSLWantReadError")를 발생시킨다는 것을 의미합니다.

  버전 3.7에서 변경: [`SSLObject`](#ssl.SSLObject "ssl.SSLObject") 인스턴스는 [`wrap_bio()`](#ssl.SSLContext.wrap_bio "ssl.SSLContext.wrap_bio")로 만들어야 합니다. 이전 버전에서는 인스턴스를 직접 만들 수 있었습니다. 이것은 문서화되거나 공식적으로 지원된 적이 없습니다.

SSLObject는 메모리 버퍼를 사용하여 바깥세상과 통신합니다. [`MemoryBIO`](#ssl.MemoryBIO "ssl.MemoryBIO") 클래스는 이 목적으로 사용할 수 있는 메모리 버퍼를 제공합니다. OpenSSL 메모리 BIO (Basic IO) 객체를 감쌉니다:

**class ssl.MemoryBIO**
  파이썬과 SSL 프로토콜 인스턴스 간에 데이터를 전달하는 데 사용할 수 있는 메모리 버퍼.

  **pending**
    현재 메모리 버퍼에 있는 바이트의 수를 반환합니다.

  **eof**
    메모리 BIO가 현재 EOF(end-of-file) 위치에 있는지를 나타내는 논릿값입니다.

  **read(*n=-1*, */*)**
    메모리 버퍼에서 최대 *n* 바이트를 읽습니다. *n*이 지정되지 않았거나 음수면, 모든 바이트가 반환됩니다.

  **write(*buf*, */*)**
    *buf*의 바이트를 메모리 BIO에 씁니다. *buf* 인자는 버퍼 프로토콜을 지원하는 객체여야 합니다.

    반환 값은 기록된 바이트 수인데, 항상 *buf*의 길이와 같습니다.

  **write_eof()**
    EOF 마커를 메모리 BIO에 씁니다. 이 메서드가 호출된 후, [`write()`](#ssl.MemoryBIO.write "ssl.MemoryBIO.write")를 호출하는 것은 불법입니다. [`eof`](#ssl.MemoryBIO.eof "ssl.MemoryBIO.eof") 어트리뷰트는 현재 버퍼에 있는 모든 데이터를 읽은 후에 참이 됩니다.

## SSL 세션

버전 3.6에 추가.

**class ssl.SSLSession**
  [`session`](#ssl.SSLSocket.session "ssl.SSLSocket.session")에서 사용되는 세션 객체.

  **id**

  **time**

  **timeout**

  **ticket_lifetime_hint**

  **has_ticket**

## 보안 고려 사항

### 가장 좋은 기본값

**클라이언트**의 경우, 보안 정책에 대한 특별한 요구 사항이 없으면, [`create_default_context()`](#ssl.create_default_context "ssl.create_default_context") 함수를 사용하여 SSL 컨텍스트를 만드는 것이 좋습니다. 시스템의 신뢰할 수 있는 CA 인증서를 로드하고, 인증서 유효성 검사와 호스트 이름 검사를 활성화하고, 합리적으로 안전한 프로토콜과 사이퍼 설정을 선택합니다.

예를 들어, 다음은 [`smtplib.SMTP`](smtplib.md#smtplib.SMTP "smtplib.SMTP") 클래스를 사용하여 SMTP 서버에 대한 신뢰할 수 있고 안전한 연결을 만드는 방법입니다:

```python
>>> import ssl, smtplib
>>> smtp = smtplib.SMTP("mail.python.org", port=587)
>>> context = ssl.create_default_context()
>>> smtp.starttls(context=context)
(220, b'2.0.0 Ready to start TLS')
```

연결에 클라이언트 인증서가 필요하면, [`SSLContext.load_cert_chain()`](#ssl.SSLContext.load_cert_chain "ssl.SSLContext.load_cert_chain")으로 추가할 수 있습니다.

대조적으로, [`SSLContext`](#ssl.SSLContext "ssl.SSLContext") 생성자를 직접 호출하여 SSL 컨텍스트를 만들면, 기본적으로 인증서 유효성 검사나 호스트 이름 확인이 활성화되지 않습니다. 그렇게 하면, 아래 단락을 읽고 적절한 보안 수준을 달성하십시오.

### 수동 설정

#### 인증서 확인

[`SSLContext`](#ssl.SSLContext "ssl.SSLContext") 생성자를 직접 호출하면, [`CERT_NONE`](#ssl.CERT_NONE "ssl.CERT_NONE")이 기본값입니다. 이는 상대 피어를 인증하지 않으므로 안전하지 않을 수 있으며, 특히 대화하고 있는 서버의 진위를 보장하고 싶은 경우가 대부분인 클라이언트 모드에서 그렇습니다. 따라서, 클라이언트 모드에서는 [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")를 사용하는 것이 매우 권장됩니다. 그러나, 그 자체로는 충분하지 않습니다. [`SSLSocket.getpeercert()`](#ssl.SSLSocket.getpeercert "ssl.SSLSocket.getpeercert")를 호출하여 얻을 수 있는 서버 인증서가 원하는 서비스와 일치하는지도 확인해야 합니다. 많은 프로토콜과 응용 프로그램에서, 서비스는 호스트 이름으로 식별할 수 있습니다. 이 일반적인 검사는 [`SSLContext.check_hostname`](#ssl.SSLContext.check_hostname "ssl.SSLContext.check_hostname")이 활성화되면 자동으로 수행됩니다.

버전 3.7에서 변경: 호스트 이름 일치는 이제 OpenSSL이 수행합니다. 파이썬은 더는 `match_hostname()`을 사용하지 않습니다.

서버 모드에서, (고수준 인증 메커니즘을 사용하는 대신) SSL 계층을 사용하여 클라이언트를 인증하려면, [`CERT_REQUIRED`](#ssl.CERT_REQUIRED "ssl.CERT_REQUIRED")를 지정하고 클라이언트 인증서도 비슷하게 확인해야 합니다.

#### 프로토콜 버전

SSL 버전 2와 3은 안전하지 않은 것으로 간주하므로 사용하기에 위험합니다. 클라이언트와 서버 간에 최대한의 호환성을 원하면 프로토콜 버전으로 [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT") 나 [`PROTOCOL_TLS_SERVER`](#ssl.PROTOCOL_TLS_SERVER "ssl.PROTOCOL_TLS_SERVER")를 사용하는 것이 좋습니다. SSLv2 및 SSLv3은 기본적으로 비활성화되어 있습니다.

```python
>>> client_context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
>>> client_context.minimum_version = ssl.TLSVersion.TLSv1_2
>>> client_context.maximum_version = ssl.TLSVersion.TLSv1_3
```

위에서 만든 SSL 클라이언트 컨텍스트는 서버에 대한 TLSv1.2와 (시스템이 지원하면) TLSv1.3 연결만 허용합니다. [`PROTOCOL_TLS_CLIENT`](#ssl.PROTOCOL_TLS_CLIENT "ssl.PROTOCOL_TLS_CLIENT")는 기본적으로 인증서 유효성 검사와 호스트 이름 확인을 의미합니다. 인증서를 컨텍스트에 로드해야 합니다.

#### 사이퍼 선택

고급 보안 요구 사항이 있다면, [`SSLContext.set_ciphers()`](#ssl.SSLContext.set_ciphers "ssl.SSLContext.set_ciphers") 메서드를 통해 SSL 세션을 협상할 때 활성화되는 암호를 세밀하게 조정할 수 있습니다. 파이썬 3.2.3부터, ssl 모듈은 기본적으로 특정 약한 암호를 비활성화하지만, 암호 선택을 더 제한하고 싶을 수 있습니다. [암호 목록 형식](https://docs.openssl.org/1.1.1/man1/ciphers/#cipher-list-format)에 대한 OpenSSL 설명서를 반드시 읽으세요. 주어진 암호 목록으로 어떤 암호가 활성화되는지 확인하려면, [`SSLContext.get_ciphers()`](#ssl.SSLContext.get_ciphers "ssl.SSLContext.get_ciphers")나 시스템의 `openssl ciphers` 명령을 사용하세요.

### 다중 프로세싱

(예를 들어 [`multiprocessing`](multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.")이나 [`concurrent.futures`](concurrent.futures.md#module-concurrent.futures "concurrent.futures: Execute computations concurrently using threads or processes.") 모듈을 사용하는) 다중 프로세스 응용 프로그램의 일부로 이 모듈을 사용한다면, OpenSSL의 내부 난수 생성기가 포크된 프로세스를 제대로 처리하지 못한다는 점에 유의하세요. 응용 프로그램이 [`os.fork()`](os.md#os.fork "os.fork")와 함께 SSL 기능을 사용한다면 부모 프로세스의 PRNG 상태를 변경해야 합니다. [`RAND_add()`](#ssl.RAND_add "ssl.RAND_add")나 [`RAND_bytes()`](#ssl.RAND_bytes "ssl.RAND_bytes")를 한 번 성공적으로 호출하는 것으로 충분합니다.

## TLS 1.3

버전 3.7에 추가.

TLS 1.3 프로토콜은 이전 버전의 TLS/SSL과 약간 다르게 동작합니다. 일부 새로운 TLS 1.3 기능은 아직 사용할 수 없습니다.

- TLS 1.3은 겹치지 않는 별도의 암호 스위트 집합을 사용합니다. 모든 AES-GCM과 ChaCha20 암호 스위트는 기본적으로 활성화됩니다. 어떤 TLS 1.3 암호를 허용할지 제한하려면, 이전 TLS 버전의 암호에만 영향을 주는 [`SSLContext.set_ciphers()`](#ssl.SSLContext.set_ciphers "ssl.SSLContext.set_ciphers") 대신 [`SSLContext.set_ciphersuites()`](#ssl.SSLContext.set_ciphersuites "ssl.SSLContext.set_ciphersuites") 메서드를 호출해야 합니다. [`SSLContext.get_ciphers()`](#ssl.SSLContext.get_ciphers "ssl.SSLContext.get_ciphers") 메서드는 TLS 1.3과 이전 버전 모두의 암호에 대한 정보를 반환하고, 메서드 [`SSLSocket.cipher()`](#ssl.SSLSocket.cipher "ssl.SSLSocket.cipher")는 연결이 이루어진 후 TLS 1.3과 이전 버전 모두에 대해 협상된 암호에 대한 정보를 반환합니다.
- 세션 티켓은 더는 초기 핸드 셰이크의 일부로 전송되지 않고 다르게 처리됩니다. [`SSLSocket.session`](#ssl.SSLSocket.session "ssl.SSLSocket.session") 과 [`SSLSession`](#ssl.SSLSession "ssl.SSLSession")은 TLS 1.3과 호환되지 않습니다.
- 클라이언트 측 인증서도 더는 초기 핸드 셰이크 중에 검증되지 않습니다. 서버는 언제든지 인증서를 요청할 수 있습니다. 클라이언트는 서버와 응용 프로그램 데이터를 주고받는 동안 인증서 요청을 처리합니다.
- 조기 데이터, 지연된 TLS 클라이언트 인증서 요청, 키 재설정과 같은 TLS 1.3 기능은 아직 지원되지 않습니다.

더 보기

**[`socket.socket`](socket.md#socket.socket "socket.socket") 클래스**
  하부 [`socket`](socket.md#module-socket "socket: Low-level networking interface.") 클래스의 설명서

**[SSL/TLS Strong Encryption: An Introduction](https://httpd.apache.org/docs/trunk/en/ssl/ssl_intro.html)**
  Apache HTTP 서버 설명서의 개요

**[RFC 1422: Privacy Enhancement for Internet Electronic Mail: Part II: Certificate-Based Key Management](https://datatracker.ietf.org/doc/html/rfc1422.html)**
  Steve Kent

**[RFC 4086: Randomness Requirements for Security](https://datatracker.ietf.org/doc/html/rfc4086.html)**
  Donald E. Eastlake, Jeffrey I. Schiller, Steve Crocker

**[RFC 5280: Internet X.509 Public Key Infrastructure Certificate and Certificate Revocation List (CRL) Profile](https://datatracker.ietf.org/doc/html/rfc5280.html)**
  David Cooper 외.

**[RFC 5246: The Transport Layer Security (TLS) Protocol Version 1.2](https://datatracker.ietf.org/doc/html/rfc5246.html)**
  Tim Dierks와 Eric Rescorla.

**[RFC 6066: Transport Layer Security (TLS) Extensions](https://datatracker.ietf.org/doc/html/rfc6066.html)**
  Donald E. Eastlake

**[IANA TLS: Transport Layer Security (TLS) Parameters](https://www.iana.org/assignments/tls-parameters/tls-parameters.xml)**
  IANA

**[RFC 7525: Recommendations for Secure Use of Transport Layer Security (TLS) and Datagram Transport Layer Security (DTLS)](https://datatracker.ietf.org/doc/html/rfc7525.html)**
  IETF

**[모질라의 서버 측 TLS 추천](https://wiki.mozilla.org/Security/Server_Side_TLS)**
  Mozilla
