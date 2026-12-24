<!-- 원문: https://opentelemetry.io/docs/zero-code/python/operator/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 오픈텔레메트리 오퍼레이터로 자동 계측 주입하기

쿠버네티스에서 Python 서비스를 실행한다면 [오픈텔레메트리 오퍼레이터](https://github.com/open-telemetry/opentelemetry-operator)를 활용하여 각 서비스를 직접 수정하지 않고도 자동 계측을 주입할 수 있다. [자세한 내용은 오픈텔레메트리 오퍼레이터 자동 계측 문서를 참고한다.](https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/)

## Python 관련 주제 {#python-관련-주제}

### 바이너리 휠이 있는 라이브러리 {#바이너리-휠이-있는-라이브러리}

계측하거나 계측 라이브러리에서 필요로 하는 일부 Python 패키지에는 바이너리 코드가 함께 제공될 수 있다. 예를 들어 `grpcio`와 `psutil`(`opentelemetry-instrumentation-system-metrics`에서 사용)이 그렇다.

바이너리 코드는 특정 C 라이브러리 버전(glibc 또는 musl)과 특정 Python 버전에 묶여 있다. [오픈텔레메트리 오퍼레이터](https://github.com/open-telemetry/opentelemetry-operator)는 glibc C 라이브러리를 기반으로 하는 단일 Python 버전용 이미지를 제공한다. 이를 사용하려면 Python 자동 계측을 위한 자체 오퍼레이터 도커 이미지를 빌드해야 할 수 있다.

오퍼레이터 v0.113.0부터는 glibc와 musl 기반 자동 계측을 모두 포함하는 이미지를 빌드하고 [런타임에 구성](https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/#annotations-python-musl)할 수 있다.

### Django 애플리케이션 {#django-애플리케이션}

Django처럼 자체 실행 파일로 실행되는 애플리케이션은 배포 파일에 두 개의 환경 변수를 설정해야 한다.

- `PYTHONPATH`: Django 애플리케이션 루트 디렉터리의 경로. 예: "/app"
- `DJANGO_SETTINGS_MODULE`: Django 설정 모듈의 이름. 예: "myapp.settings"

### gevent 애플리케이션 {#gevent-애플리케이션}

OpenTelemetry Python 1.37.0/0.58b0 릴리스부터 배포 파일에서 `OTEL_PYTHON_AUTO_INSTRUMENTATION_EXPERIMENTAL_GEVENT_PATCH` 환경 변수를 `patch_all`로 설정하면, 자동 계측 코드는 자신을 초기화하기 전에 같은 이름의 gevent 몽키 패치 메서드를 호출한다.
