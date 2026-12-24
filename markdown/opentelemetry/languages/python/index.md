<!-- 원문: https://opentelemetry.io/docs/languages/python/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Python

오픈텔레메트리(OpenTelemetry) Python 문서에 온 것을 환영한다. 이 절에서는
오픈텔레메트리 API와 SDK를 사용하여 Python에서 메트릭, 로그, 트레이스 등의
텔레메트리 데이터를 생성하고 수집하는 방법을 소개한다.

이 페이지들은 오픈텔레메트리 Python를 시작하고 현재 기능과 상태를 이해하는
데 도움을 주기 위한 것이다.

## 상태와 릴리스 {#status-and-releases}

오픈텔레메트리 Python의 주요 기능 컴포넌트의 현재 상태는 다음과 같다.

| 트레이스            | 메트릭               | 로그              |
| ------------------- | -------------------- | ----------------- |
| [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |

[최신 릴리스][latest release]를 포함한 릴리스 정보는 [릴리스][Releases]를
참고한다. 

[latest release]: https://github.com/open-telemetry/opentelemetry-python/releases/latest
[Releases]: https://github.com/open-telemetry/opentelemetry-python/releases

## 버전 지원 {#버전-지원}

OpenTelemetry-Python은 Python 3.10 이상을 지원한다.

## 설치 {#설치}

API와 SDK 패키지는 PyPI에서 사용할 수 있으며 pip로 설치할 수 있다.

```sh
pip install opentelemetry-api
pip install opentelemetry-sdk
```

또한 다음과 같이 별도로 설치할 수 있는 여러 확장 패키지가 있다.

```sh
pip install opentelemetry-exporter-{exporter}
pip install opentelemetry-instrumentation-{instrumentation}
```

이들은 각각 익스포터와 계측 라이브러리를 위한 것이다. Jaeger, Zipkin, Prometheus, OTLP, OpenCensus 익스포터는 저장소의 [exporter](https://github.com/open-telemetry/opentelemetry-python/blob/main/exporter/) 디렉터리에서 찾을 수 있다. 계측과 추가 익스포터는 contrib 저장소의 [instrumentation](https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation) 및 [exporter](https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/exporter) 디렉터리에서 찾을 수 있다.

## 확장 {#확장}

익스포터, 계측 라이브러리, 트레이서 구현 등 관련 프로젝트를 찾으려면 [레지스트리](https://opentelemetry.io/ecosystem/registry/?s=python)를 방문한다.

### 최신 개발 패키지 설치하기 {#최신-개발-패키지-설치하기}

아직 PyPI에 릴리스되지 않은 기능이 일부 있다. 이 경우 저장소에서 패키지를 직접 설치할 수 있다. 저장소를 복제하고 [편집 가능한 설치](https://pip.pypa.io/en/stable/topics/local-project-installs/#editable-installs)를 하면 된다.

```sh
git clone https://github.com/open-telemetry/opentelemetry-python.git
cd opentelemetry-python
pip install -e ./opentelemetry-api -e ./opentelemetry-sdk -e ./opentelemetry-semantic-conventions
```

## 저장소와 벤치마크 {#저장소와-벤치마크}

- 메인 저장소: [opentelemetry-python][]
- Contrib 저장소: [opentelemetry-python-contrib][]

[opentelemetry-python]: https://github.com/open-telemetry/opentelemetry-python
[opentelemetry-python-contrib]: https://github.com/open-telemetry/opentelemetry-python-contrib
