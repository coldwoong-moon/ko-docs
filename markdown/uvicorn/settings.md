<!-- 원문: https://uvicorn.dev/settings/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 설정

명령줄에서 실행할 때 다음 옵션을 사용해 Uvicorn을 설정하세요.

## 설정 방법

Uvicorn을 설정하는 방법은 세 가지입니다:

1. **명령줄**: Uvicorn을 직접 실행할 때 명령줄 옵션을 사용합니다.
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000
   ```

2. **프로그래밍 방식**: `uvicorn.run()`으로 프로그래밍 방식으로 실행할 때 키워드 인자를 사용합니다.
   ```python
   uvicorn.run("main:app", host="0.0.0.0", port=8000)
   ```

    !!! note "참고"
        `reload=True`나 `workers=NUM`을 사용할 때는 메인 모듈의 `if __name__ == '__main__'` 절 안에 `uvicorn.run`을 넣어야 합니다.

3. **환경 변수**: `UVICORN_` 접두사가 붙은 환경 변수를 사용합니다.
   ```bash
   export UVICORN_HOST="0.0.0.0"
   export UVICORN_PORT="8000"
   uvicorn main:app
   ```

CLI 옵션과 `uvicorn.run()`의 인자는 환경 변수보다 우선합니다.

또한 `UVICORN_*` 접두사가 붙은 설정은 환경 설정 파일 안에서 사용할 수 없다는 점에 유의하세요. `--env-file` 플래그로 환경 설정 파일을 사용하는 것은 uvicorn 자체가 아니라 uvicorn이 실행하는 ASGI 애플리케이션을 설정하기 위한 것입니다.

## 애플리케이션

* `APP` - 실행할 ASGI 애플리케이션. 형식은 `"<module>:<attribute>"`입니다.
* `--factory` - `APP`을 애플리케이션 팩토리, 즉 `() -> <ASGI app>` 콜러블로 취급합니다.
* `--app-dir <path>` - 지정한 디렉터리를 PYTHONPATH에 추가하여 그 안에서 APP을 찾습니다. **기본값:** *현재 작업 디렉터리*.
* `--reset-contextvars` - 각 ASGI 요청을 새로운 `contextvars.Context`에서 실행합니다. [asyncio의 컨텍스트 누수](https://github.com/python/cpython/issues/140947)에 대한 우회책이며, `asyncio` 이벤트 루프를 사용할 때만 관련이 있습니다(uvloop는 영향을 받지 않습니다). 이를 활성화하면 lifespan이나 외부 계측이 설정한 컨텍스트가 ASGI 핸들러에 보이지 않게 됩니다. **기본값:** *False*.

## 소켓 바인딩

* `--host <str>` - 소켓을 이 호스트에 바인딩합니다. 로컬 네트워크에서 애플리케이션을 사용할 수 있게 하려면 `--host 0.0.0.0`을 사용하세요. IPv6 주소도 지원합니다. 예: `--host '::'`. **기본값:** *'127.0.0.1'*.
* `--port <int>` - 이 포트로 소켓에 바인딩합니다. 0으로 설정하면 사용 가능한 포트를 고릅니다. **기본값:** *8000*.
* `--uds <path>` - UNIX 도메인 소켓에 바인딩합니다. 예: `--uds /tmp/uvicorn.sock`. 리버스 프록시 뒤에서 Uvicorn을 실행하고 싶을 때 유용합니다.
* `--fd <int>` - 이 파일 디스크립터의 소켓에 바인딩합니다. 프로세스 관리자 안에서 Uvicorn을 실행하고 싶을 때 유용합니다.

## 개발

* `--reload` - 자동 다시 로드를 활성화합니다. Uvicorn은 이 옵션으로 활성화되는 자동 다시 로드 동작을 두 가지 지원합니다. **기본값:** *False*.
* `--reload-dir <path>` - python 파일의 변경을 감시할 디렉터리를 지정합니다. 여러 번 사용할 수 있습니다. 사용하지 않으면 기본적으로 현재 디렉터리 전체를 감시합니다. 프로그래밍 방식으로 실행한다면 `reload_dirs=[]`를 사용하고 문자열 리스트를 전달하세요.
* `--reload-delay <float>` - 애플리케이션을 다시 로드해야 하는지 확인하는 이전 검사와 다음 검사 사이의 지연 시간. **기본값:** *0.25*.

### watchfiles 없이 다시 로드하기

Uvicorn이 런타임에 [watchfiles](https://pypi.org/project/watchfiles/)를 로드할 수 _없으면_, 감시하는 디렉터리 안의 모든 `*.py` 파일(그리고 `*.py` 파일만)의 수정 시간이 바뀌었는지 주기적으로 확인합니다. `--reload-dir` 옵션을 참고하세요. watchfiles가 설치되어 있지 않으면 다른 파일 확장자는 지정할 수 없습니다. 자세한 내용은 `--reload-include`와 `--reload-exclude` 옵션을 참고하세요.

### watchfiles로 다시 로드하기

어떤 파일 수정이 다시 로드를 일으키는지 더 세밀하게 제어하려면, watchfiles를 의존성으로 포함하는 `uvicorn[standard]`를 설치하세요. 또는 Uvicorn이 찾을 수 있는 곳에 [watchfiles](https://pypi.org/project/watchfiles/)를 설치하세요.

Uvicorn을 watchfiles와 함께 사용하면 다음 옵션이 활성화됩니다(그렇지 않으면 무시됩니다):

* `--reload-include <glob-pattern>` - 감시할 파일이나 디렉터리와 일치하는 glob 패턴을 지정합니다. 여러 번 사용할 수 있습니다. 기본적으로 다음 패턴이 포함됩니다: `*.py`. 이 기본값은 `--reload-exclude`에 포함해 덮어쓸 수 있습니다.
* `--reload-exclude <glob-pattern>` - 감시에서 제외할 파일이나 디렉터리와 일치하는 glob 패턴을 지정합니다. 여러 번 사용할 수 있습니다. 기본적으로 다음 패턴이 제외됩니다: `.*, .py[cod], .sw.*, ~*`. 이 기본값은 `--reload-include`에 포함해 덮어쓸 수 있습니다.

!!! tip "팁"
    [WSL](https://en.wikipedia.org/wiki/Windows_Subsystem_for_Linux)에서 Uvicorn을 사용할 때는 파일 변경이 다시 로드를 일으키도록 `WATCHFILES_FORCE_POLLING` 환경 변수를 설정해야 할 수 있습니다.
    자세한 내용은 [watchfiles 문서](https://watchfiles.helpmanual.io/api/watch/)를 참고하세요.

## 프로덕션

* `--workers <int>` - 워커 프로세스의 수. `$WEB_CONCURRENCY` 환경 변수가 있으면 그 값이, 없으면 1이 기본값입니다. `--reload`와 함께 사용할 수 없습니다.
* `--env-file <path>` - ASGI 애플리케이션을 위한 환경 설정 파일. **기본값:** *None*.
* `--timeout-worker-healthcheck <int>` - 워커가 상태 확인에 응답하기를 기다리는 최대 시간(초). **기본값:** *5*.

!!! note "참고"
    `--reload`와 `--workers` 인자는 상호 배타적입니다. 둘을 동시에 사용할 수 없습니다.

## 로깅

* `--log-config <path>` - 로깅 설정 파일. **옵션:** *`dictConfig()` 형식: .json, .yaml*. 다른 형식은 `fileConfig()`로 처리합니다. 자동 감지된 동작을 재정의하려면 `formatters.default.use_colors`와 `formatters.access.use_colors` 값을 설정하세요.
    * 로깅 설정에 YAML 파일을 사용하려면 PyYAML을 프로젝트의 의존성으로 포함하거나, `[standard]` 선택적 extra와 함께 uvicorn을 설치해야 합니다.
* `--log-level <str>` - 로그 수준을 설정합니다. **옵션:** *'critical', 'error', 'warning', 'info', 'debug', 'trace'.* **기본값:** *'info'*.
* `--no-access-log` - 로그 수준은 바꾸지 않고 액세스 로그만 비활성화합니다.
* `--use-colors / --no-use-colors` - 로그 레코드의 색상 서식을 활성화/비활성화합니다. 설정하지 않으면 색상을 자동으로 감지합니다. `--log-config` CLI 옵션을 사용하면 이 옵션은 무시됩니다.

## 구현

* `--loop <str>` - 이벤트 루프 구현을 설정합니다. uvloop 구현은 성능이 더 좋지만 Windows나 PyPy와 호환되지 않습니다. zuvloop 구현은 CPython 3.14 이상이 필요하며 별도로 설치해야 합니다. **옵션:** *'auto', 'asyncio', 'uvloop', 'zuvloop'.* **기본값:** *'auto'*.
* `--http <str>` - [HTTP 프로토콜 구현](concepts/http-protocols.md)을 설정합니다. httptools 구현은 성능이 더 좋지만 PyPy와 호환되지 않습니다. zttp 구현은 실험적이며 `zttp` 패키지가 필요합니다(`pip install zttp`). **옵션:** *'auto', 'h11', 'httptools', 'zttp'.* **기본값:** *'auto'*.
* `--http2` - [HTTP/2](concepts/http2.md)를 활성화합니다. `--http zttp`가 필요합니다. **기본값:** *False*.
* `--ws <str>` - WebSockets 프로토콜 구현을 설정합니다. `websockets`와 `wsproto` 패키지를 모두 지원합니다. 지원하는 `websockets` 버전은 `websockets`와 `websockets-sansio` 두 가지입니다. 모든 웹소켓 요청을 무시하려면 `'none'`을 사용하세요. **옵션:** *'auto', 'none', 'websockets', 'websockets-sansio', 'wsproto'.* **기본값:** *'auto'*.
* `--ws-max-size <int>` - WebSockets 메시지의 최대 크기를 바이트 단위로 설정합니다. **기본값:** *16777216*(16MB).
* `--ws-max-queue <int>` - 들어오는 웹소켓 메시지 큐의 최대 길이를 설정합니다. `websockets` 프로토콜에서만 사용할 수 있습니다. **기본값:** *32*.
* `--ws-ping-interval <float>` - WebSockets 핑 간격을 초 단위로 설정합니다. **기본값:** *20.0*.
* `--ws-ping-timeout <float>` - WebSockets 핑 타임아웃을 초 단위로 설정합니다. **기본값:** *20.0*.
* `--ws-per-message-deflate <bool>` - 웹소켓 per-message-deflate 압축을 활성화/비활성화합니다. `websockets` 프로토콜에서만 사용할 수 있습니다. **기본값:** *True*.
* `--lifespan <str>` - Lifespan 프로토콜 구현을 설정합니다. **옵션:** *'auto', 'on', 'off'.* **기본값:** *'auto'*.
* `--h11-max-incomplete-event-size <int>` - 완성되지 않은 이벤트에 대해 버퍼링할 최대 바이트 수를 설정합니다. `h11` HTTP 프로토콜 구현에서만 사용할 수 있습니다. **기본값:** *16384*(16KB).

## 애플리케이션 인터페이스

* `--interface <str>` - 애플리케이션 인터페이스로 ASGI3, ASGI2, WSGI 중 하나를 선택합니다.
WSGI 인터페이스는 웹소켓을 지원하지 않으므로 WSGI 모드에서는 웹소켓 지원이 항상 비활성화된다는 점에 유의하세요.
**옵션:** *'auto', 'asgi3', 'asgi2', 'wsgi'.* **기본값:** *'auto'*.

!!! warning "경고"
    Uvicorn의 네이티브 WSGI 구현은 사용이 중단되었으므로 [a2wsgi](https://github.com/abersheeran/a2wsgi)로 전환해야 합니다(`pip install a2wsgi`).

## HTTP

* `--root-path <str>` - 주어진 URL 경로 아래에 하위로 마운트된 애플리케이션을 위한 ASGI `root_path`를 설정합니다. **기본값:** *""*.
* `--proxy-headers / --no-proxy-headers` - 원격 주소 정보를 채우는 X-Forwarded-Proto, X-Forwarded-For를 활성화/비활성화합니다. 기본적으로 활성화되어 있지만 `forwarded-allow-ips` 설정에 있는 연결 IP만 신뢰하도록 제한됩니다.
* `--forwarded-allow-ips <comma-separated-list>` - 프록시 헤더를 신뢰할 IP 주소, IP 네트워크 또는 리터럴(예: UNIX 소켓 경로)의 쉼표로 구분된 목록. `$FORWARDED_ALLOW_IPS`가 설정되어 있으면 그 값이 기본값입니다. 그렇지 않으면 `127.0.0.1`과 `::1`을 신뢰합니다. 리터럴 `'*'`는 모든 것을 신뢰한다는 뜻입니다.
* `--server-header / --no-server-header` - 기본 `Server` 헤더를 활성화/비활성화합니다. **기본값:** *True*.
* `--date-header / --no-date-header` - 기본 `Date` 헤더를 활성화/비활성화합니다. **기본값:** *True*.
* `--header <name:value>` - 사용자 지정 기본 HTTP 응답 헤더를 Name:Value 쌍으로 지정합니다. 여러 번 사용할 수 있습니다.

!!! note "참고"
    `--no-date-header` 플래그는 `websockets` 구현에는 영향을 주지 않습니다.

## HTTPS

[SSL 컨텍스트](https://docs.python.org/3/library/ssl.html#ssl.SSLContext)는 다음 옵션으로 설정할 수 있습니다:

* `--ssl-keyfile <path>` - SSL 키 파일.
* `--ssl-keyfile-password <str>` - ssl 키를 복호화할 비밀번호.
* `--ssl-certfile <path>` - SSL 인증서 파일.
* `--ssl-version <int>` - 사용할 SSL 버전. **기본값:** *ssl.PROTOCOL_TLS_SERVER*.
* `--ssl-cert-reqs <int>` - 클라이언트 인증서가 필요한지 여부. **기본값:** *ssl.CERT_NONE*.
* `--ssl-ca-certs <str>` - CA 인증서 파일.
* `--ssl-ciphers <str>` - 사용할 암호. **기본값:** OpenSSL의 안전한 기본값.

SSL 컨텍스트 옵션을 더 이해하려면 [Python 문서](https://docs.python.org/3/library/ssl.html)를 참고하세요.

위 플래그로 다룰 수 없는 고급 TLS 상황(예: 상호 TLS, 인증서 고정, 사용자 지정 `SSLContext.options`)에서는 `uvicorn.run()`이나 `Config`에 `ssl_context_factory`를 전달하세요. 자세한 내용은 [HTTPS로 실행하기](deployment/index.md#customizing-the-ssl-context)를 참고하세요.

## 리소스 제한

* `--limit-concurrency <int>` - HTTP 503 응답을 보내기 전까지 허용할 동시 연결 또는 태스크의 최대 수. 리소스를 넘어서는 부하에서도 메모리 사용 패턴을 알려진 범위로 유지하는 데 유용합니다. 이것은 애플리케이션 수준의 제한입니다. 초과한 요청은 즉시 503을 받으며 큐에 **들어가지 않습니다**. 자세한 내용과 `--backlog`와의 차이는 [동시성과 백로그](server-behavior.md#concurrency-and-backlog)를 참고하세요.
* `--limit-max-requests <int>` - 프로세스를 종료하기 전까지 처리할 요청의 최대 수. 프로세스 관리자와 함께 실행할 때 메모리 누수가 오래 실행되는 프로세스에 영향을 주지 않도록 막는 데 유용합니다.
* `--limit-max-requests-jitter <int>` - `limit-max-requests`에 더할 최대 지터. 각 워커는 `[0, jitter]` 범위의 난수를 더해 재시작 시점을 분산시키므로, 모든 워커가 동시에 재시작하는 일을 피할 수 있습니다. **기본값:** *0*.
* `--limit-connection-max-age <int>` - 연결된 지 이 시간(초)이 지난 뒤 받은 첫 번째 요청에 응답하고 나서 HTTP 연결을 닫습니다. 최대 10%의 무작위 지터를 뺀 값이 적용됩니다. 확장(scale-up) 뒤에 오래 유지되는 keep-alive 클라이언트를 복제본들에 분산시키는 데 유용합니다. [연결의 최대 수명](server-behavior.md#connection-max-age)을 참고하세요. **기본값:** *None*.
* `--backlog <int>` - TCP 수락 큐에 유지할 최대 연결 수로, 소켓의 `listen()` 호출에 전달됩니다. 이것은 OS 수준의 설정이며 `--limit-concurrency`와는 독립적입니다. [동시성과 백로그](server-behavior.md#concurrency-and-backlog)를 참고하세요. 들어오는 트래픽이 많을 때 관련이 있습니다. **기본값:** *2048*.

## 타임아웃

* `--timeout-keep-alive <int>` - 이 타임아웃(초) 안에 새 데이터를 받지 못하면 Keep-Alive 연결을 닫습니다. **기본값:** *5*.
* `--timeout-graceful-shutdown <int>` - 정상 종료를 기다리는 최대 시간(초). 이 타임아웃이 지나면 서버는 요청을 종료하기 시작합니다.
* `--timeout-lame-duck <int>` - 종료할 때 정상 종료가 시작되기 전까지 연결을 계속 수락하는 시간(초). 그동안 HTTP/1.1 연결은 다음 응답 뒤에 닫히고, HTTP/2 연결은 `GOAWAY`를 받습니다. [레임 덕](server-behavior.md#lame-duck)을 참고하세요. **기본값:** *0*.
