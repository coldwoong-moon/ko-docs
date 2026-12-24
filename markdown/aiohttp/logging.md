<!-- 원문: https://docs.aiohttp.org/en/stable/logging.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로깅

*aiohttp*는 라이브러리 활동을 추적하는 데 표준 [`logging`](../python/library/logging.md#module-logging "(in Python v3.15)")을 사용합니다.

다음과 같은 이름의 로거들이 있습니다:

- `'aiohttp.access'`
- `'aiohttp.client'`
- `'aiohttp.internal'`
- `'aiohttp.server'`
- `'aiohttp.web'`
- `'aiohttp.websocket'`

이 로거들을 구독해 로깅 메시지를 받을 수 있습니다. 이 페이지에서는 로깅 구독 방법을 설명하지 않지만, 가장 편한 방법은 [`logging.config.dictConfig()`](../python/library/logging.config.md#logging.config.dictConfig "(in Python v3.15)")로 애플리케이션의 모든 로거를 설정하는 것입니다.

로깅은 별도 설정 없이는 동작하지 않습니다. 적어도 최소한의 `'logging'` 설정이 필요합니다. 최소한으로 동작하는 로거 설정의 예:

```python
import logging
from aiohttp import web

app = web.Application()
logging.basicConfig(level=logging.DEBUG)
web.run_app(app, port=5000)
```

버전 4.0.0에 추가.

## 접근 로그

접근 로그는 기본적으로 활성화되어 있습니다. debug 플래그가 설정되어 있고 기본 로거 `'aiohttp.access'`를 사용하면, 연결된 핸들러가 없을 때 접근 로그가 [`stderr`](../python/library/sys.md#sys.stderr "(in Python v3.15)")로 출력됩니다. 또한 기본 로거에 로그 수준이 설정되어 있지 않으면 로그 수준이 [`logging.DEBUG`](../python/library/logging.md#logging.DEBUG "(in Python v3.15)")로 설정됩니다.

이 로깅은 [`aiohttp.web.AppRunner()`](web_reference.md#aiohttp.web.AppRunner "aiohttp.web.AppRunner")와 [`aiohttp.web.run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")으로 제어할 수 있습니다.

기본 로거를 재정의하려면 [`logging.Logger`](../python/library/logging.md#logging.Logger "(in Python v3.15)") 인스턴스를 전달하세요.

참고

접근 로그를 비활성화하려면 `web.run_app(app, access_log=None)`을 사용하세요.

또한 *access_log_format*을 사용해 로그 형식을 지정할 수 있습니다.

### 형식 명세

이 라이브러리는 요청과 응답에 관한 정보를 지정하기 위한 자체 마이크로 언어를 제공합니다:

| 옵션 | 의미 |
| --- | --- |
| `%%` | 퍼센트 기호 |
| `%a` | 원격 IP 주소(리버스 프록시를 사용하는 경우 프록시의 IP 주소) |
| `%t` | 요청 처리를 시작한 시각 |
| `%P` | 요청을 처리한 자식 프로세스의 ID |
| `%r` | 요청의 첫 줄 |
| `%s` | 응답 상태 코드 |
| `%b` | HTTP 헤더를 포함한 응답의 크기(바이트) |
| `%T` | 요청을 처리하는 데 걸린 시간(초) |
| `%Tf` | 요청을 처리하는 데 걸린 시간(%.06f 형식의 소수점 이하를 포함한 초) |
| `%D` | 요청을 처리하는 데 걸린 시간(마이크로초) |
| `%{FOO}i` | `request.headers['FOO']` |
| `%{FOO}o` | `response.headers['FOO']` |

기본 접근 로그 형식은 다음과 같습니다:

```python
'%a %t "%r" %s %b "%{Referer}i" "%{User-Agent}i"'
```

버전 2.3.0에 추가.

*access_log_class*가 도입되었습니다.

기본 접근 로거를 그대로 대체하는 예:

```python
from aiohttp.abc import AbstractAccessLogger

class AccessLogger(AbstractAccessLogger):

    def log(self, request, response, time):
        self.logger.info(f'{request.remote} '
                         f'"{request.method} {request.path} '
                         f'done in {time}s: {response.status}')

    @property
    def enabled(self):
        """Return True if logger is enabled.

        Override this property if logging is disabled to avoid the
        overhead of calculating details to feed the logger.

        This property may be omitted if logging is always enabled.
        """
        return self.logger.isEnabledFor(logging.INFO)
```

### Gunicorn 접근 로그

[배포](deployment.md#aiohttp-deployment-gunicorn)에 [Gunicorn](https://gunicorn.org) 을 사용하면, Gunicorn의 기본 접근 로그 형식이 aiohttp의 기본 접근 로그 형식으로 자동 대체됩니다.

Gunicorn의 옵션 [access_logformat](https://gunicorn.org/reference/settings/#access_log_format)을 명시적으로 지정했다면 aiohttp의 형식 명세를 사용해야 합니다.

Gunicorn의 접근 로그는 설정이나 명령줄 옵션에서 [accesslog](https://gunicorn.org/reference/settings/#accesslog)를 명시적으로 지정했을 때만 동작합니다. 이 설정은 경로이거나 `'-'`일 수 있습니다. 애플리케이션이 `'gunicorn.access'` 로거를 가로채는 자체 로깅 설정을 사용한다면, 시작할 때마다 Gunicorn이 빈 접근 로그 파일을 만들지 않도록 [accesslog](https://gunicorn.org/reference/settings/#accesslog)를 `'-'`로 설정해야 합니다.

## 오류 로그

[`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")은 웹 요청을 처리하다 발생한 오류를 저장하는 데 `'aiohttp.server'`라는 로거를 사용합니다.

이 로그는 기본적으로 활성화되어 있습니다.

다른 로거 이름을 사용하려면 [`aiohttp.web.AppRunner()`](web_reference.md#aiohttp.web.AppRunner "aiohttp.web.AppRunner") 생성자에 *logger*([`logging.Logger`](../python/library/logging.md#logging.Logger "(in Python v3.15)") 인스턴스)를 전달하세요.
