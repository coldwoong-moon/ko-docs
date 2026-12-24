<!-- 원문: https://fastapi.tiangolo.com/reference/status/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 상태 코드

`status` 모듈은 `fastapi`에서 임포트할 수 있습니다.

```python
from fastapi import status
```

`status`는 Starlette가 직접 제공합니다.

정수 상태 코드를 값으로 가진 이름 있는 상수(변수)의 모음이 들어 있습니다.

예를 들면 다음과 같습니다.

* 200: `status.HTTP_200_OK`
* 403: `status.HTTP_403_FORBIDDEN`
* 기타

정수 상태 코드를 외우지 않고도 이름 자동 완성을 사용하여 앱에서 HTTP(그리고 웹소켓) 상태 코드에 빠르게 접근할 수 있어 편리합니다.

자세한 내용은 [응답 상태 코드에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-status-code/)를 참고하세요.

## 예제

```python
from fastapi import FastAPI, status

app = FastAPI()

@app.get("/items/", status_code=status.HTTP_418_IM_A_TEAPOT)
def read_items():
    return [{"name": "Plumbus"}, {"name": "Portal Gun"}]
```

<a id="starlette.status"></a>

## `fastapi.status` {#fastapi.status}

HTTP 코드
HTTP 상태 코드 레지스트리를 참고하세요.
https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml

그리고 RFC 9110 - https://www.rfc-editor.org/rfc/rfc9110

<a id="starlette.status.HTTP_100_CONTINUE"></a>

### `HTTP_100_CONTINUE` {#fastapi.status.HTTP_100_CONTINUE}

`module-attribute`

```python
HTTP_100_CONTINUE = 100
```

<a id="starlette.status.HTTP_101_SWITCHING_PROTOCOLS"></a>

### `HTTP_101_SWITCHING_PROTOCOLS` {#fastapi.status.HTTP_101_SWITCHING_PROTOCOLS}

`module-attribute`

```python
HTTP_101_SWITCHING_PROTOCOLS = 101
```

<a id="starlette.status.HTTP_102_PROCESSING"></a>

### `HTTP_102_PROCESSING` {#fastapi.status.HTTP_102_PROCESSING}

`module-attribute`

```python
HTTP_102_PROCESSING = 102
```

<a id="starlette.status.HTTP_103_EARLY_HINTS"></a>

### `HTTP_103_EARLY_HINTS` {#fastapi.status.HTTP_103_EARLY_HINTS}

`module-attribute`

```python
HTTP_103_EARLY_HINTS = 103
```

<a id="starlette.status.HTTP_200_OK"></a>

### `HTTP_200_OK` {#fastapi.status.HTTP_200_OK}

`module-attribute`

```python
HTTP_200_OK = 200
```

<a id="starlette.status.HTTP_201_CREATED"></a>

### `HTTP_201_CREATED` {#fastapi.status.HTTP_201_CREATED}

`module-attribute`

```python
HTTP_201_CREATED = 201
```

<a id="starlette.status.HTTP_202_ACCEPTED"></a>

### `HTTP_202_ACCEPTED` {#fastapi.status.HTTP_202_ACCEPTED}

`module-attribute`

```python
HTTP_202_ACCEPTED = 202
```

<a id="starlette.status.HTTP_203_NON_AUTHORITATIVE_INFORMATION"></a>

### `HTTP_203_NON_AUTHORITATIVE_INFORMATION` {#fastapi.status.HTTP_203_NON_AUTHORITATIVE_INFORMATION}

`module-attribute`

```python
HTTP_203_NON_AUTHORITATIVE_INFORMATION = 203
```

<a id="starlette.status.HTTP_204_NO_CONTENT"></a>

### `HTTP_204_NO_CONTENT` {#fastapi.status.HTTP_204_NO_CONTENT}

`module-attribute`

```python
HTTP_204_NO_CONTENT = 204
```

<a id="starlette.status.HTTP_205_RESET_CONTENT"></a>

### `HTTP_205_RESET_CONTENT` {#fastapi.status.HTTP_205_RESET_CONTENT}

`module-attribute`

```python
HTTP_205_RESET_CONTENT = 205
```

<a id="starlette.status.HTTP_206_PARTIAL_CONTENT"></a>

