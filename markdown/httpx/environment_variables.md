<!-- 원문: https://www.python-httpx.org/environment_variables/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 환경 변수

HTTPX 라이브러리는 환경 변수를 통해 설정할 수 있습니다.
환경 변수는 기본적으로 사용됩니다. 환경 변수를 무시하려면 `trust_env`를 `False`로 설정해야 합니다. `trust_env`를 설정하여 환경 변수를 비활성화하는 방법은 두 가지입니다:

* 클라이언트에서 `httpx.Client(trust_env=False)`를 통해.
* 최상위 API 사용 시, 예: `httpx.get("<url>", trust_env=False)`.

다음은 HTTPX가 인식하는 환경 변수와 그 기능의 목록입니다:

## 프록시

아래에 설명된 환경 변수는 다음을 포함한 다양한 HTTP 도구에서 관례로 사용됩니다:

* [cURL](https://github.com/curl/curl/blob/master/docs/MANUAL.md#environment-variables)
* [requests](https://github.com/psf/requests/blob/master/docs/user/advanced.rst#proxies)

HTTPX에서 프록시를 사용하는 방법에 대한 자세한 내용은 [HTTP 프록시](advanced/proxies.md#http-proxying)를 참조하세요.

### `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`

유효한 값: 프록시의 URL

`HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`는 각각 `http`, `https`, 모든 요청에 사용할 프록시를 설정합니다.

```bash
export HTTP_PROXY=http://my-external-proxy.com:1234

# This request will be sent through the proxy
python -c "import httpx; httpx.get('http://example.com')"

# This request will be sent directly, as we set `trust_env=False`
python -c "import httpx; httpx.get('http://example.com', trust_env=False)"

```

### `NO_PROXY`

유효한 값: 쉼표로 구분된 호스트 이름/URL 목록

`NO_PROXY`는 특정 URL에 대해 프록시를 비활성화합니다

```bash
export HTTP_PROXY=http://my-external-proxy.com:1234
export NO_PROXY=http://127.0.0.1,python-httpx.org

# As in the previous example, this request will be sent through the proxy
python -c "import httpx; httpx.get('http://example.com')"

# These requests will be sent directly, bypassing the proxy
python -c "import httpx; httpx.get('http://127.0.0.1:5000/my-api')"
python -c "import httpx; httpx.get('https://www.python-httpx.org')"
```

## `SSL_CERT_FILE`

유효한 값: 파일 이름

이 환경 변수가 설정되면 HTTPX는 기본 위치 대신
지정된 파일에서 CA 인증서를
로드합니다.

예제:

```console
SSL_CERT_FILE=/path/to/ca-certs/ca-bundle.crt python -c "import httpx; httpx.get('https://example.com')"
```

## `SSL_CERT_DIR`

유효한 값: [OpenSSL 고유 레이아웃](https://www.openssl.org/docs/manmaster/man3/SSL_CTX_load_verify_locations.html)을 따르는 디렉터리.

이 환경 변수가 설정되어 있고 디렉터리가 [OpenSSL 고유 레이아웃](https://www.openssl.org/docs/manmaster/man3/SSL_CTX_load_verify_locations.html)을 따르면(즉, `c_rehash`를 실행했다면) HTTPX는 기본 위치 대신 이 디렉터리에서 CA 인증서를 로드합니다.

예제:

```console
SSL_CERT_DIR=/path/to/ca-certs/ python -c "import httpx; httpx.get('https://example.com')"
```
