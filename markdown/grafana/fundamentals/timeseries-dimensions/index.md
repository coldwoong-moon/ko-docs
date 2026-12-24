<!-- 원문: https://grafana.com/docs/grafana/latest/fundamentals/timeseries-dimensions/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 시계열 차원

[시계열 소개](../timeseries/index.md#time-series-databases)에서는 *태그*라고도 하는 *레이블*의 개념을 소개합니다.

> TSDB의 또 다른 기능은 *태그*를 사용하여 측정값을 필터링하는 기능입니다. 각 데이터 포인트에는 측정이 이루어진 위치와 같은 컨텍스트 정보를 추가하는 태그가 레이블로 지정됩니다.

시계열 데이터에는 단일 시리즈보다 많은 데이터가 들어 있는 경우가 많으며, 이는 여러 시계열의 집합입니다. 많은 Grafana 데이터 소스가 이러한 유형의 데이터를 지원합니다.

[그림: 위치별 기온](https://grafana.com/static/img/docs/example_graph_multi_dim.png)

일반적인 경우는 하나 이상의 추가 속성을 차원으로 갖는 측정값에 대해 단일 쿼리를 실행하는 것입니다. 예를 들어 위치 속성과 함께 기온 측정값을 쿼리합니다. 이 경우 단일 쿼리에서 여러 시리즈가 반환되며, 각 시리즈는 고유한 위치를 차원으로 갖습니다.

시계열 집합에서 고유한 시리즈를 식별하기 위해 Grafana는 차원을 *레이블*에 저장합니다.

## 레이블

Grafana의 각 시계열은 선택적으로 레이블을 가집니다. 레이블은 차원을 식별하기 위한 키/값 쌍의 집합입니다. 예를 들어 레이블은 `{location=us}` 또는 `{country=us,state=ma,city=boston}`일 수 있습니다. 시계열 집합에서는 이름과 레이블의 조합이 각 시리즈를 식별합니다. 예를 들어 `temperature {country=us,state=ma,city=boston}`은 미국 보스턴 시의 기온 값 시리즈를 식별할 수 있습니다.

시계열 데이터의 여러 소스는 차원을 기본적으로 저장하거나, 데이터를 차원으로 추출할 수 있게 하는 일반적인 저장 패턴을 가지고 있습니다.

시계열 데이터베이스(TSDB)는 보통 차원을 기본적으로 지원합니다. Prometheus도 차원을 *레이블*에 저장합니다. Graphite나 OpenTSDB 같은 TSDB에서는 대신 *태그*라는 용어를 사용합니다.

SQL과 같은 테이블 데이터베이스에서 이러한 차원은 일반적으로 쿼리의 `GROUP BY` 매개변수입니다.

## 테이블 형식의 여러 차원

테이블 응답을 반환하는 SQL 또는 SQL과 유사한 데이터베이스에서 추가 차원은 보통 쿼리 응답 테이블의 열로 표현됩니다.

### 단일 차원

예를 들어 다음과 같은 쿼리를 생각해 보겠습니다.

```sql
SELECT BUCKET(StartTime, 1h), AVG(Temperature) AS Temp, Location FROM T
  GROUP BY BUCKET(StartTime, 1h), Location
  ORDER BY time asc
```

이 쿼리는 데이터 유형이 각각 시간, 숫자, 문자열인 세 개의 열이 있는 테이블을 반환합니다.

| StartTime | Temp | Location |
| --------- | ---- | -------- |
| 09:00     | 24   | LGA      |
| 09:00     | 20   | BOS      |
| 10:00     | 26   | LGA      |
| 10:00     | 22   | BOS      |

이 테이블 형식은 *긴(long)* 형식의 시계열이며 *tall* 형식이라고도 합니다. 타임스탬프가 반복되고 Location 값도 반복됩니다. 이 경우 집합에는 `Temp {Location=LGA}`와 `Temp {Location=BOS}`로 식별되는 두 개의 시계열이 있습니다.

집합에서 개별 시계열을 추출할 때는 시간 유형의 열 `StartTime`을 시계열의 시간 인덱스로, 숫자 유형의 열 `Temp`를 시리즈 이름으로 사용하고, 문자열 유형의 `Location` 열의 이름과 값으로 Location=LGA와 같은 레이블을 만듭니다.

### 여러 차원

예를 들어 `GROUP BY BUCKET(StartTime, 1h), Location, Sensor`처럼 쿼리가 둘 이상의 문자열 열을 선택하고 그룹화하도록 업데이트되면 추가 차원이 더해집니다.

| StartTime | Temp | Location | Sensor |
| --------- | ---- | -------- | ------ |
| 09:00     | 24   | LGA      | A      |
| 09:00     | 24.1 | LGA      | B      |
| 09:00     | 20   | BOS      | A      |
| 09:00     | 20.2 | BOS      | B      |
| 10:00     | 26   | LGA      | A      |
| 10:00     | 26.1 | LGA      | B      |
| 10:00     | 22   | BOS      | A      |
| 10:00     | 22.2 | BOS      | B      |

이 경우 차원을 나타내는 레이블은 문자열 유형의 두 열 `Location`과 `Sensor`에 따라 두 개의 키를 갖습니다. 이 데이터에서는 `Temp {Location=LGA,Sensor=A}`, `Temp {Location=LGA,Sensor=B}`, `Temp {Location=BOS,Sensor=A}`, `Temp {Location=BOS,Sensor=B}`의 네 시리즈가 나옵니다.

!!! note

    버전 7.1 기준으로 둘 이상의 차원은 현재 Azure Monitor 서비스의 Logs 쿼리에서만 지원됩니다.

!!! note

    여러 차원은 Grafana에서 여러 경보에 매핑되는 방식으로 지원되지 않으며, 단일 경보에 대한 여러 조건으로 처리됩니다.
    자세한 내용은 [여러 시리즈가 있는 경보 만들기](../../alerting/alerting-rules/create-grafana-managed-rule.md#single-and-multi-dimensional-rule) 문서를 참고하세요.

### 여러 값

SQL과 유사한 데이터 소스의 경우 차원으로 사용할 추가 문자열 열의 유무와 관계없이 둘 이상의 숫자 열을 선택할 수 있습니다. 예를 들면 `AVG(Temperature) AS AvgTemp, MAX(Temperature) AS MaxTemp`입니다. 이를 여러 차원과 결합하면 많은 시리즈가 생길 수 있습니다. 여러 값을 선택하는 것은 현재 시각화에만 사용하도록 설계되었습니다.

테이블 형식의 시계열과 차원 추출 방식에 대한 추가 기술 정보는 [시계열로서의 데이터 프레임에 대한 개발자 문서](https://grafana.com/developers/plugin-tools/key-concepts/data-frames#data-frames-as-time-series)에서 확인할 수 있습니다.
