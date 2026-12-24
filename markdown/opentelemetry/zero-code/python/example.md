<!-- 원문: https://opentelemetry.io/docs/zero-code/python/example/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 자동 계측 예제

이 페이지는 오픈텔레메트리에서 Python 자동 계측을 사용하는 방법을 보여준다. 이 예제는 [OpenTracing 예제][OpenTracing example]를 기반으로 한다. 이 페이지에서 사용하는 [소스 파일][source files]은 `opentelemetry-python` 저장소에서 내려받거나 볼 수 있다.

이 예제는 세 가지 스크립트를 사용한다. 이들의 주요 차이점은 계측되는 방식이다.

1. `server_manual.py`는 _수동으로_ 계측된다.
2. `server_automatic.py`는 _자동으로_ 계측된다.
3. `server_programmatic.py`는 _프로그래밍 방식으로_ 계측된다.

[_프로그래밍 방식_ 계측](#execute-the-programmatically-instrumented-server)은 애플리케이션에 최소한의 계측 코드만 추가하면 되는 계측의 한 종류이다. 일부 계측 라이브러리만이 프로그래밍 방식으로 사용할 때 계측 과정을 더 세밀하게 제어할 수 있는 추가 기능을 제공한다.

첫 번째 스크립트는 자동 계측 에이전트 없이, 두 번째 스크립트는 에이전트와 함께 실행한다. 둘 다 같은 결과를 만들어야 하며, 이는 자동 계측 에이전트가 수동 계측과 정확히 같은 일을 한다는 것을 보여준다.

자동 계측은 [몽키 패치][monkey-patching]를 활용하여 [계측 라이브러리][instrumentation]를 통해 런타임에 메서드와 클래스를 동적으로 다시 작성한다. 이는 애플리케이션 코드에 오픈텔레메트리를 통합하는 데 필요한 작업량을 줄여 준다. 아래에서 수동, 자동, 프로그래밍 방식으로 계측된 Flask 라우트의 차이를 볼 수 있다.

## 수동으로 계측된 서버 {#수동으로-계측된-서버}

`server_manual.py`

```python
@app.route("/server_request")
def server_request():
    with tracer.start_as_current_span(
        "server_request",
        context=extract(request.headers),
        kind=trace.SpanKind.SERVER,
        attributes=collect_request_attributes(request.environ),
    ):
        print(request.args.get("param"))
        return "served"
```

## 자동으로 계측된 서버 {#자동으로-계측된-서버}

`server_automatic.py`

```python
@app.route("/server_request")
def server_request():
    print(request.args.get("param"))
    return "served"
```

## 프로그래밍 방식으로 계측된 서버 {#프로그래밍-방식으로-계측된-서버}

`server_programmatic.py`

```python
instrumentor = FlaskInstrumentor()

app = Flask(__name__)

instrumentor.instrument_app(app)
# instrumentor.instrument_app(app, excluded_urls="/server_request")
@app.route("/server_request")
def server_request():
    print(request.args.get("param"))
    return "served"
```

## 준비 {#준비}

다음 예제는 별도의 가상 환경에서 실행한다. 다음 명령을 실행하여 자동 계측을 준비한다.

```sh
mkdir auto_instrumentation
cd auto_instrumentation
python -m venv venv
source ./venv/bin/activate
```

## 설치 {#설치}

다음 명령을 실행하여 적절한 패키지를 설치한다. `opentelemetry-distro` 패키지는 자신의 코드를 사용자 정의 계측하기 위한 `opentelemetry-sdk`, 프로그램을 자동으로 계측하는 데 도움이 되는 여러 명령을 제공하는 `opentelemetry-instrumentation` 같은 몇 가지 다른 패키지에 의존한다.

```sh
pip install opentelemetry-distro
pip install flask requests
```

`opentelemetry-bootstrap` 명령을 실행한다.

```shell
opentelemetry-bootstrap -a install
```

이어지는 예제는 계측 결과를 콘솔로 보낸다. 오픈텔레메트리 컬렉터 같은 다른 대상으로 텔레메트리를 보내려면 [오픈텔레메트리 배포판](../../languages/python/distro.md) 설치와 구성에 대해 자세히 알아본다.

> **참고**: `opentelemetry-instrument`를 통해 자동 계측을 사용하려면 환경 변수나 명령줄로 구성해야 한다. 에이전트는 이러한 방법 외에는 수정할 수 없는 텔레메트리 파이프라인을 생성한다. 텔레메트리 파이프라인을 더 많이 사용자 정의해야 한다면, 에이전트를 사용하지 않고 오픈텔레메트리 SDK와 계측 라이브러리를 코드로 가져와 그곳에서 구성해야 한다. 오픈텔레메트리 API를 가져와 자동 계측을 확장할 수도 있다. 자세한 내용은 [API 레퍼런스][API reference]를 참고한다.

## 실행 {#실행}

이 절에서는 서버를 수동으로 계측하는 과정과 자동으로 계측된 서버를 실행하는 과정을 안내한다.

## 수동으로 계측된 서버 실행하기 {#수동으로-계측된-서버-실행하기}

서버를 두 개의 별도 콘솔에서 실행한다. 각 콘솔에서 이 예제를 구성하는 스크립트를 하나씩 실행한다.

```sh
source ./venv/bin/activate
python server_manual.py
```

```sh
source ./venv/bin/activate
python client.py
```

`server_manual.py`를 실행하는 콘솔에는 계측이 생성한 스팬이 JSON으로 표시된다. 스팬은 다음 예시와 비슷하게 나타나야 한다.

```json
{
  "name": "server_request",
  "context": {
    "trace_id": "0xfa002aad260b5f7110db674a9ddfcd23",
    "span_id": "0x8b8bbaf3ca9c5131",
    "trace_state": "{}"
  },
  "kind": "SpanKind.SERVER",
  "parent_id": null,
  "start_time": "2020-04-30T17:28:57.886397Z",
  "end_time": "2020-04-30T17:28:57.886490Z",
  "status": {
    "status_code": "OK"
  },
  "attributes": {
    "http.method": "GET",
    "http.server_name": "127.0.0.1",
    "http.scheme": "http",
    "host.port": 8082,
    "http.host": "localhost:8082",
    "http.target": "/server_request?param=testing",
    "net.peer.ip": "127.0.0.1",
    "net.peer.port": 52872,
    "http.flavor": "1.1"
  },
  "events": [],
  "links": [],
  "resource": {
    "telemetry.sdk.language": "python",
    "telemetry.sdk.name": "opentelemetry",
    "telemetry.sdk.version": "0.16b1"
  }
}
```

## 자동으로 계측된 서버 실행하기 {#자동으로-계측된-서버-실행하기}

<kbd>Control+C</kbd>를 눌러 `server_manual.py`의 실행을 중지하고 대신 다음 명령을 실행한다.

```sh
opentelemetry-instrument --traces_exporter console --metrics_exporter none --logs_exporter none python server_automatic.py
```

이전에 `client.py`를 실행한 콘솔에서 다음 명령을 다시 실행한다.

```sh
python client.py
```

`server_automatic.py`를 실행하는 콘솔에는 계측이 생성한 스팬이 JSON으로 표시된다. 스팬은 다음 예시와 비슷하게 나타나야 한다.

```json
{
  "name": "server_request",
  "context": {
    "trace_id": "0x9f528e0b76189f539d9c21b1a7a2fc24",
    "span_id": "0xd79760685cd4c269",
    "trace_state": "{}"
  },
  "kind": "SpanKind.SERVER",
  "parent_id": "0xb4fb7eee22ef78e4",
  "start_time": "2020-04-30T17:10:02.400604Z",
  "end_time": "2020-04-30T17:10:02.401858Z",
  "status": {
    "status_code": "OK"
  },
  "attributes": {
    "http.method": "GET",
    "http.server_name": "127.0.0.1",
    "http.scheme": "http",
    "host.port": 8082,
    "http.host": "localhost:8082",
    "http.target": "/server_request?param=testing",
    "net.peer.ip": "127.0.0.1",
    "net.peer.port": 48240,
    "http.flavor": "1.1",
    "http.route": "/server_request",
    "http.status_text": "OK",
    "http.status_code": 200
  },
  "events": [],
  "links": [],
  "resource": {
    "telemetry.sdk.language": "python",
    "telemetry.sdk.name": "opentelemetry",
    "telemetry.sdk.version": "0.16b1",
    "service.name": ""
  }
}
```

자동 계측은 수동 계측이 하는 일을 정확히 똑같이 하므로 두 출력이 같다는 것을 볼 수 있다.

## 프로그래밍 방식으로 계측된 서버 실행하기 {#프로그래밍-방식으로-계측된-서버-실행하기}

(`opentelemetry-instrumentation-flask` 같은) 계측 라이브러리를 단독으로 사용할 수도 있으며, 이는 옵션을 사용자 정의할 수 있다는 장점이 있을 수 있다. 하지만 이 방법을 선택하면 `opentelemetry-instrument`로 애플리케이션을 시작하는 자동 계측은 포기하게 된다. 둘은 상호 배타적이기 때문이다.

수동 계측 때와 마찬가지로 두 개의 별도 콘솔에서 서버를 실행한다. 각 콘솔에서 이 예제를 구성하는 스크립트를 하나씩 실행한다.

```sh
source ./venv/bin/activate
python server_programmatic.py
```

```sh
source ./venv/bin/activate
python client.py
```

결과는 수동 계측으로 실행한 것과 같아야 한다.

### 프로그래밍 방식 계측 기능 사용하기 {#프로그래밍-방식-계측-기능-사용하기}

일부 계측 라이브러리에는 프로그래밍 방식으로 계측할 때 더 정밀하게 제어할 수 있는 기능이 포함되어 있으며, Flask용 계측 라이브러리가 그중 하나이다.

이 예제에는 주석 처리된 줄이 있다. 다음과 같이 변경한다.

```python
# instrumentor.instrument_app(app)
instrumentor.instrument_app(app, excluded_urls="/server_request")
```

예제를 다시 실행하면 서버 측에는 계측이 나타나지 않아야 한다. 이는 `instrument_app`에 전달한 `excluded_urls` 옵션 때문이다. `server_request` 함수의 URL이 `excluded_urls`에 전달한 정규 표현식과 일치하므로, 이 옵션이 함수가 계측되는 것을 막는다.

## 디버깅 중 계측 {#디버깅-중-계측}

Flask 앱에서 디버그 모드를 다음과 같이 활성화할 수 있다.

```python
if __name__ == "__main__":
    app.run(port=8082, debug=True)
```

디버그 모드는 리로더를 활성화하므로 계측이 일어나지 않게 할 수 있다. 디버그 모드가 활성화된 상태에서 계측을 실행하려면 `use_reloader` 옵션을 `False`로 설정한다.

```python
if __name__ == "__main__":
    app.run(port=8082, debug=True, use_reloader=False)
```

## 구성 {#구성}

자동 계측은 환경 변수에서 구성을 읽을 수 있다.

## HTTP 요청 및 응답 헤더 수집하기 {#http-요청-및-응답-헤더-수집하기}

[시맨틱 컨벤션][semantic convention]에 따라 미리 정의된 HTTP 헤더를 스팬 속성으로 수집할 수 있다.

수집할 HTTP 헤더를 정의하려면 `OTEL_INSTRUMENTATION_HTTP_CAPTURE_HEADERS_SERVER_REQUEST` 및 `OTEL_INSTRUMENTATION_HTTP_CAPTURE_HEADERS_SERVER_RESPONSE` 환경 변수를 통해 쉼표로 구분된 HTTP 헤더 이름 목록을 제공한다. 예:

```sh
export OTEL_INSTRUMENTATION_HTTP_CAPTURE_HEADERS_SERVER_REQUEST="Accept-Encoding,User-Agent,Referer"
export OTEL_INSTRUMENTATION_HTTP_CAPTURE_HEADERS_SERVER_RESPONSE="Last-Modified,Content-Type"
opentelemetry-instrument --traces_exporter console --metrics_exporter none --logs_exporter none python app.py
```

이러한 구성 옵션은 다음 HTTP 계측에서 지원된다.

- Aiohttp-server
- ASGI
- Django
- Falcon
- FastAPI
- Flask
- Pyramid
- Starlette
- Tornado
- WSGI

해당 헤더를 사용할 수 있으면 스팬에 포함된다.

```json
{
  "attributes": {
    "http.request.header.user-agent": [
      "Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 5.1; Trident/4.0)"
    ],
    "http.request.header.accept_encoding": ["gzip, deflate, br"],
    "http.response.header.last_modified": ["2022-04-20 17:07:13.075765"],
    "http.response.header.content_type": ["text/html; charset=utf-8"]
  }
}
```

### 수집한 헤더 정제하기 {#수집한-헤더-정제하기}

개인 식별 정보(PII), 세션 키, 비밀번호 등 민감한 데이터가 저장되는 것을 방지하려면, `OTEL_INSTRUMENTATION_HTTP_CAPTURE_HEADERS_SANITIZE_FIELDS` 환경 변수를 정제할 HTTP 헤더 이름의 쉼표로 구분된 목록으로 설정한다. 정규 표현식을 사용할 수 있으며, 모든 헤더 이름은 대소문자를 구분하지 않고 일치시킨다.

예를 들어,

```sh
export OTEL_INSTRUMENTATION_HTTP_CAPTURE_HEADERS_SANITIZE_FIELDS=".*session.*,set-cookie"
```

위와 같이 설정하면 스팬에서 `session-id`와 `set-cookie` 같은 헤더의 값이 `[REDACTED]`로 대체된다.

[semantic convention]: https://opentelemetry.io/docs/specs/semconv/http/http-spans/
[api reference]: https://opentelemetry-python.readthedocs.io/en/latest/index.html
[instrumentation]: https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/opentelemetry-instrumentation
[monkey-patching]: https://stackoverflow.com/questions/5626193/what-is-monkey-patching?link-check=no&last-validated=2026-08-02
[opentracing example]: https://github.com/yurishkuro/opentracing-tutorial/tree/master/python
[source files]: https://github.com/open-telemetry/opentelemetry-python/tree/main/docs/examples/auto-instrumentation
