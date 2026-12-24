<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/google-cloud-monitoring/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Google Cloud Monitoring 어노테이션

[어노테이션](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)은 그래프 위에 풍부한 이벤트 정보를 겹쳐 표시합니다. 어노테이션을 사용하여 대시보드에 중요한 이벤트, 배포, 인시던트를 표시할 수 있습니다.

## 시작하기 전에

어노테이션을 설정하기 전에 다음이 준비되어 있는지 확인합니다.

- 설정된 Google Cloud Monitoring 데이터 소스
- 어노테이션을 추가할 대시보드

## 어노테이션 제한 사항

어노테이션을 사용할 때 다음 제한 사항을 염두에 두세요.

- **성능:** 어노테이션 렌더링은 비용이 큽니다. 대시보드 성능을 유지하려면 반환되는 행 수를 제한합니다.
- **네이티브 이벤트:** Google Cloud Monitoring의 네이티브 어노테이션과 이벤트 표시는 지원되지 않습니다. 그러나 어노테이션은 Google Cloud Monitoring의 [사용자 지정 메트릭](https://cloud.google.com/monitoring/custom-metrics/)과 잘 작동합니다.

## 어노테이션 쿼리 추가하기

대시보드에 어노테이션 쿼리를 추가하려면 다음을 수행합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Annotation query**를 클릭합니다.
1. 어노테이션 쿼리의 이름을 입력합니다.
1. 어노테이션 쿼리를 바로 사용하지 않으려면 **Enabled** 확인란의 선택을 해제합니다.
1. 어노테이션 이벤트 마커의 색을 선택합니다.
1. **Show annotation controls in** 드롭다운 목록에서 옵션을 선택하여 어노테이션이 대시보드의 어디에 표시될지 제어합니다.
1. **Show in** 드롭다운 목록에서 옵션을 선택하여 어노테이션이 표시되는 패널을 제어합니다.
1. **Open query editor**를 클릭하여 **Annotation Query** 대화 상자를 엽니다.
1. **Data source** 드롭다운 목록에서 Google Cloud Monitoring 데이터 소스를 선택합니다.
1. 어노테이션 쿼리와 필드 매핑을 설정합니다.
1. (선택 사항) **Test annotation query**를 클릭하여 쿼리가 제대로 동작하는지 확인합니다.
1. 쿼리 설정을 완료했으면 **Close**를 클릭합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

## 어노테이션 쿼리 설정하기

어노테이션용 쿼리 편집기에서 메트릭과 필터를 선택하여 어떤 데이터 포인트가 어노테이션을 만들지 정의할 수 있습니다.

**Title**과 **Text** 필드는 템플릿을 지원하며 쿼리에서 반환된 데이터를 사용할 수 있습니다.

예를 들어 Title 필드에 다음 텍스트를 넣을 수 있습니다.

`{{metric.type}} has value: {{metric.value}}`

결과 예: `monitoring.googleapis.com/uptime_check/http_status has this value: 502`

## 어노테이션 패턴

어노테이션에 메트릭 데이터를 표시하려면 **Title**과 **Text** 필드에 다음 패턴을 사용합니다.

| 패턴 형식 | 설명 | 예 | 결과 |
| ------------------------ | --------------------------------- | -------------------------------- | ------------------------------------------------- |
| `{{metric.value}}` | 메트릭/포인트의 값입니다. | `{{metric.value}}` | `555` |
| `{{metric.type}}` | 전체 메트릭 유형을 반환합니다. | `{{metric.type}}` | `compute.googleapis.com/instance/cpu/utilization` |
| `{{metric.name}}` | 메트릭 이름 부분을 반환합니다. | `{{metric.name}}` | `instance/cpu/utilization` |
| `{{metric.service}}` | 서비스 부분을 반환합니다. | `{{metric.service}}` | `compute` |
| `{{metric.label.xxx}}` | 메트릭 레이블 값을 반환합니다. | `{{metric.label.instance_name}}` | `grafana-1-prod` |
| `{{resource.label.xxx}}` | 리소스 레이블 값을 반환합니다. | `{{resource.label.zone}}` | `us-east1-b` |

## 예: 업타임 체크 실패에 어노테이션 달기

업타임 체크 실패에 대한 어노테이션을 만들려면 다음을 수행합니다.

1. Google Cloud Monitoring 데이터 소스를 사용하여 어노테이션 쿼리를 추가합니다.
1. `monitoring.googleapis.com/uptime_check/check_passed` 메트릭을 선택합니다.
1. `check_passed = false`에 대한 필터를 추가합니다.
1. **Title**을 `Uptime check failed: {{metric.label.check_id}}`로 설정합니다.
1. **Text**를 `Region: {{resource.label.zone}}`로 설정합니다.

이렇게 하면 업타임 체크가 실패할 때마다 그래프에 어노테이션 마커가 만들어집니다.
