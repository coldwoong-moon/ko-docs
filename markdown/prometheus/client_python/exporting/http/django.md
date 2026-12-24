<!-- 원문: https://prometheus.github.io/client_python/exporting/http/django/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Django

Prometheus를 [Django](https://www.djangoproject.com/)와 함께 사용하려면 제공된 뷰 클래스를 사용해 앱에 메트릭 엔드포인트를 추가할 수 있습니다.

```python
# urls.py

from django.urls import path
from prometheus_client.django import PrometheusDjangoView

urlpatterns = [
    # ... any other urls that you want
    path("metrics/", PrometheusDjangoView.as_view(), name="prometheus-metrics"),
    # ... still more urls
]
```

기본적으로 환경 변수 `PROMETHEUS_MULTIPROC_DIR`이 설정되어 있으면 다중 프로세스 지원이 활성화됩니다. 뷰 인수를 통해 이를 재정의할 수 있습니다.

```python
from django.conf import settings

urlpatterns = [
    path(
        "metrics/",
        PrometheusDjangoView.as_view(
            multiprocess_mode=settings.YOUR_SETTING  # or any boolean value
        ),
        name="prometheus-metrics",
    ),
]
```

다중 프로세스에 대한 전체 지침은 [여기](../../multiprocess/index.md)에서 제공합니다.

# django-prometheus

포함된 `PrometheusDjangoView`는 자체 메트릭을 처음부터 정의하려는 경우에 유용합니다.

Django 애플리케이션을 위한 미리 만들어진 다양한 모니터링 메트릭을 얻고 모델 모니터링 같은 유틸리티의 이점을 쉽게 누리고 싶다면, 대신 [django-prometheus](https://github.com/django-commons/django-prometheus/)라는 외부 패키지를 사용할 수 있습니다.
