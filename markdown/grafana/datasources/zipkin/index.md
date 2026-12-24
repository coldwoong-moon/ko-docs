<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/zipkin/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Zipkin 데이터 소스

마이크로서비스 깊숙한 곳에서 요청이 극도로 느려지거나 실패하면 [Zipkin](https://zipkin.io/)이 그 위치를 정확히 보여 줍니다. Zipkin은 요청이 서비스에서 서비스로 이동하는 과정을 따라가는 오픈 소스 분산 추적 시스템이므로 추측하지 않고 병목 지점을 정확히 찾아낼 수 있습니다.

Zipkin 데이터 소스는 이러한 트레이스를 Grafana로 바로 가져옵니다. 로그, 메트릭과 함께 트레이스를 쿼리하고 시각화하여 지연 시간 병목을 찾고, 서비스 전반에서 요청을 따라가고, 서비스 간 의존성을 매핑할 수 있습니다. Grafana에는 이 데이터 소스가 사전 설치되어 제공되므로 바로 트레이스 탐색을 시작할 수 있습니다.

Grafana 13.2부터 Zipkin은 Grafana 릴리스와 독립적으로 업데이트를 받을 수 있도록 독립형 플러그인으로 패키징됩니다. 자세한 내용은 [플러그인 업데이트](#plugin-updates)를 참고하세요.

## 지원되는 기능

| 기능 | 지원 여부 |
| ----------- | --------- |
| 트레이스 | 예 |
| 메트릭 | 아니요 |
| 로그 | 아니요 |
| 경보 | 아니요 |
| 어노테이션 | 아니요 |

## 시작하기

다음 페이지는 Zipkin 데이터 소스를 시작하는 데 도움이 됩니다.

- [Zipkin 데이터 소스 설정하기](configure/index.md)
- [Zipkin 쿼리 편집기](query-editor/index.md)
- [템플릿 변수](template-variables/index.md)
- [문제 해결](troubleshooting/index.md)

## 추가 기능

데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 트레이스 쿼리하기
- [트레이스에서 로그로](configure/index.md#trace-to-logs) 통합을 사용하여 트레이스에서 관련 로그로 이동하기
- [트레이스에서 메트릭으로](configure/index.md#trace-to-metrics) 통합을 사용하여 트레이스에서 관련 메트릭으로 이동하기
- [노드 그래프](../../visualizations/panels-visualizations/visualizations/node-graph/index.md) 시각화를 활성화하여 서비스 의존성 보기
- [변환](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md)을 추가하여 쿼리 결과 조작하기

## 플러그인 업데이트

Grafana v13.2부터 Zipkin 데이터 소스는 Grafana OSS와 Enterprise 모두에 사전 설치되는 독립형 플러그인입니다. 이를 통해 Grafana 릴리스와 독립적으로 더 자주 업데이트할 수 있습니다. Grafana는 서버를 재시작할 때마다 플러그인 카탈로그를 자동으로 확인하고 최신 버전을 설치합니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](../../setup-grafana/configure-grafana/index.md)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트하기:** Grafana를 재시작하지 않고 언제든지 **Administration > Plugins** 페이지에서 업데이트합니다.

독립형 플러그인에는 Grafana 12.3.0 이상이 필요합니다. Grafana 13.1 이하에 번들로 포함된 Zipkin 데이터 소스는 이전과 같이 계속 작동합니다. 이러한 버전은 외부화의 영향을 받지 않습니다.

Grafana 12.3.x부터 13.1.x까지를 실행하는 사용자는 Grafana 13.2로 업그레이드하기 전에 최신 기능을 원하는 경우 플러그인 카탈로그에서 독립형 플러그인을 설치할 수 있습니다. 이러한 버전에서 독립형 플러그인을 사용하려면 [설정 파일](../../setup-grafana/configure-grafana/index.md)에 다음을 추가합니다.

```ini
[plugin.zipkin]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = zipkin
; Or install a specific version:
; preinstall_sync = zipkin@<version>
```

!!! note

    Grafana Cloud에서는 Grafana가 Zipkin 플러그인을 관리하며 자동으로 업데이트됩니다.

## 관련 자료

- [공식 Zipkin 문서](https://zipkin.io/)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