### `HTTP_206_PARTIAL_CONTENT` {#fastapi.status.HTTP_206_PARTIAL_CONTENT}

`module-attribute`

```python
HTTP_206_PARTIAL_CONTENT = 206
```

<a id="starlette.status.HTTP_207_MULTI_STATUS"></a>

### `HTTP_207_MULTI_STATUS` {#fastapi.status.HTTP_207_MULTI_STATUS}

`module-attribute`

```python
HTTP_207_MULTI_STATUS = 207
```

<a id="starlette.status.HTTP_208_ALREADY_REPORTED"></a>

### `HTTP_208_ALREADY_REPORTED` {#fastapi.status.HTTP_208_ALREADY_REPORTED}

`module-attribute`

```python
HTTP_208_ALREADY_REPORTED = 208
```

<a id="starlette.status.HTTP_226_IM_USED"></a>

### `HTTP_226_IM_USED` {#fastapi.status.HTTP_226_IM_USED}

`module-attribute`

```python
HTTP_226_IM_USED = 226
```

<a id="starlette.status.HTTP_300_MULTIPLE_CHOICES"></a>

### `HTTP_300_MULTIPLE_CHOICES` {#fastapi.status.HTTP_300_MULTIPLE_CHOICES}

`module-attribute`

```python
HTTP_300_MULTIPLE_CHOICES = 300
```

<a id="starlette.status.HTTP_301_MOVED_PERMANENTLY"></a>

### `HTTP_301_MOVED_PERMANENTLY` {#fastapi.status.HTTP_301_MOVED_PERMANENTLY}

`module-attribute`

```python
HTTP_301_MOVED_PERMANENTLY = 301
```

<a id="starlette.status.HTTP_302_FOUND"></a>

### `HTTP_302_FOUND` {#fastapi.status.HTTP_302_FOUND}

`module-attribute`

```python
HTTP_302_FOUND = 302
```

<a id="starlette.status.HTTP_303_SEE_OTHER"></a>

### `HTTP_303_SEE_OTHER` {#fastapi.status.HTTP_303_SEE_OTHER}

`module-attribute`

```python
HTTP_303_SEE_OTHER = 303
```

<a id="starlette.status.HTTP_304_NOT_MODIFIED"></a>

### `HTTP_304_NOT_MODIFIED` {#fastapi.status.HTTP_304_NOT_MODIFIED}

`module-attribute`

```python
HTTP_304_NOT_MODIFIED = 304
```

<a id="starlette.status.HTTP_305_USE_PROXY"></a>

### `HTTP_305_USE_PROXY` {#fastapi.status.HTTP_305_USE_PROXY}

`module-attribute`

```python
HTTP_305_USE_PROXY = 305
```

<a id="starlette.status.HTTP_306_RESERVED"></a>

### `HTTP_306_RESERVED` {#fastapi.status.HTTP_306_RESERVED}

`module-attribute`

```python
HTTP_306_RESERVED = 306
```

<a id="starlette.status.HTTP_307_TEMPORARY_REDIRECT"></a>

### `HTTP_307_TEMPORARY_REDIRECT` {#fastapi.status.HTTP_307_TEMPORARY_REDIRECT}

`module-attribute`

```python
HTTP_307_TEMPORARY_REDIRECT = 307
```

<a id="starlette.status.HTTP_308_PERMANENT_REDIRECT"></a>

### `HTTP_308_PERMANENT_REDIRECT` {#fastapi.status.HTTP_308_PERMANENT_REDIRECT}

`module-attribute`

```python
HTTP_308_PERMANENT_REDIRECT = 308
```

<a id="starlette.status.HTTP_400_BAD_REQUEST"></a>

### `HTTP_400_BAD_REQUEST` {#fastapi.status.HTTP_400_BAD_REQUEST}

`module-attribute`

```python
HTTP_400_BAD_REQUEST = 400
```

<a id="starlette.status.HTTP_401_UNAUTHORIZED"></a>

### `HTTP_401_UNAUTHORIZED` {#fastapi.status.HTTP_401_UNAUTHORIZED}

`module-attribute`

```python
HTTP_401_UNAUTHORIZED = 401
```

<a id="starlette.status.HTTP_402_PAYMENT_REQUIRED"></a>

