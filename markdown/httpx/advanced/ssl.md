<!-- 원문: https://www.python-httpx.org/advanced/ssl/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

HTTPS로 요청을 보낼 때 HTTPX는 요청한 호스트의 신원을 검증해야 합니다. 이를 위해 신뢰할 수 있는 인증 기관(CA)이 제공하는 SSL 인증서 번들(CA 번들이라고도 함)을 사용합니다.

### 검증 활성화 및 비활성화

기본적으로 httpx는 HTTPS 연결을 검증하고, 유효하지 않은 SSL의 경우 에러를 발생시킵니다...

```pycon
>>> httpx.get("https://expired.badssl.com/")
httpx.ConnectError: [SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: certificate has expired (_ssl.c:997)
```

SSL 검증을 완전히 비활성화하여 안전하지 않은 요청을 허용할 수 있습니다...

```pycon
>>> httpx.get("https://expired.badssl.com/", verify=False)
<Response [200 OK]>
```

### 클라이언트 인스턴스 설정하기

`Client()` 인스턴스를 사용하는 경우 클라이언트를 인스턴스화할 때 `verify=<...>` 설정을 전달해야 합니다.

기본적으로 SSL 검증에는 [certifi CA 번들](https://certifiio.readthedocs.io/en/latest/)이 사용됩니다.

더 복잡한 설정에는 [SSL 컨텍스트](https://docs.python.org/3/library/ssl.html) 인스턴스를 전달할 수 있습니다...

```python
import certifi
import httpx
import ssl

# This SSL context is equivalent to the default `verify=True`.
ctx = ssl.create_default_context(cafile=certifi.where())
client = httpx.Client(verify=ctx)
```

[`truststore` 패키지](https://truststore.readthedocs.io/)를 사용하여 시스템 인증서 저장소 지원하기...

```python
import ssl
import truststore
import httpx

# Use system certificate stores.
ctx = truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
client = httpx.Client(verify=ctx)
```

[표준 SSL 컨텍스트 API](https://docs.python.org/3/library/ssl.html)를 사용하여 대체 인증서 검증 저장소 로드하기...

```python
import httpx
import ssl

# Use an explicitly configured certificate store.
ctx = ssl.create_default_context(cafile="path/to/certs.pem")  # Either cafile or capath.
client = httpx.Client(verify=ctx)
```

### 클라이언트 측 인증서

클라이언트 측 인증서를 사용하면 원격 서버가 클라이언트를 검증할 수 있습니다. 주로 비공개 조직 내에서 원격 서버로 보내는 요청을 인증하는 데 사용됩니다.

[`.load_cert_chain()`](https://docs.python.org/3/library/ssl.html#ssl.SSLContext.load_cert_chain) API를 사용하여 클라이언트 측 인증서를 지정할 수 있습니다...

```python
ctx = ssl.create_default_context()
ctx.load_cert_chain(certfile="path/to/client.pem")  # Optionally also keyfile or password.
client = httpx.Client(verify=ctx)
```

### `SSL_CERT_FILE`과 `SSL_CERT_DIR` 사용하기

`httpx`는 기본적으로 `SSL_CERT_FILE`과 `SSL_CERT_DIR` 환경 변수를 따릅니다. 자세한 내용은 [환경 변수 페이지의 해당 섹션](../environment_variables.md#ssl_cert_file)을 참조하세요.

### 로컬 서버로 HTTPS 요청 보내기

`localhost`에서 실행 중인 개발 서버 같은 로컬 서버로 요청을 보낼 때는 일반적으로 암호화되지 않은 HTTP 연결을 사용합니다.

HTTPS 전용 서비스를 테스트하는 경우처럼 로컬 서버에 HTTPS로 연결해야 한다면 자체 인증서를 만들어 사용해야 합니다. 한 가지 방법은 다음과 같습니다...

1. [trustme](https://github.com/python-trio/trustme)를 사용하여 서버 키/인증서 파일 쌍과 클라이언트 인증서 파일을 생성합니다.
2. 로컬 서버를 시작할 때 서버 키/인증서 파일을 전달합니다. (방법은 사용하는 웹 서버에 따라 다릅니다. 예를 들어, [Uvicorn](https://www.uvicorn.org)은 `--ssl-keyfile`과 `--ssl-certfile` 옵션을 제공합니다.)
3. `client.pem`에 저장된 인증서를 사용하도록 `httpx`를 설정합니다.

```python
ctx = ssl.create_default_context(cafile="client.pem")
client = httpx.Client(verify=ctx)
```
