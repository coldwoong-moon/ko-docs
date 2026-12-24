<!-- 원문: https://opentelemetry.io/docs/languages/python/libraries/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 계측 라이브러리 사용하기

앱을 개발할 때 작업 속도를 높이기 위해 서드파티 라이브러리와 프레임워크를 사용할
수 있다. 이후 오픈텔레메트리(OpenTelemetry)로 앱을 계측할 때, 사용하는 서드파티
라이브러리와 프레임워크에 트레이스, 로그, 메트릭을 수동으로 추가하는 데 시간을
더 들이고 싶지 않을 수 있다.

많은 라이브러리와 프레임워크는 이미 오픈텔레메트리를 지원하거나 오픈텔레메트리
[계측](../../concepts/instrumentation/libraries.md)을 통해 지원되므로,
옵저버빌리티(observability) 백엔드로 내보낼 수 있는 텔레메트리를 생성할 수 있다.

서드파티 라이브러리나 프레임워크를 사용하는 앱 또는 서비스를 계측한다면, 다음
지침을 통해 의존성에 대해 자체 계측된 라이브러리와 계측 라이브러리를 사용하는
방법을 알아본다.

## 자체 계측된 라이브러리 사용 {#use-natively-instrumented-libraries}

라이브러리가 기본적으로 오픈텔레메트리를 지원한다면, 앱에 오픈텔레메트리 SDK를
추가하고 설정하여 해당 라이브러리에서 내보내는 트레이스, 메트릭, 로그를 수집할
수 있다.

라이브러리에서 계측을 위한 추가 구성이 필요할 수 있다. 자세한 내용은 해당
라이브러리의 문서를 참고한다.

## 계측 라이브러리 사용하기 {#계측-라이브러리-사용하기}

라이브러리가 네이티브 오픈텔레메트리 지원을 제공하지 않는다면, [계측 라이브러리](https://opentelemetry.io/docs/specs/otel/glossary/#instrumentation-library)를 사용하여 라이브러리나 프레임워크에 대한 텔레메트리 데이터를 생성할 수 있다.

예를 들어 [HTTPX용 계측 라이브러리](https://pypi.org/project/opentelemetry-instrumentation-httpx/)는 HTTP 요청을 기반으로 [스팬](../../concepts/signals/traces.md#spans)을 자동으로 생성한다.

## 설정 {#설정}

pip를 사용하여 각 계측 라이브러리를 별도로 설치할 수 있다. 예:

```sh
pip install opentelemetry-instrumentation-{instrumented-library}
```

앞의 예시에서 `{instrumented-library}`는 계측의 이름이다.

개발 버전을 설치하려면 `opentelemetry-python-contrib` 저장소를 복제하거나 포크하고 다음 명령을 실행하여 편집 가능한 설치를 한다.

```sh
pip install -e ./instrumentation/opentelemetry-instrumentation-{integration}
```

설치한 후에는 계측 라이브러리를 초기화해야 한다. 각 라이브러리에는 보통 고유한 초기화 방법이 있다.

## HTTPX 계측 예제 {#httpx-계측-예제}

`httpx` 라이브러리로 만든 HTTP 요청을 계측하는 방법은 다음과 같다.

먼저 pip로 계측 라이브러리를 설치한다.

```sh
pip install opentelemetry-instrumentation-httpx
```

다음으로 인스트루멘터를 사용하여 모든 클라이언트의 요청을 자동으로 추적한다.

```python
import httpx
from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor

url = "https://some.url/get"
HTTPXClientInstrumentor().instrument()

with httpx.Client() as client:
     response = client.get(url)

async with httpx.AsyncClient() as client:
     response = await client.get(url)
```

### 계측 끄기 {#계측-끄기}

필요하다면 `uninstrument_client` 메서드를 사용하여 특정 클라이언트나 모든 클라이언트의 계측을 해제할 수 있다. 예:

```python
import httpx
from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor

HTTPXClientInstrumentor().instrument()
client = httpx.Client()

# Uninstrument a specific client
HTTPXClientInstrumentor.uninstrument_client(client)

# Uninstrument all clients
HTTPXClientInstrumentor().uninstrument()
```

## 사용 가능한 계측 라이브러리 {#사용-가능한-계측-라이브러리}

오픈텔레메트리가 만든 계측 라이브러리의 전체 목록은 [opentelemetry-python-contrib][] 저장소에서 확인할 수 있다.

[레지스트리](https://opentelemetry.io/ecosystem/registry/?language=python&component=instrumentation)에서 사용할 수 있는 더 많은 계측을 찾을 수도 있다.

## 다음 단계 {#다음-단계}

계측 라이브러리를 설정한 후에는 사용자 정의 텔레메트리 데이터를 수집하기 위해 코드에 직접 [계측](instrumentation.md)을 추가할 수 있다.

하나 이상의 텔레메트리 백엔드로 [텔레메트리 데이터를 내보내기](exporters.md) 위해 적절한 익스포터를 구성할 수도 있다.

[Python용 제로 코드 계측](../../zero-code/python/index.md)도 확인할 수 있다.

[opentelemetry-python-contrib]: https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation#readme