### `HTTP_402_PAYMENT_REQUIRED` {#fastapi.status.HTTP_402_PAYMENT_REQUIRED}

`module-attribute`

```python
HTTP_402_PAYMENT_REQUIRED = 402
```

<a id="starlette.status.HTTP_403_FORBIDDEN"></a>

### `HTTP_403_FORBIDDEN` {#fastapi.status.HTTP_403_FORBIDDEN}

`module-attribute`

```python
HTTP_403_FORBIDDEN = 403
```

<a id="starlette.status.HTTP_404_NOT_FOUND"></a>

### `HTTP_404_NOT_FOUND` {#fastapi.status.HTTP_404_NOT_FOUND}

`module-attribute`

```python
HTTP_404_NOT_FOUND = 404
```

<a id="starlette.status.HTTP_405_METHOD_NOT_ALLOWED"></a>

### `HTTP_405_METHOD_NOT_ALLOWED` {#fastapi.status.HTTP_405_METHOD_NOT_ALLOWED}

`module-attribute`

```python
HTTP_405_METHOD_NOT_ALLOWED = 405
```

<a id="starlette.status.HTTP_406_NOT_ACCEPTABLE"></a>

### `HTTP_406_NOT_ACCEPTABLE` {#fastapi.status.HTTP_406_NOT_ACCEPTABLE}

`module-attribute`

```python
HTTP_406_NOT_ACCEPTABLE = 406
```

<a id="starlette.status.HTTP_407_PROXY_AUTHENTICATION_REQUIRED"></a>

### `HTTP_407_PROXY_AUTHENTICATION_REQUIRED` {#fastapi.status.HTTP_407_PROXY_AUTHENTICATION_REQUIRED}

`module-attribute`

```python
HTTP_407_PROXY_AUTHENTICATION_REQUIRED = 407
```

<a id="starlette.status.HTTP_408_REQUEST_TIMEOUT"></a>

### `HTTP_408_REQUEST_TIMEOUT` {#fastapi.status.HTTP_408_REQUEST_TIMEOUT}

`module-attribute`

```python
HTTP_408_REQUEST_TIMEOUT = 408
```

<a id="starlette.status.HTTP_409_CONFLICT"></a>

### `HTTP_409_CONFLICT` {#fastapi.status.HTTP_409_CONFLICT}

`module-attribute`

```python
HTTP_409_CONFLICT = 409
```

<a id="starlette.status.HTTP_410_GONE"></a>

### `HTTP_410_GONE` {#fastapi.status.HTTP_410_GONE}

`module-attribute`

```python
HTTP_410_GONE = 410
```

<a id="starlette.status.HTTP_411_LENGTH_REQUIRED"></a>

### `HTTP_411_LENGTH_REQUIRED` {#fastapi.status.HTTP_411_LENGTH_REQUIRED}

`module-attribute`

```python
HTTP_411_LENGTH_REQUIRED = 411
```

<a id="starlette.status.HTTP_412_PRECONDITION_FAILED"></a>

### `HTTP_412_PRECONDITION_FAILED` {#fastapi.status.HTTP_412_PRECONDITION_FAILED}

`module-attribute`

```python
HTTP_412_PRECONDITION_FAILED = 412
```

<a id="starlette.status.HTTP_413_CONTENT_TOO_LARGE"></a>

### `HTTP_413_CONTENT_TOO_LARGE` {#fastapi.status.HTTP_413_CONTENT_TOO_LARGE}

`module-attribute`

```python
HTTP_413_CONTENT_TOO_LARGE = 413
```

<a id="starlette.status.HTTP_414_URI_TOO_LONG"></a>

### `HTTP_414_URI_TOO_LONG` {#fastapi.status.HTTP_414_URI_TOO_LONG}

`module-attribute`

```python
HTTP_414_URI_TOO_LONG = 414
```

<a id="starlette.status.HTTP_415_UNSUPPORTED_MEDIA_TYPE"></a>

### `HTTP_415_UNSUPPORTED_MEDIA_TYPE` {#fastapi.status.HTTP_415_UNSUPPORTED_MEDIA_TYPE}

`module-attribute`

```python
HTTP_415_UNSUPPORTED_MEDIA_TYPE = 415
```

