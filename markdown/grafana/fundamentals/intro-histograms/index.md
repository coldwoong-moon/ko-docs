<!-- 원문: https://grafana.com/docs/grafana/latest/fundamentals/intro-histograms/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 히스토그램과 히트맵 소개

히스토그램은 수치 데이터의 분포를 그래픽으로 표현한 것입니다. 값을 버킷(때로는 빈(bin)이라고도 합니다)으로 묶은 다음 각 버킷에 몇 개의 값이 들어가는지 셉니다.

히스토그램은 실제 값을 그래프로 그리는 대신 버킷을 그래프로 그립니다. 각 막대는 버킷을 나타내고, 막대 높이는 해당 버킷의 구간에 들어간 값의 빈도(예: 개수)를 나타냅니다.

## 히스토그램 예제

이 *히스토그램*은 몇 개 시계열의 값 분포를 보여 줍니다. 대부분의 값이 240~300 사이에 있고 260~280 사이에서 정점을 이루는 것을 쉽게 볼 수 있습니다.

[그림: 히스토그램 예제](https://grafana.com/static/img/docs/v43/heatmap_histogram.png)

다음은 사람들의 키 분포를 보여 주는 예제입니다.

[그림: 막대 차트 예제](https://grafana.com/static/img/docs/histogram-panel/histogram-example-v8-0.png)

히스토그램 시각화 옵션에 대한 자세한 내용은 [히스토그램](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/histogram/)을 참고하세요.

히스토그램은 특정 시간 범위의 *값 분포*만 봅니다. 히스토그램의 문제는 시간에 따른 분포의 추세나 변화를 볼 수 없다는 점입니다. 이때 히트맵이 유용합니다.

## 히트맵

*히트맵*은 시간에 따른 히스토그램과 같으며, 각 시간 조각이 자체 히스토그램을 나타냅니다. 막대 높이로 빈도를 표현하는 대신 셀을 사용하고, 버킷에 있는 값의 개수에 비례하여 셀에 색을 입힙니다.

이 예제에서는 어떤 값이 더 흔하고 시간에 따라 어떤 추세를 보이는지 명확하게 알 수 있습니다.

[그림: 히트맵 예제](https://grafana.com/static/img/docs/v43/heatmap_histogram_over_time.png)

히트맵 시각화 옵션에 대한 자세한 내용은 [히트맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/heatmap/)을 참고하세요.

## 미리 버킷으로 나눈 데이터

Elasticsearch(Histogram 버킷 집계 사용)나 Prometheus([histogram](https://prometheus.io/docs/concepts/metric_types/#histogram) 메트릭 유형을 사용하고 *Format as* 옵션을 Heatmap으로 설정)처럼 시간에 따른 히스토그램을 지원하는 데이터 소스가 여럿 있습니다. 하지만 일반적으로 버킷 경계를 나타내는 이름을 가진 시리즈를 반환하거나 경계의 오름차순으로 정렬된 시리즈를 반환한다는 요구 사항을 충족하면 어떤 데이터 소스든 사용할 수 있습니다.

## 원시 데이터와 집계 데이터

히트맵을 일반 시계열 데이터(미리 버킷으로 나누지 않은 데이터)와 함께 사용하는 경우, 데이터가 이미 시계열 백엔드에서 집계된 경우가 많다는 점을 염두에 두는 것이 중요합니다. 대부분의 시계열 쿼리는 원시 샘플 데이터를 반환하지 않고, 대신 집계 함수(보통 평균)와 결합된 시간 간격별 그룹화나 maxDataPoints 제한을 포함합니다.

물론 이는 모두 쿼리의 시간 범위에 따라 다릅니다. 하지만 중요한 점은 Grafana가 수행하는 히스토그램 버킷 분류가 이미 집계되고 평균을 낸 데이터에 대해 이루어질 수 있다는 것을 아는 것입니다. 더 정확한 히트맵을 얻으려면 메트릭 수집 중에 버킷 분류를 하거나, 데이터를 Elasticsearch 또는 원시 데이터에 대한 히스토그램 버킷 분류를 지원하는 다른 데이터 소스에 저장하는 것이 좋습니다.

더 많은 데이터 포인트를 반환하도록 쿼리에서 시간별 그룹화를 제거하거나 낮추면(또는 maxDataPoints를 높이면) 히트맵이 더 정확해지지만, 브라우저의 CPU와 메모리에 큰 부담을 줄 수 있으며, 데이터 포인트 수가 지나치게 많아지면 멈추거나 충돌할 수도 있습니다.
