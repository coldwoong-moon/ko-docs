<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/opentsdb/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# OpenTSDB 데이터 소스

OpenTSDB는 HBase 위에 구축된 오픈 소스 시계열 데이터베이스입니다. OpenTSDB 데이터 소스를 사용하여 시계열 데이터에서 메트릭을 시각화하고, 경보를 만들고, 대시보드를 구축할 수 있습니다.

Grafana OSS와 Enterprise에는 모두 OpenTSDB가 미리 설치되어 제공되므로 설치할 것이 없습니다. 이 데이터 소스는 이제 Grafana 릴리스와 독립적으로 업데이트되는 독립형 플러그인으로 패키징되어 있습니다. 자세한 내용은 [플러그인 업데이트](#plugin-updates)를 참고하세요.

## 지원되는 기능

OpenTSDB 데이터 소스는 다음 기능을 지원합니다.

| 기능 | 지원 여부 | 참고 |
| ------------------ | --------- | -------------------------------------------------------------------- |
| 메트릭 쿼리 | 예 | 집계, 다운샘플링, 필터링으로 시계열 데이터를 쿼리합니다 |
| 경보 | 예 | OpenTSDB 쿼리를 기반으로 경보 규칙을 만듭니다 |
| 어노테이션 | 예 | 메트릭별 또는 전역 어노테이션을 사용하여 그래프에 이벤트를 겹쳐 표시합니다 |
| 템플릿 변수 | 예 | 쿼리에서 동적 변수를 사용합니다 |
| Explore | 예 | 대시보드 없이 임시로 데이터를 탐색합니다 |

## 지원되는 OpenTSDB 버전

이 데이터 소스는 OpenTSDB 버전 2.1부터 2.4까지 지원합니다. 일부 기능은 특정 버전에서만 사용할 수 있습니다.

| 기능 | 최소 버전 |
| ------------- | --------------- |
| 필터 | 2.2 |
| 채우기 정책 | 2.2 |
| 명시적 태그 | 2.3 |

## 시작하기

다음 문서는 OpenTSDB 데이터 소스를 시작하는 데 도움이 됩니다.

- [OpenTSDB 데이터 소스 설정하기](configure/index.md) - 인증을 설정하고 OpenTSDB에 연결합니다.
- [OpenTSDB 쿼리 편집기](query-editor/index.md) - 집계, 다운샘플링, 필터링을 사용하는 쿼리를 만들고 편집합니다.
- [템플릿 변수](template-variables/index.md) - OpenTSDB 변수로 동적 대시보드를 만듭니다.
- [문제 해결](troubleshooting/index.md) - 일반적인 설정 및 쿼리 오류를 해결합니다.

## 플러그인 업데이트

Grafana v13.2부터 OpenTSDB 데이터 소스는 독립형 플러그인이며, Grafana OSS와 Enterprise 모두에 미리 설치되어 있습니다. 이를 통해 Grafana 릴리스와 독립적으로 더 자주 업데이트할 수 있습니다. Grafana는 서버를 다시 시작할 때마다 플러그인 카탈로그를 자동으로 확인하고 최신 버전을 설치합니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](../../setup-grafana/configure-grafana/index.md)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트하기:** Grafana를 재시작하지 않고 언제든지 **Administration > Plugins** 페이지에서 업데이트합니다.

독립형 플러그인에는 Grafana 12.3.0 이상이 필요합니다. Grafana 12.2 이하에 번들로 포함된 OpenTSDB 데이터 소스는 이전과 같이 계속 작동합니다. 이러한 버전은 외부화의 영향을 받지 않습니다.

Grafana 12.3.x부터 13.1.x까지를 실행하는 사용자는 Grafana 13.2로 업그레이드하기 전에 최신 기능을 원하는 경우 플러그인 카탈로그에서 독립형 플러그인을 설치할 수 있습니다. 이러한 버전에서 독립형 플러그인을 사용하려면 [설정 파일](../../setup-grafana/configure-grafana/index.md)에 다음을 추가합니다.

```ini
[plugin.opentsdb]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = opentsdb
; Or install a specific version:
; preinstall_sync = opentsdb@<version>
```

## 추가 기능

OpenTSDB 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- [어노테이션](annotations/index.md)을 추가하여 OpenTSDB 이벤트를 그래프에 겹쳐 표시합니다.
- 동적 대시보드를 위해 [템플릿 변수](template-variables/index.md)를 설정하고 사용합니다.
- 시계열 쿼리를 기반으로 [경보](alerting/index.md) 규칙을 설정합니다.
- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 OpenTSDB 데이터를 조사합니다.

## 관련 자료

- [공식 OpenTSDB 문서](http://opentsdb.net/docs/build/html/index.html)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