<a id="starlette.status.HTTP_416_RANGE_NOT_SATISFIABLE"></a>

### `HTTP_416_RANGE_NOT_SATISFIABLE` {#fastapi.status.HTTP_416_RANGE_NOT_SATISFIABLE}

`module-attribute`

```python
HTTP_416_RANGE_NOT_SATISFIABLE = 416
```

<a id="starlette.status.HTTP_417_EXPECTATION_FAILED"></a>

### `HTTP_417_EXPECTATION_FAILED` {#fastapi.status.HTTP_417_EXPECTATION_FAILED}

`module-attribute`

```python
HTTP_417_EXPECTATION_FAILED = 417
```

<a id="starlette.status.HTTP_418_IM_A_TEAPOT"></a>

### `HTTP_418_IM_A_TEAPOT` {#fastapi.status.HTTP_418_IM_A_TEAPOT}

`module-attribute`

```python
HTTP_418_IM_A_TEAPOT = 418
```

<a id="starlette.status.HTTP_421_MISDIRECTED_REQUEST"></a>

### `HTTP_421_MISDIRECTED_REQUEST` {#fastapi.status.HTTP_421_MISDIRECTED_REQUEST}

`module-attribute`

```python
HTTP_421_MISDIRECTED_REQUEST = 421
```

<a id="starlette.status.HTTP_422_UNPROCESSABLE_CONTENT"></a>

### `HTTP_422_UNPROCESSABLE_CONTENT` {#fastapi.status.HTTP_422_UNPROCESSABLE_CONTENT}

`module-attribute`

```python
HTTP_422_UNPROCESSABLE_CONTENT = 422
```

<a id="starlette.status.HTTP_423_LOCKED"></a>

### `HTTP_423_LOCKED` {#fastapi.status.HTTP_423_LOCKED}

`module-attribute`

```python
HTTP_423_LOCKED = 423
```

<a id="starlette.status.HTTP_424_FAILED_DEPENDENCY"></a>

### `HTTP_424_FAILED_DEPENDENCY` {#fastapi.status.HTTP_424_FAILED_DEPENDENCY}

`module-attribute`

```python
HTTP_424_FAILED_DEPENDENCY = 424
```

<a id="starlette.status.HTTP_425_TOO_EARLY"></a>

### `HTTP_425_TOO_EARLY` {#fastapi.status.HTTP_425_TOO_EARLY}

`module-attribute`

```python
HTTP_425_TOO_EARLY = 425
```

<a id="starlette.status.HTTP_426_UPGRADE_REQUIRED"></a>

### `HTTP_426_UPGRADE_REQUIRED` {#fastapi.status.HTTP_426_UPGRADE_REQUIRED}

`module-attribute`

```python
HTTP_426_UPGRADE_REQUIRED = 426
```

<a id="starlette.status.HTTP_428_PRECONDITION_REQUIRED"></a>

### `HTTP_428_PRECONDITION_REQUIRED` {#fastapi.status.HTTP_428_PRECONDITION_REQUIRED}

`module-attribute`

```python
HTTP_428_PRECONDITION_REQUIRED = 428
```

<a id="starlette.status.HTTP_429_TOO_MANY_REQUESTS"></a>

### `HTTP_429_TOO_MANY_REQUESTS` {#fastapi.status.HTTP_429_TOO_MANY_REQUESTS}

`module-attribute`

```python
HTTP_429_TOO_MANY_REQUESTS = 429
```

<a id="starlette.status.HTTP_431_REQUEST_HEADER_FIELDS_TOO_LARGE"></a>

### `HTTP_431_REQUEST_HEADER_FIELDS_TOO_LARGE` {#fastapi.status.HTTP_431_REQUEST_HEADER_FIELDS_TOO_LARGE}

`module-attribute`

```python
HTTP_431_REQUEST_HEADER_FIELDS_TOO_LARGE = 431
```

<a id="starlette.status.HTTP_451_UNAVAILABLE_FOR_LEGAL_REASONS"></a>

### `HTTP_451_UNAVAILABLE_FOR_LEGAL_REASONS` {#fastapi.status.HTTP_451_UNAVAILABLE_FOR_LEGAL_REASONS}

`module-attribute`

