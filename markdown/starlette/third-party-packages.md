<!-- 원문: https://starlette.dev/third-party-packages/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


Starlette에는 빠르게 성장하는 개발자 커뮤니티가 있으며, 이들은 Starlette에 통합되는 도구, Starlette에 의존하는 도구 등을 만들고 있습니다.

다음은 그러한 서드파티 패키지의 일부입니다.

## 플러그인

### Apitally

<a href="https://github.com/apitally/apitally-py" target="_blank">GitHub</a> |
<a href="https://docs.apitally.io/frameworks/starlette" target="_blank">문서</a>

Starlette(및 다른 프레임워크)로 만든 REST API를 위한 분석, 요청 로깅, 모니터링.

### Authlib

<a href="https://github.com/authlib/authlib" target="_blank">GitHub</a> |
<a href="https://docs.authlib.org/en/latest/" target="_blank">문서</a>

OAuth와 OpenID Connect 클라이언트 및 서버를 구축하기 위한 궁극의 Python 라이브러리. [Starlette](https://docs.authlib.org/en/stable/oauth2/client/web/starlette.html)과 통합하는 방법을 확인해 보세요.

### ChannelBox

<a href="https://github.com/Sobolev5/channel-box" target="_blank">GitHub 저장소</a>

ChannelBox는 ASGI 애플리케이션에서 웹소켓 브로드캐스팅을 위한 가벼운 솔루션입니다.
이름 있는 웹소켓 채널 그룹으로 메시지를 보낼 수 있으며 Starlette, FastAPI와 통합됩니다.

### Mangum

<a href="https://github.com/Kludex/mangum" target="_blank">GitHub</a>

AWS Lambda와 API Gateway를 위한 서버리스 ASGI 어댑터.

### Scout APM

<a href="https://github.com/scoutapp/scout_apm_python" target="_blank">GitHub</a>

애플리케이션을 계측하여 성능 병목을 찾을 수 있는
APM(애플리케이션 성능 모니터링) 솔루션.

### SpecTree

<a href="https://github.com/0b01001001/spectree" target="_blank">GitHub</a>

Python 어노테이션으로 OpenAPI 명세 문서를 생성하고 요청과 응답을 검증합니다. 보일러플레이트 코드가 적습니다(YAML 불필요).

### Starlette APISpec

<a href="https://github.com/Woile/starlette-apispec" target="_blank">GitHub</a>

Starlette용 간단한 APISpec 통합.
엔드포인트의 독스트링에 YAML 형식으로 OpenAPI (Swagger) 스키마를 선언하여
Starlette으로 만든 REST API를 문서화하세요.

### Starlette Compress

<a href="https://github.com/Zaczero/starlette-compress" target="_blank">GitHub</a>

Starlette-Compress는 Starlette에서 응답을 압축하는 빠르고 단순한 미들웨어입니다.
합리적인 기본 설정으로 ZStd, Brotli, GZip 압축 지원을 추가합니다.

### Starlette Context

<a href="https://github.com/tomwojcik/starlette-context" target="_blank">GitHub</a>

요청의 컨텍스트 데이터를 저장하고 접근할 수 있게 해 주는 Starlette용 미들웨어.
로깅과 함께 사용하면 로그가 x-request-id나 x-correlation-id와 같은 요청 헤더를 자동으로 사용하게 할 수 있습니다.

### Starlette Cramjam

<a href="https://github.com/developmentseed/starlette-cramjam" target="_blank">GitHub</a>

최소한의 요구 사항으로 **brotli**, **gzip**, **deflate** 압축 알고리즘을 사용할 수 있게 해 주는 Starlette 미들웨어.

### Starlette Prometheus

<a href="https://github.com/perdy/starlette-prometheus" target="_blank">GitHub</a>

[공식 python 클라이언트](https://github.com/prometheus/client_python)를 기반으로 [Prometheus](https://prometheus.io/) 메트릭을 노출하는 엔드포인트를 제공하는 플러그인.

### Starlette WTF

<a href="https://github.com/amorey/starlette-wtf" target="_blank">GitHub</a>

Starlette과 WTForms를 통합하는 간단한 도구. 훌륭한 Flask-WTF 라이브러리를 본떠 만들었습니다.

### Starlette-Login

<a href="https://github.com/jockerz/Starlette-Login" target="_blank">GitHub</a> |
<a href="https://starlette-login.readthedocs.io/en/stable/" target="_blank">문서</a>

Starlette용 사용자 세션 관리.
로그인, 로그아웃, 그리고 장기간에 걸친 사용자 세션 기억과 같은 일반적인 작업을 처리합니다.


### Starsessions

<a href="https://github.com/alex-oleshkevich/starsessions" target="_blank">GitHub</a>

저장소 백엔드를 사용자 정의할 수 있는 대체 세션 지원 구현.

### webargs-starlette

<a href="https://github.com/sloria/webargs-starlette" target="_blank">GitHub</a>

[webargs](https://github.com/marshmallow-code/webargs)를 기반으로 만든,
Starlette용 선언적 요청 파싱 및 검증.

타입 어노테이션을 사용해 쿼리 문자열, JSON, 폼, 헤더, 쿠키를 파싱할 수 있게
해 줍니다.

### Starception

<a href="https://github.com/alex-oleshkevich/starception" target="_blank">GitHub</a>

Starlette 앱을 위한 아름다운 예외 페이지.

### Starlette-Admin

<a href="https://github.com/jowilf/starlette-admin" target="_blank">GitHub</a> |
<a href="https://jowilf.github.io/starlette-admin" target="_blank">문서</a>

간단하고 확장 가능한 관리자 인터페이스 프레임워크.

[Tabler](https://tabler.io/)와 [Datatables](https://datatables.net/)로 만들어졌으며, 모델에 대한 완전히 사용자 정의 가능한
관리자 인터페이스를 빠르게 생성할 수 있습니다. 데이터를 다양한 형식(*CSV*, *PDF*, *Excel* 등)으로 내보내고,
`AND` 및 `OR` 조건을 포함한 복잡한 쿼리로 데이터를 필터링하고, 파일을 업로드하는 등의 작업을 할 수 있습니다.

### Vellox

<a href="https://github.com/junah201/vellox" target="_blank">GitHub</a>

GCP Cloud Functions를 위한 서버리스 ASGI 어댑터.

### adminsite

<a href="https://github.com/nimaxin/adminsite" target="_blank">GitHub</a> |
<a href="https://nimaxin.github.io/adminsite/" target="_blank">문서</a>

SQLAlchemy 2.0 모델을 위한 관리자 패널. Starlette, FastAPI 또는 Litestar에 마운트하는 하나의 ASGI 앱으로,
검색, 필터, 액션, 개별 행 단위까지의 권한, 감사 로그를 갖추고 있습니다.

## Starlette Bridge

<a href="https://github.com/tarsil/starlette-bridge" target="_blank">GitHub</a> |
<a href="https://starlette-bridge.tarsild.io/" target="_blank">문서</a>

`on_startup`과 `on_shutdown`의 사용이 중단되었지만, Starlette Bridge를 사용하면 이벤트를 선언하는
기존 방식을 계속 사용할 수 있습니다. 다만 내부적으로는 실제로 `lifespan`을 생성해 준다는
특징이 있습니다. 이렇게 하여 새로운 `Starlette`의 `lifespan` 이벤트의 무결성을 유지하면서
기존 패키지에 대한 하위 호환성을 보장합니다.

## 프레임워크

### FastAPI

<a href="https://github.com/fastapi/fastapi" target="_blank">GitHub</a> |
<a href="https://fastapi.tiangolo.com/" target="_blank">문서</a>

고성능이고, 배우기 쉽고, 빠르게 코딩할 수 있으며, 프로덕션에 바로 사용할 수 있는 웹 API 프레임워크.
**APIStar**의 이전 서버 시스템에서 영감을 받아 라우트 매개변수에 타입 선언을 사용하고, OpenAPI 명세 3.0.0 이상(JSON 스키마 포함)을 기반으로 하며, 데이터 처리에는 **Pydantic**을 사용합니다.

### Flama

<a href="https://github.com/vortico/flama" target="_blank">GitHub</a> |
<a href="https://flama.dev/" target="_blank">문서</a>

Flama는 현대적이고 견고한 **머신러닝**(ML) API를 빠르게 구축하기 위한 **데이터 과학 지향 프레임워크**입니다. 이 프레임워크의 주된 목표는 ML API의 배포를 믿기 어려울 만큼 단순하게 만드는 것입니다. Flama를 사용하면 데이터 과학자는 단 한 줄의 코드로 ML 모델을 자동으로 문서화되는 비동기 API로 빠르게 바꿀 수 있습니다. 이 모든 것이 단 몇 초면 됩니다!

Flama는 직관적인 CLI를 갖추고 있으며, **고성능** GraphQL, REST, ML API의 구축을 앞당기는 배우기 쉬운 철학을 제공합니다. 또한 ML 모델의 **자동 배포**를 제공하여, 비동기적이고 **프로덕션에 바로 사용할 수 있는** 서비스를 개발하는 데 이상적인 솔루션입니다.

### Responder

<a href="https://github.com/kennethreitz/responder" target="_blank">GitHub</a> |
<a href="https://responder.kennethreitz.org/" target="_blank">문서</a>

비동기 웹 서비스 프레임워크. 주요 기능: flask 스타일의 라우트 표현식,
yaml 지원, OpenAPI 스키마 생성, 백그라운드 작업, graphql.

### Ellar

<a href="https://github.com/python-ellar/ellar" target="_blank">GitHub</a> |
<a href="https://python-ellar.github.io/ellar/" target="_blank">문서</a>

Ellar는 빠르고 효율적이며 확장 가능한 REST API와 서버 측 애플리케이션을 구축하기 위한 ASGI 웹 프레임워크입니다. 서버 측 애플리케이션을 구축하는 데 높은 수준의 추상화를 제공하며, OOP(객체 지향 프로그래밍)와 FP(함수형 프로그래밍)의 요소를 결합했습니다. Nestjs에서 영감을 받았습니다.

세 개의 핵심 라이브러리 **Starlette**, **Pydantic**, **injector** 위에 구축되었습니다.

### Apiman

Starlette 프로젝트에 Swagger/OpenAPI 문서를 쉽게 통합하고 [SwaggerUI](http://swagger.io/swagger-ui/)와 [RedocUI](https://redocly.github.io/redoc/)를 제공하는 확장.

<a href="https://github.com/strongbugman/apiman" target="_blank">GitHub</a>

### Starlette-Babel

Babel 통합을 통해 번역, 현지화, 시간대 지원을 제공합니다.

<a href="https://github.com/alex-oleshkevich/starlette_babel" target="_blank">GitHub</a>

### Sentry

<a href="https://github.com/getsentry/sentry-python" target="_blank">GitHub</a> |
<a href="https://docs.sentry.io/platforms/python/guides/starlette/" target="_blank">문서</a>

Sentry는 소프트웨어 오류 감지 도구입니다. 성능 문제와 오류를 해결하기 위한 실행 가능한 통찰을 제공하여, 사용자가 Python 디버깅을 진단, 수정, 최적화할 수 있게 해 줍니다. 또한 Python 애플리케이션 개발을 위해 Starlette과 매끄럽게 통합됩니다. Sentry의 기능에는 오류 추적, 성능 통찰, 맥락 정보, 경보/알림이 포함됩니다.

### Shiny

<a href="https://github.com/posit-dev/py-shiny" target="_blank">GitHub</a> |
<a href="https://shiny.posit.co/py/" target="_blank">문서</a>

Starlette과 asyncio를 활용하는 Shiny를 사용하면 개발자는 반응형 프로그래밍의 힘으로 Python 웹 애플리케이션을 손쉽게 만들 수 있습니다. Shiny는 수동 상태 관리의 번거로움을 없애고, 런타임에 앱의 최적 실행 경로를 자동으로 결정하는 동시에 재렌더링을 최소화합니다. 따라서 Shiny는 가장 단순한 대시보드부터 완전한 기능을 갖춘 웹 앱까지 모든 것을 지원할 수 있습니다.
