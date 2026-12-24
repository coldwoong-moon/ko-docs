<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/additional-settings/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 추가 설정

Tempo 데이터 소스 설정의 **Additional settings** 섹션에는 대부분의 사용자가 변경할 필요가 없는 옵션이 있습니다. 이 설정은 기본적으로 접혀 있습니다.

아래쪽 화살표를 사용하여 **Additional settings** 섹션을 펼치면 이 옵션을 볼 수 있습니다.

이 페이지에서는 다음 설정을 다룹니다.

- **[Advanced HTTP settings](#advanced-http-settings)**: 쿠키 전달과 요청 타임아웃을 설정합니다
- **[Service graph](#service-graph)**: Service Graph 시각화를 위해 Prometheus 데이터 소스를 연결합니다
- **[Node graph](#node-graph)**: 트레이스 뷰 위에 노드 그래프를 활성화합니다
- **[Tempo search](#tempo-search)**: Explore에서 검색 옵션을 표시하거나 숨깁니다
- **[TraceID query](#traceid-query)**: 성능을 위해 TraceID 조회를 시간 범위로 좁힙니다
- **[Tags time range](#tags-time-range)**: 태그 및 태그 값 쿼리의 시간 윈도를 제어합니다
- **[Tag limit](#tag-limit)**: Tempo에서 가져올 최대 태그 수를 설정합니다
- **[Span bar](#span-bar)**: 스팬 막대에 기간이나 사용자 지정 태그를 표시합니다
- **[Private data source connect](#private-data-source-connect)**: 프라이빗 네트워크의 데이터 소스에 연결합니다

## Advanced HTTP settings

Grafana Proxy는 전달된 쿠키를 삭제합니다. **Allowed cookies** 필드를 사용하여 데이터 소스로 전달해야 하는 쿠키를 이름으로 지정하세요.

**Timeout** 필드는 HTTP 요청 타임아웃을 초 단위로 설정합니다.

## 서비스 그래프

**Service graph** 설정은 [Service Graph](https://grafana.com/docs/tempo/latest/metrics-from-traces/service_graphs/enable-service-graphs/) 데이터를 설정합니다.

[Service Graph](../service-graph.md)에 데이터를 표시하려면 **Data source** 설정에서 Prometheus 데이터 소스를 연결해야 합니다. 연결하지 않으면 Service Graph 쿼리는 빈 결과를 반환합니다.

연결된 Prometheus 데이터 소스에는 [Grafana Alloy](https://grafana.com/docs/tempo/latest/configuration/grafana-alloy/) 또는 [Tempo 메트릭 생성기](https://grafana.com/docs/tempo/latest/metrics-generator/service_graphs/#tempo)가 생성한 메트릭이 포함되어 있어야 합니다. 전제 조건의 전체 목록과 문제 해결 단계는 [Service Graph 및 Service Graph 보기](../service-graph.md)를 참고하세요.

!!! note

    프로비저닝된 데이터 소스(예: Grafana Cloud Traces 데이터 소스)를 복제했는데 복제된 데이터 소스의 설정에 **Service graph** 섹션이 나타나지 않으면, 복제된 데이터 소스에 같은 Tempo 백엔드 URL과 인증이 설정되어 있는지 확인하세요. Service graph 섹션은 데이터 소스가 Tempo에 성공적으로 연결할 수 있을 때만 나타납니다. 설정 단계는 [Grafana Cloud용으로 프로비저닝된 데이터 소스 복제하기](provision.md#clone-a-provisioned-data-source-for-grafana-cloud)를 참고하세요.

## 노드 그래프

**Node graph** 설정은 기본적으로 활성화되어 있지 않은 [노드 그래프 시각화](../../../visualizations/panels-visualizations/visualizations/node-graph/index.md)를 활성화합니다.

활성화하면 Grafana는 트레이스 뷰 위에 노드 그래프를 표시합니다.

## Tempo search

**Search** 설정은 [Tempo 검색](https://grafana.com/docs/tempo/latest/configuration/#search)을 설정합니다.

Tempo 인스턴스에 검색이 설정되어 있지 않은 경우 **Hide search** 설정을 지정하여 **Explore**에서 검색 쿼리 옵션을 숨길 수 있습니다.

## TraceID query

**TraceID query** 설정은 TraceID 쿼리가 실행되는 방식을 수정합니다. 시간 범위는 검색을 정의된 범위로 좁히므로 성능 문제나 타임아웃이 있을 때 사용할 수 있습니다. 이 설정은 기본적으로 비활성화되어 있습니다.

이 설정은 다음과 같이 지정할 수 있습니다.

| 이름 | 설명 |
| ---------------------------------- | ----------------------------------------------------------- |
| **Use time range in query** | TraceID 쿼리에서 시간 범위를 사용합니다. 기본값: `disabled`. |
| **Time shift for start of search** | 검색 시작 시간의 이동입니다. 기본값: `30m`. |
| **Time shift for end of search** | 검색 종료 시간의 이동입니다. 기본값: `30m`. |

## Tags time range

**Tags time range** 기능은 태그 및 태그 값 쿼리에 적용할 시간 윈도를 지정하여 이러한 요청이 실행되는 방식을 제어합니다. 다음 옵션 중 하나를 선택하여 쿼리를 제한할 수 있습니다.

| 이름 | 설명 |
| ------------------- | ---------------------------------- |
| **Last 30 minutes** | 선택한 범위의 마지막 30분입니다. |
| **Last 3 hours** | 선택한 범위의 마지막 3시간입니다. |
| **Last 24 hours** | 선택한 범위의 마지막 24시간입니다. |
| **Last 3 days** | 선택한 범위의 마지막 3일입니다. |
| **Last 7 days** | 선택한 범위의 마지막 7일입니다. |

## Tag limit

**Tag limit** 설정은 Tempo에서 가져올 태그와 태그 값의 최대 수를 수정합니다. 기본값: 5000

## Span bar

**Span bar** 설정을 사용하면 스팬 막대 행에 추가 정보를 표시할 수 있습니다.

세 가지 옵션 중 하나를 선택할 수 있습니다.

| 이름 | 설명 |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| **None** | 스팬 막대 행에 아무것도 추가하지 않습니다. |
| **Duration** | *(기본값)* 스팬 막대 행에 스팬 기간을 표시합니다. |
| **Tag** | 스팬 막대 행에 스팬 태그를 표시합니다. `component`처럼 태그 값을 가져오는 데 사용할 태그 키도 지정해야 합니다. |

## Private data source connect

!!! note

    이 기능은 Grafana Cloud에서만 사용할 수 있습니다.

프라이빗 데이터 소스 연결(PDC)을 사용하면 Grafana Cloud의 인바운드 트래픽에 네트워크를 개방하지 않고도 보안 네트워크 안의 데이터에 연결하고 쿼리할 수 있습니다.

PDC의 작동 방식에 대한 자세한 내용은 [프라이빗 데이터 소스 연결](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)을, PDC 연결을 설정하는 단계는 [Grafana 프라이빗 데이터 소스 연결(PDC) 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-grafana-private-data-source-connect-pdc)를 참고하세요.

드롭다운 목록을 사용하여 설정된 프라이빗 데이터 소스를 선택합니다. 변경한 경우 **Test & save**를 선택하여 변경 사항을 저장합니다.

**Manage private data source connect**를 사용하여 설정한 프라이빗 데이터 소스를 설정하고 관리합니다.

## 다음 단계

- [Tempo 데이터 소스 설정하기](index.md): 연결, 인증, 스트리밍 설정으로 돌아갑니다.
- [Tempo 데이터 소스 프로비저닝하기](provision.md): YAML 파일을 사용하여 Tempo 데이터 소스를 설정합니다.
- [Service Graph 및 Service Graph 보기](../service-graph.md): 서비스 의존성을 시각화하고 RED 메트릭을 모니터링합니다.