```python
HTTP_451_UNAVAILABLE_FOR_LEGAL_REASONS = 451
```

<a id="starlette.status.HTTP_500_INTERNAL_SERVER_ERROR"></a>

### `HTTP_500_INTERNAL_SERVER_ERROR` {#fastapi.status.HTTP_500_INTERNAL_SERVER_ERROR}

`module-attribute`

```python
HTTP_500_INTERNAL_SERVER_ERROR = 500
```

<a id="starlette.status.HTTP_501_NOT_IMPLEMENTED"></a>

### `HTTP_501_NOT_IMPLEMENTED` {#fastapi.status.HTTP_501_NOT_IMPLEMENTED}

`module-attribute`

```python
HTTP_501_NOT_IMPLEMENTED = 501
```

<a id="starlette.status.HTTP_502_BAD_GATEWAY"></a>

### `HTTP_502_BAD_GATEWAY` {#fastapi.status.HTTP_502_BAD_GATEWAY}

`module-attribute`

```python
HTTP_502_BAD_GATEWAY = 502
```

<a id="starlette.status.HTTP_503_SERVICE_UNAVAILABLE"></a>

### `HTTP_503_SERVICE_UNAVAILABLE` {#fastapi.status.HTTP_503_SERVICE_UNAVAILABLE}

`module-attribute`

```python
HTTP_503_SERVICE_UNAVAILABLE = 503
```

<a id="starlette.status.HTTP_504_GATEWAY_TIMEOUT"></a>

### `HTTP_504_GATEWAY_TIMEOUT` {#fastapi.status.HTTP_504_GATEWAY_TIMEOUT}

`module-attribute`

```python
HTTP_504_GATEWAY_TIMEOUT = 504
```

<a id="starlette.status.HTTP_505_HTTP_VERSION_NOT_SUPPORTED"></a>

### `HTTP_505_HTTP_VERSION_NOT_SUPPORTED` {#fastapi.status.HTTP_505_HTTP_VERSION_NOT_SUPPORTED}

`module-attribute`

```python
HTTP_505_HTTP_VERSION_NOT_SUPPORTED = 505
```

<a id="starlette.status.HTTP_506_VARIANT_ALSO_NEGOTIATES"></a>

### `HTTP_506_VARIANT_ALSO_NEGOTIATES` {#fastapi.status.HTTP_506_VARIANT_ALSO_NEGOTIATES}

`module-attribute`

```python
HTTP_506_VARIANT_ALSO_NEGOTIATES = 506
```

<a id="starlette.status.HTTP_507_INSUFFICIENT_STORAGE"></a>

### `HTTP_507_INSUFFICIENT_STORAGE` {#fastapi.status.HTTP_507_INSUFFICIENT_STORAGE}

`module-attribute`

```python
HTTP_507_INSUFFICIENT_STORAGE = 507
```

<a id="starlette.status.HTTP_508_LOOP_DETECTED"></a>

### `HTTP_508_LOOP_DETECTED` {#fastapi.status.HTTP_508_LOOP_DETECTED}

`module-attribute`

```python
HTTP_508_LOOP_DETECTED = 508
```

<a id="starlette.status.HTTP_510_NOT_EXTENDED"></a>

### `HTTP_510_NOT_EXTENDED` {#fastapi.status.HTTP_510_NOT_EXTENDED}

`module-attribute`

```python
HTTP_510_NOT_EXTENDED = 510
```

<a id="starlette.status.HTTP_511_NETWORK_AUTHENTICATION_REQUIRED"></a>

### `HTTP_511_NETWORK_AUTHENTICATION_REQUIRED` {#fastapi.status.HTTP_511_NETWORK_AUTHENTICATION_REQUIRED}

`module-attribute`

```python
HTTP_511_NETWORK_AUTHENTICATION_REQUIRED = 511
```

웹소켓 코드
https://www.iana.org/assignments/websocket/websocket.xml#close-code-number
https://developer.mozilla.org/en-US/docs/Web/API/CloseEvent

<a id="starlette.status.WS_1000_NORMAL_CLOSURE"></a>

### `WS_1000_NORMAL_CLOSURE` {#fastapi.status.WS_1000_NORMAL_CLOSURE}

`module-attribute`

```python
WS_1000_NORMAL_CLOSURE = 1000
```

