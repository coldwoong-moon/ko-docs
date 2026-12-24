<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/jaeger/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Jaeger 데이터 소스

[Jaeger](https://www.jaegertracing.io/)는 오픈 소스 엔드투엔드 분산 추적 시스템입니다. Jaeger 데이터 소스를 사용하여 트레이스를 쿼리하고 시각화하며, 서비스 의존성을 탐색하고, 트레이스를 로그 및 메트릭과 연관 지을 수 있습니다.

Grafana OSS와 Enterprise에는 모두 Jaeger 데이터 소스가 미리 설치되어 제공되므로 설치할 것이 없습니다. 이 데이터 소스는 Grafana 릴리스와 독립적으로 업데이트되는 독립형 플러그인으로 패키징되어 있습니다. 자세한 내용은 [플러그인 업데이트](#plugin-updates)를 참고하세요.

## 지원되는 기능

| 기능 | 지원 여부 |
| ----------- | --------- |
| 트레이스 | 예 |
| 메트릭 | 아니요 |
| 로그 | 아니요 |
| 경보 | 아니요 |
| 어노테이션 | 아니요 |

## 시작하기

다음 문서는 Jaeger 데이터 소스를 설정하고 사용하는 데 도움이 됩니다.

- [Jaeger 데이터 소스 설정하기](configure/index.md)
- [Jaeger 쿼리 편집기](query-editor/index.md)
- [Jaeger 데이터 소스 문제 해결하기](troubleshooting/index.md)

## 플러그인 업데이트

Grafana v13.2부터 Jaeger 데이터 소스는 독립형 플러그인이며, Grafana OSS와 Enterprise 모두에 미리 설치되어 있습니다. 이를 통해 데이터 소스는 Grafana 릴리스와 독립적으로 업데이트를 받을 수 있습니다. Grafana는 서버를 다시 시작할 때마다 플러그인 카탈로그를 자동으로 확인하고 최신 버전을 설치합니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](../../setup-grafana/configure-grafana/index.md)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트하기:** Grafana를 재시작하지 않고 언제든지 **Administration > Plugins** 페이지에서 업데이트합니다.

독립형 플러그인에는 Grafana 12.3.0 이상이 필요합니다. Grafana 12.2 이하에 번들로 포함된 Jaeger 데이터 소스는 이전과 같이 계속 작동합니다. 이러한 버전은 이 변경의 영향을 받지 않습니다.

Grafana 12.3.x부터 13.1.x까지를 실행하는 경우 Grafana 13.2로 업그레이드하기 전에 플러그인 카탈로그에서 독립형 플러그인을 설치하여 최신 기능을 사용할 수 있습니다. 이러한 버전에서 독립형 플러그인을 사용하려면 [설정 파일](../../setup-grafana/configure-grafana/index.md)에 다음을 추가합니다.

```ini
[plugin.jaeger]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = jaeger
; Or install a specific version:
; preinstall_sync = jaeger@<version>
```

## 추가 기능

데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 트레이스를 쿼리합니다.
- [노드 그래프 시각화](../../visualizations/panels-visualizations/visualizations/node-graph/index.md)를 활성화하여 트레이스 구조와 서비스 의존성을 표시합니다.
- [트레이스에서 로그로](configure/index.md#trace-to-logs) 기능을 설정하여 스팬을 Loki 또는 Splunk의 로그 항목에 연결합니다.
- [트레이스에서 메트릭으로](configure/index.md#trace-to-metrics) 기능을 설정하여 트레이스에서 관련 메트릭으로 이동합니다.
- 파생 필드를 사용하여 [로그](../loki/configure/index.md#derived-fields)에서, 또는 이그젬플러를 사용하여 [메트릭](../../fundamentals/exemplars/index.md)에서 Jaeger 트레이스로 연결합니다.

## 관련 자료

- [공식 Jaeger 문서](https://www.jaegertracing.io/docs/)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
