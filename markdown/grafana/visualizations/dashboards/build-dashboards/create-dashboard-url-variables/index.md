<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/create-dashboard-url-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 URL 변수

대시보드 URL [변수](../../variables/index.md)를 사용하면 대시보드 URL을 공유할 때 더 많은 맥락을 제공할 수 있습니다.

예를 들어 다음과 같은 기본 대시보드 URL을 공유할 수 있습니다.

```
https://${your-domain}/path/to/your/dashboard
```

이렇게 하면 다른 사람이 대시보드로 이동할 수 있지만, 제공할 수 있는 유용한 맥락은 전달되지 않습니다.

대신 대시보드 URL에 쿼리 매개변수로 전달되는 대시보드 변수를 추가하여 다음과 같은 URL을 제공할 수 있습니다.

```
https://${your-domain}/path/to/your/dashboard?var-example=value
```

이렇게 하면 누군가 대시보드로 이동할 때 추가 맥락을 제공할 수 있습니다.

## 쿼리 매개변수로 사용하는 변수

Grafana는 `var-` 접두사가 붙은 쿼리 문자열 매개변수를 해당 대시보드의 변수로 해석합니다.

예를 들면 다음과 같습니다.

```
https://${your-domain}/path/to/your/dashboard?var-example=value
```

이 URL에서 쿼리 매개변수 `var-example=value`는 값이 `value`인 대시보드 변수 `example`을 나타냅니다.

### 한 변수의 여러 값

여러 값을 전달하려면 각 값마다 변수 매개변수를 한 번씩 반복합니다.

```
https://${your-domain}/path/to/your/dashboard?var-example=value1&var-example=value2
```

Grafana는 `var-example=value1&var-example=value2`를 두 값 `value1`과 `value2`를 가진 대시보드 변수 `example`로 해석합니다.

### 예제

[Grafana Play의 이 대시보드](https://play.grafana.org/d/000000074/alerting?var-app=backend&var-server=backend_01&var-server=backend_03&var-interval=1h)는 여러 값을 가진 변수 `server`와 각각 하나의 값을 가진 변수 `app` 및 `interval`을 전달합니다.

## 필터와 그룹화 차원

필터는 사용할 수 있는 차원을 데이터 소스에 자동으로 쿼리하고 사용자가 대시보드에서 필터와 그룹화 차원을 동적으로 추가하거나 제거할 수 있게 해 줍니다.
이를 통해 지정한 데이터 소스를 사용하는 모든 메트릭 쿼리에 대시보드 전체 필터를 빠르게 적용할 수 있습니다.
그룹화 함수를 사용하면 데이터를 키별로 그룹화하여 나눌 수 있습니다.

자세한 내용은 [Filter and Group by 문서](../filter-group-by/index.md)를 참고하세요.

필터를 쿼리 매개변수로 전달하려면 변수 구문을 사용하여 필터를 전달합니다. 그런 다음 키, 연산자, 값을 파이프로 구분된 목록으로 제공합니다.

예를 들면 다음과 같습니다.

```
https://${your-domain}/path/to/your/dashboard?var-filter=example_key|=|example_value
```

이 URL에서 쿼리 매개변수 `var-filter=key|=|value`는 `example_key` 키, `=` 연산자, `example_value` 값을 사용하여 설정된 필터를 적용합니다.

!!! note

    필터가 있는 URL을 공유할 때는 URL을 인코딩해야 합니다. 앞의 예제에서 파이프(`|`)는 `%7C`로, 등호 연산자(`=`)는 `%3D`로 바꿉니다.

### 예제

[Grafana Play의 이 대시보드](https://play.grafana.org/d/canvvlh/filter-variables?orgId=1&from=now-1h&to=now&var-filter=job%7C%3D%7Cecommerce-prod%2Fcartservice)는 필터 값 `job = ecommerce-prod/cartservice`를 가진 필터 변수 `filter`를 전달합니다.

## URL을 사용한 시간 범위 제어

대시보드 URL에 다음 쿼리 매개변수를 제공하여 대시보드의 시간 범위를 제어할 수 있습니다.

- `from` - 시간 범위의 하한을 ms, epoch 또는 상대 시간으로 정의합니다.
- `to` - 시간 범위의 상한을 ms, epoch 또는 상대 시간으로 정의합니다.
- `time`과 `time.window` - `time-time.window/2`부터 `time+time.window/2`까지의 시간 범위를 정의합니다. 두 매개변수 모두 `ms`로 지정해야 합니다. 예를 들어 `?time=1500000000000&time.window=10000`은 1499999995000부터 1500000005000까지의 10초 시간 범위가 됩니다`.
- `timezone` - 시간대를 정의합니다. 예: `timezone=Europe/Madrid`.

이들은 변수가 아니므로 `var-` 접두사가 필요하지 않습니다.

다음 예제는 최근 5분의 시간 범위를 가진 대시보드를 보여 줍니다.

```
https://${your-domain}/path/to/your/dashboard?from=now-5m&to=now
```

## 대시보드 링크의 변수

대시보드 설정에서 대시보드 링크를 만들 때 다음 옵션을 선택하면 현재 대시보드 변수를 링크에 포함할 수 있습니다.

[그림: 변수 옵션이 선택된 대시보드 링크 페이지](https://grafana.com/media/docs/grafana/dashboards/screenshot-dashboard-link-variables-11.1.png)

대시보드 링크에 변수를 추가하는 단계는 [대시보드 링크 관리하기](../manage-dashboard-links/index.md)를 참고하세요.
