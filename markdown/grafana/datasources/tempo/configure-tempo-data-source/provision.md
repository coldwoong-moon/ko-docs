<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/provision/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Tempo 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 Tempo 데이터 소스를 정의하고 설정할 수 있습니다.

Git 같은 버전 관리를 사용하여 파일 변경 사항을 추적하고 관리할 수 있습니다. 필요에 따라 변경 사항을 업데이트하거나 되돌릴 수 있습니다.

!!! note

    YAML을 통한 프로비저닝은 주로 자체 관리형 Grafana 인스턴스에 사용됩니다.

프로비저닝과 사용 가능한 설정 옵션에 대한 자세한 내용은 [Grafana 프로비저닝](../../../administration/provisioning/index.md#data-sources)을 참고하세요.

## 프로비저닝된 데이터 소스

프로비저닝된 데이터 소스는 Grafana UI에서 수정할 수 없습니다. 설정 양식은 읽기 전용이며 **Save & test** 버튼이 **Test**로 바뀝니다(연결을 테스트할 수는 있지만 변경 사항을 저장할 수는 없습니다).

변경하려면 다음 중 하나를 수행하세요.

- **데이터 소스 복제:** 같은 유형의 새 데이터 소스를 만들고 프로비저닝된 데이터 소스의 설정을 복사합니다. 자세한 단계는 [Grafana Cloud용으로 프로비저닝된 데이터 소스 복제하기](#clone-a-provisioned-data-source-for-grafana-cloud)를 참고하세요.
- **프로비저닝 파일 업데이트:** YAML 설정 파일을 편집하고 Grafana를 다시 시작하거나 프로비저닝 시스템이 변경 사항을 반영할 때까지 기다립니다. 트레이스에서 로그로의 스팬 시간 이동을 포함한 모든 설정은 YAML을 편집하여 변경할 수 있습니다.

## 예제 파일

이 예제 프로비저닝 YAML 파일은 Tempo 데이터 소스 UI에서 사용할 수 있는 옵션에 해당하는 설정을 지정합니다. `grafana-pyroscope-datasource`를 Pyroscope 데이터 소스의 실제 UID로 바꾸고, 다른 `datasource Uid` 값이 실제로 프로비저닝된 것과 일치하는지 확인하세요.

```yaml
apiVersion: 1

datasources:
  - name: Tempo
    type: tempo
    uid: EbPG8fYoz
    url: http://localhost:3200
    access: proxy
    basicAuth: false
    jsonData:
      tracesToLogsV2:
        # Field with an internal link pointing to a logs data source in Grafana.
        # datasourceUid value must match the uid value of the logs data source.
        datasourceUid: 'loki'
        spanStartTimeShift: '-1h'
        spanEndTimeShift: '1h'
        tags: [{ key: 'job' }, { key: 'instance' }, { key: 'pod' }, { key: 'namespace' }]
        filterByTraceID: false
        filterBySpanID: false
        customQuery: true
        query: 'method="$${__span.tags.method}"'
      tracesToMetrics:
        datasourceUid: 'prom'
        spanStartTimeShift: '-1h'
        spanEndTimeShift: '1h'
        tags: [{ key: 'service.name', value: 'service' }, { key: 'job' }]
        queries:
          - name: 'Sample query'
            query: 'sum(rate(traces_spanmetrics_latency_bucket{$$__tags}[5m]))'
      tracesToProfiles:
        datasourceUid: 'grafana-pyroscope-datasource'
        tags: [{ key: 'job' }, { key: 'instance' }, { key: 'pod' }, { key: 'namespace' }]
        profileTypeId: 'process_cpu:cpu:nanoseconds:cpu:nanoseconds'
        customQuery: true
        query: 'method="$${__span.tags.method}"'
      serviceMap:
        datasourceUid: 'prometheus'
      nodeGraph:
        enabled: true
      search:
        hide: false
      traceQuery:
        timeShiftEnabled: true
        spanStartTimeShift: '-1h'
        spanEndTimeShift: '1h'
      spanBar:
        type: 'Tag'
        tag: 'http.path'
      streamingEnabled:
        search: true
        metrics: true
```

개별 설정에 대한 자세한 내용은 다음을 참고하세요.

- [트레이스에서 로그로의 상관관계 설정하기](configure-trace-to-logs.md): `tracesToLogsV2` 블록
- [트레이스에서 메트릭으로의 상관관계 설정하기](configure-trace-to-metrics.md): `tracesToMetrics` 블록
- [트레이스에서 프로파일로의 상관관계 설정하기](configure-trace-to-profiles.md): `tracesToProfiles` 블록
- [추가 설정](additional-settings.md): `serviceMap`, `nodeGraph`, `search`, `traceQuery`, `spanBar` 블록

## Grafana Cloud용으로 프로비저닝된 데이터 소스 복제하기

Grafana Cloud에 설정 파일로 프로비저닝된 데이터 소스가 있으면 해당 데이터 소스를 복제한 다음 Grafana UI에서 새 데이터 소스를 편집할 수 있습니다.

예를 들어 Grafana Cloud에 프로비저닝된 Tempo 데이터 소스의 트레이스에서 로그로 설정을 편집하려는 경우, 데이터 소스를 복제하여 traceID 및 spanID 필터링을 활성화할 수 있습니다.

프로비저닝된 데이터 소스를 복제하려면 다음 단계를 따르세요.

1. Grafana Cloud Portal에서 뷰어 [Cloud Access Policy 토큰](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-policies/)을 만들고, 복제하려는 데이터 유형에 대한 읽기 권한이 최소한 있는지 확인합니다.
1. 복제하려는 것과 같은 유형의 [새 데이터 소스를 만듭니다](index.md#add-a-new-data-source).
1. 기존 프로비저닝된 데이터 소스의 모든 설정을 새 데이터 소스에 복사하고, 비밀번호는 직접 만든 API 키로 바꿉니다.

    가장 쉬운 방법은 한 브라우저 창에는 프로비저닝된 데이터 소스를, 다른 창에는 새로 만든 데이터 소스를 여는 것입니다.

HTTP 및 Auth 섹션의 세부 정보를 복사하고, Password 필드에 Cloud Access Policy 토큰을 붙여 넣고, 원하는 다른 옵션을 변경한 후 데이터 소스를 저장하고 테스트할 수 있습니다.

## 다음 단계

- [Tempo 데이터 소스 설정하기](index.md): 연결, 인증, 스트리밍 설정으로 돌아갑니다.
- [트레이스에서 로그로의 상관관계 설정하기](configure-trace-to-logs.md): 스팬에서 로그로의 이동을 설정합니다.
- [추가 설정](additional-settings.md): Service graph, 노드 그래프, 검색, 기타 설정을 지정합니다.
