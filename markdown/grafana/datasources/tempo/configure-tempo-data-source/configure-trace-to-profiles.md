<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/configure-trace-to-profiles/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 트레이스에서 프로파일로의 상관관계 설정하기

트레이스에서 프로파일로의 연결을 사용하면 트레이스의 스팬에서 [Grafana Pyroscope](https://grafana.com/docs/pyroscope/latest/)의 프로파일링 데이터로 직접 이동할 수 있습니다. 설정하면 스팬 세부 정보 뷰에 **Profiles for this span** 버튼과 포함된 플레임 그래프가 나타납니다.

## 시작하기 전에

트레이스에서 프로파일로의 연결을 설정하려면 다음이 필요합니다.

- Grafana에 설정된 [Tempo 데이터 소스](index.md)
- Grafana에 설정된 [Grafana Pyroscope 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/pyroscope/)
- 스팬에 `pyroscope.profile.id` 어트리뷰트가 포함되도록 [OpenTelemetry 스팬 프로파일링 브리지](https://grafana.com/docs/pyroscope/latest/configure-client/trace-span-profiles/)로 계측된 애플리케이션
- Grafana의 Editor 또는 Admin 권한

!!! note

    프로비저닝된 데이터 소스는 Grafana UI에서 수정할 수 없습니다. Grafana Cloud Traces(Grafana Cloud에 미리 설정된 트레이싱 데이터 소스)를 사용하는 경우 설정은 읽기 전용입니다. 트레이스에서 프로파일로의 연결을 설정하려면 [데이터 소스를 복제](provision.md#clone-a-provisioned-data-source-for-grafana-cloud)하여 편집 가능한 사본을 만들거나, 자체 관리형 인스턴스의 경우 프로비저닝 파일을 업데이트하세요. 자세한 내용은 [프로비저닝](#provisioning) 섹션을 참고하세요.

Trace to profiles를 사용하면 트레이스와 프로파일을 연결하는 기능이 추가되어 Grafana에서 서로 다른 신호를 연관시킬 수 있습니다.

**Trace to profiles**를 사용하면 Grafana Pyroscope 데이터 소스를 트레이싱 데이터에 연결할 수 있습니다. 설정하면 이 연결을 통해 **Explore**에서 트레이스 스팬으로부터 프로파일 데이터에 대한 쿼리를 실행할 수 있습니다. 각 스팬은 쿼리로 연결됩니다. 링크를 클릭하면 분할 패널에서 쿼리가 실행됩니다. 태그가 설정되어 있으면 Grafana는 스팬 어트리뷰트 값을 쿼리에 동적으로 삽입합니다. 쿼리는 (스팬 시작 시간 - 60)부터 (스팬 종료 시간 + 60초)까지의 시간 범위에 대해 실행됩니다.

연결된 프로파일이 있는 각 스팬 세부 정보 섹션에도 포함된 플레임 그래프가 삽입됩니다. 이를 통해 현재 뷰를 벗어나지 않고도 각 스팬의 리소스 소비를 플레임 그래프 시각화로 볼 수 있습니다.

[동영상](https://www.youtube.com/watch?v=AG8VzfFMLxo)

트레이스에서 프로파일로의 기능을 설정하는 방법은 두 가지입니다.

- 기본 쿼리가 있는 기본 설정을 사용합니다. 또는
- 템플릿 언어를 사용하여 트레이스나 스팬의 변수를 보간할 수 있는 사용자 지정 쿼리를 설정합니다.

[그림: Tempo 데이터 소스의 Traces to profiles 섹션](https://grafana.com/media/docs/grafana/data-sources/tempo/tempo-data-source-trace-to-profiles.png)

### 시작하기 전에

Trace to profiles를 사용하려면 다음이 필요합니다.

- Pyroscope 인스턴스에 연결된 [Grafana Pyroscope 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/pyroscope/).
- 이 페이지에 설명된 Trace to profiles 설정이 지정된 Tempo 데이터 소스.
- 다음 세 가지 모두로 계측된 애플리케이션:
    1. **프로파일링**: 프로파일링 데이터를 Pyroscope로 보내는 Pyroscope SDK 또는 Grafana Alloy. 설정 안내는 [프로파일을 보내도록 클라이언트 설정하기](https://grafana.com/docs/pyroscope/latest/configure-client/)를 참고하세요.
    1. **트레이싱**: 트레이스 데이터를 Tempo로 보내는 OpenTelemetry SDK. 설정 안내는 [OpenTelemetry 시작하기 문서](https://opentelemetry.io/docs/getting-started/)를 참고하세요.
    1. **스팬 프로파일링 브리지**: 프로파일링 데이터를 트레이스 스팬과 연결하는 언어별 OpenTelemetry 통합 패키지. 이 패키지가 없으면 트레이스와 프로파일은 서로 연결되지 않은 독립적인 신호입니다. 언어별 설정 안내는 [스팬 프로파일로 트레이싱과 프로파일링 연결하기](https://grafana.com/docs/pyroscope/latest/configure-client/trace-span-profiles/)를 참고하세요.

### 기본 설정 사용하기

기본 설정을 사용하려면 다음 단계를 따르세요.

1. 왼쪽 메뉴에서 **Connections** > **Data sources**를 선택합니다.
1. **Data source** 목록에서 설정된 Tempo 데이터 소스를 선택합니다.
1. **Traces to profiles** 섹션까지 아래로 스크롤합니다.
1. **Data source** 드롭다운에서 Pyroscope 데이터 소스를 선택합니다.
1. 선택 사항: 쿼리에서 사용할 태그를 하나 이상 추가합니다. 비워 두면 기본값 `service.name` 및 `service.namespace`가 사용됩니다.

    트레이스에서 프로파일로 가는 스팬 링크가 나타나려면 설정한 태그가 스팬 어트리뷰트나 리소스에 있어야 합니다.

    선택적으로 태그의 새 이름을 설정할 수 있습니다. 태그 이름에 점이 있고 대상 데이터 소스가 레이블에 점을 허용하지 않는 경우 유용합니다. 이 경우 `service.name`을 `service_name`으로 다시 매핑할 수 있습니다.

1. 쿼리에서 사용할 프로파일 유형을 선택합니다. 드롭다운을 선택하고 메뉴에서 옵션을 선택합니다.

    쿼리가 유효하려면 프로파일 유형이나 앱을 선택해야 합니다. 쿼리가 실행될 때 프로파일 유형이나 앱이 선택되어 있지 않으면 Grafana는 데이터를 표시하지 않습니다.

1. **Save and Test**를 선택합니다.

Pyroscope 데이터 소스를 설정했는데 프로파일 데이터를 사용할 수 없거나 **Profiles for this span** 버튼과 포함된 플레임 그래프가 보이지 않으면 스팬 태그에 `pyroscope.profile.id` 키-값 쌍이 있는지 확인하세요.

### 사용자 지정 쿼리 설정하기 {#configure-custom-query-traces-profiles}

설정에 사용자 지정 쿼리를 사용하려면 다음 단계를 따르세요.

1. 왼쪽 메뉴에서 **Connections** > **Data sources**를 선택합니다.
1. **Data source** 목록에서 설정된 Tempo 데이터 소스를 선택합니다.
1. **Traces to profiles** 섹션까지 아래로 스크롤합니다.
1. **Data source** 드롭다운에서 Pyroscope 데이터 소스를 선택합니다.
1. 선택 사항: 쿼리에서 사용할 태그를 선택합니다. 비워 두면 기본값 `service.name` 및 `service.namespace`가 사용됩니다.

    이 태그는 사용자 지정 쿼리에서 `${__tags}` 변수로 사용할 수 있습니다. 이 변수는 매핑된 태그를 데이터 소스에 적합한 구문의 목록으로 보간합니다. 스팬에 있는 태그만 포함됩니다. 없는 태그는 생략됩니다.

    태그의 이름을 설정할 수도 있습니다. 태그 이름은 태그 이름에 점이 있고 대상 데이터 소스가 레이블에 점을 허용하지 않는 경우 유용합니다. 예를 들어 `service.name`을 `service_name`으로 다시 매핑할 수 있습니다. 여기에서 태그를 매핑하지 않아도 쿼리에서 모든 태그를 사용할 수 있습니다. 예: `method="${__span.tags.method}"`. [사용자 지정 쿼리 변수](index.md#custom-query-variables)에 대해 더 알아보세요.

1. 쿼리에서 사용할 프로파일 유형을 선택합니다. 드롭다운을 선택하고 메뉴에서 옵션을 선택합니다.
1. 사용자 지정 쿼리를 입력하려면 **Use custom query**를 켭니다.
1. 프로파일 데이터를 쿼리하는 데 사용할 사용자 지정 쿼리를 지정합니다. 다양한 변수를 사용하여 쿼리를 현재 스팬과 관련되게 만들 수 있습니다. 유효하지 않은 쿼리가 만들어지지 않도록 모든 변수가 비어 있지 않은 값으로 보간되는 경우에만 링크가 표시됩니다. `$__tags` 키워드를 사용하여 설정된 태그를 보간할 수 있습니다.
1. **Save and Test**를 선택합니다.

### 설정 옵션

다음 표는 **Trace to profiles** 설정의 옵션을 설명합니다.

| 설정 이름 | 설명 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data source | 대상 데이터 소스를 정의합니다. Pyroscope \[프로파일링\] 데이터 소스를 선택할 수 있습니다. |
| Tags | 프로파일 쿼리에서 사용할 태그를 정의합니다. 기본값: `cluster`, `hostname`, `namespace`, `pod`, `service.name`, `service.namespace`. 예를 들어 대상 데이터 소스에서 점이 허용되지 않는 경우 이름에서 점을 제거하도록 태그 이름을 변경할 수 있습니다. 예를 들어 `http.status`를 `http_status`에 매핑합니다. |
| Profile type | 쿼리에서 사용할 프로파일 유형을 정의합니다. |
| Use custom query | 보간이 있는 사용자 지정 쿼리의 사용을 전환합니다. |
| Query | 사용자 지정 쿼리를 작성하는 입력란입니다. 변수 보간을 사용하여 스팬의 변수로 쿼리를 사용자 지정합니다. |

## 프로비저닝

데이터 소스 YAML 파일에서 `tracesToProfiles` 블록을 사용하여 트레이스에서 프로파일로의 설정을 프로비저닝할 수 있습니다. 모든 Tempo 설정을 포함한 전체 프로비저닝 YAML 예제는 [Tempo 데이터 소스 프로비저닝하기](provision.md)를 참고하세요.

## 통합 확인하기

트레이스에서 프로파일로의 연결을 설정한 후 통합을 확인합니다.

1. **Explore**를 열고 Tempo 데이터 소스를 선택합니다.
1. 쿼리를 실행하여 트레이스를 불러옵니다.
1. 스팬을 펼치고 스팬 세부 정보에 **Profiles for this span** 버튼이 나타나는지 확인합니다.
1. 버튼을 클릭하고 프로파일링 데이터가 있는 포함된 플레임 그래프가 로드되는지 확인합니다.

## 문제 해결

트레이스에서 프로파일로 가는 링크가 나타나지 않거나 플레임 그래프가 비어 있으면 문제 해결 안내서의 [트레이스에서 로그/메트릭/프로파일로 연결 문제](https://grafana.com/docs/grafana/latest/datasources/tempo/troubleshooting/#trace-to-logsmetricsprofiles-issues)를 참고하세요. 추가 진단 단계는 Pyroscope 문서의 [트레이스에서 프로파일로의 연결 문제 해결하기](https://grafana.com/docs/pyroscope/latest/configure-client/trace-span-profiles/)를 참고하세요.

설정 필드가 회색으로 표시되어 있으면 데이터 소스가 프로비저닝된 것입니다. YAML로 설정을 업데이트하는 방법은 [프로비저닝](#provisioning) 섹션을 참고하세요.

## 다음 단계

- [트레이스에서 로그로의 상관관계 설정하기](configure-trace-to-logs.md): 스팬에서 Loki의 관련 로그로 이동합니다.
- [트레이스에서 메트릭으로의 상관관계 설정하기](configure-trace-to-metrics.md): 스팬을 Prometheus의 메트릭 쿼리에 연결합니다.
- [Tempo 데이터 소스 프로비저닝하기](provision.md): YAML 파일을 사용하여 Tempo 데이터 소스를 설정합니다.
