<!-- 원문: https://fastapi.tiangolo.com/reference/middleware/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 미들웨어

Starlette가 직접 제공하는 여러 미들웨어를 사용할 수 있습니다.

자세한 내용은 [미들웨어에 관한 FastAPI 문서](https://fastapi.tiangolo.com/advanced/middleware/)를 참고하세요.

<a id="starlette.middleware.cors.CORSMiddleware"></a>

## `fastapi.middleware.cors.CORSMiddleware` {#fastapi.middleware.cors.CORSMiddleware}

```python
CORSMiddleware(
    app,
    allow_origins=(),
    allow_methods=('GET',),
    allow_headers=(),
    allow_credentials=False,
    allow_origin_regex=None,
    allow_private_network=False,
    expose_headers=(),
    max_age=600,
)
```

[`starlette/middleware/cors.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/middleware/cors.py#L16-L75)의 소스 코드

<a id="starlette.middleware.cors.CORSMiddleware.app"></a>

### `app` {#fastapi.middleware.cors.CORSMiddleware.app}

`instance-attribute`

```python
app = app
```

<a id="starlette.middleware.cors.CORSMiddleware.allow_origins"></a>

### `allow_origins` {#fastapi.middleware.cors.CORSMiddleware.allow_origins}

`instance-attribute`

```python
allow_origins = allow_origins
```

<a id="starlette.middleware.cors.CORSMiddleware.allow_methods"></a>

### `allow_methods` {#fastapi.middleware.cors.CORSMiddleware.allow_methods}

`instance-attribute`

```python
allow_methods = allow_methods
```

<a id="starlette.middleware.cors.CORSMiddleware.allow_headers"></a>

### `allow_headers` {#fastapi.middleware.cors.CORSMiddleware.allow_headers}

`instance-attribute`

```python
allow_headers = [h.lower() for h in allow_headers]
```

<a id="starlette.middleware.cors.CORSMiddleware.allow_all_origins"></a>

### `allow_all_origins` {#fastapi.middleware.cors.CORSMiddleware.allow_all_origins}

`instance-attribute`

```python
allow_all_origins = allow_all_origins
```

<a id="starlette.middleware.cors.CORSMiddleware.allow_all_headers"></a>

### `allow_all_headers` {#fastapi.middleware.cors.CORSMiddleware.allow_all_headers}

`instance-attribute`

```python
allow_all_headers = allow_all_headers
```

<a id="starlette.middleware.cors.CORSMiddleware.allow_credentials"></a>

### `allow_credentials` {#fastapi.middleware.cors.CORSMiddleware.allow_credentials}

`instance-attribute`

```python
allow_credentials = allow_credentials
```

<a id="starlette.middleware.cors.CORSMiddleware.preflight_explicit_allow_origin"></a>

### `preflight_explicit_allow_origin` {#fastapi.middleware.cors.CORSMiddleware.preflight_explicit_allow_origin}

`instance-attribute`

```python
preflight_explicit_allow_origin = preflight_explicit_allow_origin
```

<a id="starlette.middleware.cors.CORSMiddleware.allow_origin_regex"></a>

### `allow_origin_regex` {#fastapi.middleware.cors.CORSMiddleware.allow_origin_regex}

`instance-attribute`

```python
allow_origin_regex = compiled_allow_origin_regex
```

<a id="starlette.middleware.cors.CORSMiddleware.allow_private_network"></a>

### `allow_private_network` {#fastapi.middleware.cors.CORSMiddleware.allow_private_network}

`instance-attribute`

```python
allow_private_network = allow_private_network
```

<a id="starlette.middleware.cors.CORSMiddleware.simple_headers"></a>

### `simple_headers` {#fastapi.middleware.cors.CORSMiddleware.simple_headers}

`instance-attribute`

```python
simple_headers = simple_headers
```

<a id="starlette.middleware.cors.CORSMiddleware.preflight_headers"></a>

### `preflight_headers` {#fastapi.middleware.cors.CORSMiddleware.preflight_headers}

`instance-attribute`

```python
preflight_headers = preflight_headers
```

<a id="starlette.middleware.cors.CORSMiddleware.is_allowed_origin"></a>

### `is_allowed_origin` {#fastapi.middleware.cors.CORSMiddleware.is_allowed_origin}

```python
is_allowed_origin(origin)
```

[`starlette/middleware/cors.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/middleware/cors.py#L93-L100)의 소스 코드

<a id="starlette.middleware.cors.CORSMiddleware.preflight_response"></a>

### `preflight_response` {#fastapi.middleware.cors.CORSMiddleware.preflight_response}

```python
preflight_response(request_headers)
```

[`starlette/middleware/cors.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/middleware/cors.py#L102-L145)의 소스 코드

<a id="starlette.middleware.cors.CORSMiddleware.simple_response"></a>

### `simple_response` {#fastapi.middleware.cors.CORSMiddleware.simple_response}

`async`

```python
simple_response(scope, receive, send, request_headers)
```

[`starlette/middleware/cors.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/middleware/cors.py#L147-L149)의 소스 코드

<a id="starlette.middleware.cors.CORSMiddleware.send"></a>

### `send` {#fastapi.middleware.cors.CORSMiddleware.send}

`async`

```python
send(message, send, request_headers)
```

[`starlette/middleware/cors.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/middleware/cors.py#L151-L172)의 소스 코드

<a id="starlette.middleware.cors.CORSMiddleware.allow_explicit_origin"></a>

### `allow_explicit_origin` {#fastapi.middleware.cors.CORSMiddleware.allow_explicit_origin}

`staticmethod`

```python
allow_explicit_origin(headers, origin)
```

[`starlette/middleware/cors.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/middleware/cors.py#L174-L177)의 소스 코드

`fastapi`에서 임포트할 수 있습니다.

```python
from fastapi.middleware.cors import CORSMiddleware
```

<a id="starlette.middleware.gzip.GZipMiddleware"></a>

## `fastapi.middleware.gzip.GZipMiddleware` {#fastapi.middleware.gzip.GZipMiddleware}

```python
GZipMiddleware(
    app,
    minimum_size=500,
    compresslevel=9,
    thread_minimum_size=128 * 1024,
    *,
    exclude_content_types=DEFAULT_EXCLUDED_CONTENT_TYPES,
)
```

[`starlette/middleware/gzip.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/middleware/gzip.py#L45-L58)의 소스 코드

<a id="starlette.middleware.gzip.GZipMiddleware.app"></a>

### `app` {#fastapi.middleware.gzip.GZipMiddleware.app}

`instance-attribute`

```python
app = app
```

<a id="starlette.middleware.gzip.GZipMiddleware.minimum_size"></a>

### `minimum_size` {#fastapi.middleware.gzip.GZipMiddleware.minimum_size}

`instance-attribute`

```python
minimum_size = minimum_size
```

<a id="starlette.middleware.gzip.GZipMiddleware.compresslevel"></a>

### `compresslevel` {#fastapi.middleware.gzip.GZipMiddleware.compresslevel}

`instance-attribute`

```python
compresslevel = compresslevel
```

<a id="starlette.middleware.gzip.GZipMiddleware.thread_minimum_size"></a>

### `thread_minimum_size` {#fastapi.middleware.gzip.GZipMiddleware.thread_minimum_size}

`instance-attribute`

```python
thread_minimum_size = thread_minimum_size
```

<a id="starlette.middleware.gzip.GZipMiddleware.exclude_content_types"></a>

### `exclude_content_types` {#fastapi.middleware.gzip.GZipMiddleware.exclude_content_types}

`instance-attribute`

```python
exclude_content_types = _normalize_content_types(exclude_content_types)
```

`fastapi`에서 임포트할 수 있습니다.

```python
from fastapi.middleware.gzip import GZipMiddleware
```

<a id="starlette.middleware.httpsredirect.HTTPSRedirectMiddleware"></a>

## `fastapi.middleware.httpsredirect.HTTPSRedirectMiddleware` {#fastapi.middleware.httpsredirect.HTTPSRedirectMiddleware}

```python
HTTPSRedirectMiddleware(app)
```

[`starlette/middleware/httpsredirect.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/middleware/httpsredirect.py#L7-L8)의 소스 코드

<a id="starlette.middleware.httpsredirect.HTTPSRedirectMiddleware.app"></a>

### `app` {#fastapi.middleware.httpsredirect.HTTPSRedirectMiddleware.app}

`instance-attribute`

```python
app = app
```

`fastapi`에서 임포트할 수 있습니다.

```python
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
```

<a id="starlette.middleware.trustedhost.TrustedHostMiddleware"></a>

## `fastapi.middleware.trustedhost.TrustedHostMiddleware` {#fastapi.middleware.trustedhost.TrustedHostMiddleware}

```python
TrustedHostMiddleware(app, allowed_hosts=None, www_redirect=True)
```

[`starlette/middleware/trustedhost.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/middleware/trustedhost.py#L14-L30)의 소스 코드

<a id="starlette.middleware.trustedhost.TrustedHostMiddleware.app"></a>

### `app` {#fastapi.middleware.trustedhost.TrustedHostMiddleware.app}

`instance-attribute`

```python
app = app
```

<a id="starlette.middleware.trustedhost.TrustedHostMiddleware.allowed_hosts"></a>

### `allowed_hosts` {#fastapi.middleware.trustedhost.TrustedHostMiddleware.allowed_hosts}

`instance-attribute`

```python
allowed_hosts = list(allowed_hosts)
```

<a id="starlette.middleware.trustedhost.TrustedHostMiddleware.allow_any"></a>

### `allow_any` {#fastapi.middleware.trustedhost.TrustedHostMiddleware.allow_any}

`instance-attribute`

```python
allow_any = '*' in allowed_hosts
```

<a id="starlette.middleware.trustedhost.TrustedHostMiddleware.www_redirect"></a>

### `www_redirect` {#fastapi.middleware.trustedhost.TrustedHostMiddleware.www_redirect}

`instance-attribute`

```python
www_redirect = www_redirect
```

`fastapi`에서 임포트할 수 있습니다.

```python
from fastapi.middleware.trustedhost import TrustedHostMiddleware
```