<a id="starlette.status.WS_1001_GOING_AWAY"></a>

### `WS_1001_GOING_AWAY` {#fastapi.status.WS_1001_GOING_AWAY}

`module-attribute`

```python
WS_1001_GOING_AWAY = 1001
```

<a id="starlette.status.WS_1002_PROTOCOL_ERROR"></a>

### `WS_1002_PROTOCOL_ERROR` {#fastapi.status.WS_1002_PROTOCOL_ERROR}

`module-attribute`

```python
WS_1002_PROTOCOL_ERROR = 1002
```

<a id="starlette.status.WS_1003_UNSUPPORTED_DATA"></a>

### `WS_1003_UNSUPPORTED_DATA` {#fastapi.status.WS_1003_UNSUPPORTED_DATA}

`module-attribute`

```python
WS_1003_UNSUPPORTED_DATA = 1003
```

<a id="starlette.status.WS_1005_NO_STATUS_RCVD"></a>

### `WS_1005_NO_STATUS_RCVD` {#fastapi.status.WS_1005_NO_STATUS_RCVD}

`module-attribute`

```python
WS_1005_NO_STATUS_RCVD = 1005
```

<a id="starlette.status.WS_1006_ABNORMAL_CLOSURE"></a>

### `WS_1006_ABNORMAL_CLOSURE` {#fastapi.status.WS_1006_ABNORMAL_CLOSURE}

`module-attribute`

```python
WS_1006_ABNORMAL_CLOSURE = 1006
```

<a id="starlette.status.WS_1007_INVALID_FRAME_PAYLOAD_DATA"></a>

### `WS_1007_INVALID_FRAME_PAYLOAD_DATA` {#fastapi.status.WS_1007_INVALID_FRAME_PAYLOAD_DATA}

`module-attribute`

```python
WS_1007_INVALID_FRAME_PAYLOAD_DATA = 1007
```

<a id="starlette.status.WS_1008_POLICY_VIOLATION"></a>

### `WS_1008_POLICY_VIOLATION` {#fastapi.status.WS_1008_POLICY_VIOLATION}

`module-attribute`

```python
WS_1008_POLICY_VIOLATION = 1008
```

<a id="starlette.status.WS_1009_MESSAGE_TOO_BIG"></a>

### `WS_1009_MESSAGE_TOO_BIG` {#fastapi.status.WS_1009_MESSAGE_TOO_BIG}

`module-attribute`

```python
WS_1009_MESSAGE_TOO_BIG = 1009
```

<a id="starlette.status.WS_1010_MANDATORY_EXT"></a>

### `WS_1010_MANDATORY_EXT` {#fastapi.status.WS_1010_MANDATORY_EXT}

`module-attribute`

```python
WS_1010_MANDATORY_EXT = 1010
```

<a id="starlette.status.WS_1011_INTERNAL_ERROR"></a>

### `WS_1011_INTERNAL_ERROR` {#fastapi.status.WS_1011_INTERNAL_ERROR}

`module-attribute`

```python
WS_1011_INTERNAL_ERROR = 1011
```

<a id="starlette.status.WS_1012_SERVICE_RESTART"></a>

### `WS_1012_SERVICE_RESTART` {#fastapi.status.WS_1012_SERVICE_RESTART}

`module-attribute`

```python
WS_1012_SERVICE_RESTART = 1012
```

<a id="starlette.status.WS_1013_TRY_AGAIN_LATER"></a>

### `WS_1013_TRY_AGAIN_LATER` {#fastapi.status.WS_1013_TRY_AGAIN_LATER}

`module-attribute`

```python
WS_1013_TRY_AGAIN_LATER = 1013
```

<a id="starlette.status.WS_1014_BAD_GATEWAY"></a>

### `WS_1014_BAD_GATEWAY` {#fastapi.status.WS_1014_BAD_GATEWAY}

`module-attribute`

```python
WS_1014_BAD_GATEWAY = 1014
```

<a id="starlette.status.WS_1015_TLS_HANDSHAKE"></a>

### `WS_1015_TLS_HANDSHAKE` {#fastapi.status.WS_1015_TLS_HANDSHAKE}

`module-attribute`

```python
WS_1015_TLS_HANDSHAKE = 1015
```
