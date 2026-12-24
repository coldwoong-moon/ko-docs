<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/variables/built-in-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 내장 변수

Grafana에는 쿼리 편집기의 표현식에서 사용할 수 있는 내장 변수가 있습니다.
이러한 변수는 전역 범위이므로 모든 대시보드에서 사용할 수 있습니다.
이 페이지에서는 변수를 알파벳순으로 나열하고 정의합니다.
대부분의 변수는 쿼리, 대시보드 링크, 패널 링크, 데이터 링크에서 유용하지만, `$__url_time_range` 같은 일부 변수는 쿼리 편집기가 아니라 링크에서만 사용하도록 만들어졌습니다.

## `$__dashboard`

이 변수는 현재 대시보드의 이름입니다.

## `$__from` 및 `$__to`

Grafana에는 내장 시간 범위 변수 `$__from`과 `$__to`가 있습니다.
기본적으로 항상 epoch 밀리초로 보간되지만 날짜 형식을 제어할 수 있습니다.

| 구문 | 예제 결과 | 설명 |
| ------------------------ | ------------------------ | ------------------------------------------- |
| `${__from}` | 1594671549254 | Unix 밀리초 epoch |
| `${__from:date}` | 2020-07-13T20:19:09.254Z | 인수 없음, 기본값은 ISO 8601/RFC 3339 |
| `${__from:date:iso}` | 2020-07-13T20:19:09.254Z | ISO 8601/RFC 3339 |
| `${__from:date:seconds}` | 1594671549 | Unix 초 epoch |
| `${__from:date:YYYY-MM}` | 2020-07 | `:` 문자를 포함하지 않는 모든 사용자 지정 [날짜 형식](https://momentjs.com/docs/#/displaying/). 브라우저 시간을 사용합니다. UTC에는 `:date` 또는 `:date:iso`를 사용합니다 |

위 구문은 `${__to}`에서도 동작합니다.

이 변수는 URL에서도 사용할 수 있습니다. 예를 들어 여섯 시간 전부터 현재 시간까지의 시간 범위를 보여 주는 대시보드로 사용자를 보낼 수 있습니다. `https://play.grafana.org/d/000000016/time-series-graphs?orgId=1&from=now-6h&to=now`

## `$__interval`

`$__interval` 변수는 InfluxDB, MySQL, Postgres, MSSQL에서 시간별로 그룹화하는 매개변수로, Elasticsearch에서 날짜 히스토그램 간격으로, Graphite에서 *summarize* 함수 매개변수로 사용할 수 있습니다.

Grafana는 쿼리에서 시간별로 그룹화하는 데 사용할 수 있는 간격을 자동으로 계산합니다. 그래프가 표시할 수 있는 것보다 데이터 포인트가 많으면 더 큰 간격으로 그룹화할수록 쿼리가 더 효율적입니다. 3개월 분량의 데이터를 볼 때 10초 단위보다 1일 단위로 그룹화하는 것이 더 효율적입니다. 그래프는 똑같이 보이고 쿼리는 더 빠릅니다. Grafana는 시간 범위와 그래프 너비(픽셀)로 `$__interval`을 계산합니다.

대략적인 계산: `(to - from) / resolution`

예를 들어 시간 범위가 1시간이고 그래프가 전체 화면이면 간격은 `2m`로 계산될 수 있으며, 포인트는 2분 간격으로 그룹화됩니다. 시간 범위가 6개월이고 그래프가 전체 화면이면 간격은 `1d`(1일)일 수 있으며, 포인트는 일 단위로 그룹화됩니다.

InfluxDB 데이터 소스에서 레거시 변수 `$interval`은 같은 변수입니다. 대신 `$__interval`을 사용해야 합니다.

InfluxDB와 Elasticsearch 데이터 소스에는 간격을 하드코딩하거나 `>` 구문(예: `>10m`)을 사용하여 `$__interval` 변수의 최소 제한을 설정하는 데 사용하는 `Group by time interval` 필드가 있습니다.

## `$__interval_ms`

이 변수는 시간 간격 형식의 문자열이 아니라 밀리초 단위의 `$__interval` 변수입니다. 예를 들어 `$__interval`이 `20m`이면 `$__interval_ms`는 `1200000`입니다.

## `$__name`

이 변수는 **Singlestat** 패널에서만 사용할 수 있으며 Options 탭의 접두사 또는 접미사 필드에서 사용할 수 있습니다. Grafana는 이 변수를 시리즈 이름이나 별칭으로 대체합니다.

!!! note

    **Singlestat** 패널은 Grafana 8.0부터 더 이상 사용할 수 없습니다.

## `$__namespace`

이 변수는 Grafana가 현재 조직을 식별하기 위해 내부적으로 사용하는 Kubernetes 네임스페이스입니다. Grafana Cloud에서는 값이 `stacks-123`일 수 있습니다. 자체 관리형 Grafana에서는 기본 조직의 경우 `default`이고 다른 조직의 경우 `org-<id>`입니다. `/apis/<group>/<version>/namespaces/${__namespace}/<resource>`처럼 조직 네임스페이스가 필요한 API URL에서 이 변수를 사용합니다.

!!! note

    이 변수는 대시보드에서만 보간됩니다. Explore, 경보 규칙 쿼리 편집기, 대시보드 밖의 다른 뷰에서는 작성된 그대로 남습니다.

## `$__org`

이 변수는 현재 조직의 ID입니다.
`${__org.name}`은 현재 조직의 이름입니다.

## `$__user`

`${__user.id}`는 현재 사용자의 ID입니다.
`${__user.login}`은 현재 사용자의 로그인 핸들입니다.
`${__user.email}`은 현재 사용자의 이메일입니다.

## `$__range`

현재 Prometheus와 Loki 데이터 소스에서만 지원됩니다. 이 변수는 현재 대시보드의 범위를 나타냅니다. `to - from`으로 계산됩니다. `$__range_ms`와 `$__range_s`라는 밀리초 및 초 표현이 있습니다.

## `$__rate_interval`

현재 Prometheus 데이터 소스에서만 지원됩니다. rate 함수에서 `$__rate_interval` 변수를 사용합니다. 자세한 내용은 [Prometheus 쿼리 변수](../../../datasources/prometheus/template-variables/index.md#use-__rate_interval)를 참고하세요.

## `$__rate_interval_ms`

이 변수는 시간 간격 형식의 문자열이 아니라 밀리초 단위의 `$__rate_interval` 변수입니다. 예를 들어 `$__rate_interval`이 `20m`이면 `$__rate_interval_ms`는 `1200000`입니다.

## `$__theme`

`$__theme` 변수는 색, 글꼴, 테두리 반경처럼 현재 Grafana 테마의 값을 반환합니다.
이를 사용하면 고정된 색 값 없이도 라이트 테마와 다크 테마 모두에서 콘텐츠가 Grafana의 나머지 부분과 어울리도록 스타일을 지정할 수 있습니다.

`${__theme.<PATH>}` 구문을 사용하여 변수 이름 뒤에 테마 값의 경로를 추가합니다.
다음 표는 일반적인 경로와 다크 테마에서의 값을 나열합니다.

| 구문                                           | 예제 결과                    |
| ------------------------------------------------ | --------------------------------- |
| `${__theme.colors.mode}`                         | `dark`                            |
| `${__theme.colors.text.primary}`                 | `rgb(204, 204, 220)`              |
| `${__theme.colors.text.secondary}`               | `rgba(204, 204, 220, 0.65)`       |
| `${__theme.colors.background.secondary}`         | `#22252b`                         |
| `${__theme.colors.border.weak}`                  | `rgba(204, 204, 220, 0.12)`       |
| `${__theme.colors.success.text}`                 | `#6ccf8e`                         |
| `${__theme.typography.fontFamilyMonospace}`      | `'Roboto Mono', monospace`        |
| `${__theme.typography.size.sm}`                  | `12px`                            |
| `${__theme.typography.fontWeightMedium}`         | `500`                             |
| `${__theme.shape.radius.default}`                | `6px`                             |
| `${__theme.shadows.z1}`                          | `0px 1px 2px rgba(1, 4, 9, 0.75)` |
| `${__theme.visualization.hues.0.shades.2.color}` | `#F2495C`                         |

의미론적 색 `primary`, `secondary`, `info`, `success`, `warning`, `error`에는 각각 `main`, `shade`, `text`, `border`, `transparent`, `borderTransparent`, `contrastText` 색조가 있습니다. 예: `${__theme.colors.warning.border}`.

[텍스트 시각화](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/text/)의 다음 HTML은 테마의 성공 색으로 상태 배지를 표시합니다.

```html
<span
  style="padding: 2px 8px; color: ${__theme.colors.success.text}; border: 1px solid ${__theme.colors.success.border}; border-radius: ${__theme.shape.radius.pill}"
>
  Healthy
</span>
```

`$__theme`을 사용할 때는 다음 사항에 유의하세요.

- **값은 현재 테마를 따름:** 변수는 Grafana가 보간할 때 활성화된 테마의 값을 반환합니다. 예를 들어 텍스트 시각화는 사용자가 라이트 테마와 다크 테마 사이를 전환하는 즉시 업데이트됩니다. 다른 위치에서는 대시보드를 새로 고칠 때처럼 다음에 보간될 때 새 값을 반영합니다.
- **단일 값만 해석됨:** 경로는 색이나 크기 같은 단일 값에서 끝나야 합니다. `${__theme.colors}` 같은 값 그룹의 경로, `${__theme.colors.nope}` 같은 없는 경로, 경로가 없는 `${__theme}`는 리터럴 텍스트로 남으므로 오타를 찾을 수 있습니다.
- **단위는 값의 일부:** 대부분의 크기는 `12px`처럼 단위를 포함합니다. 일부는 숫자만 반환합니다. 예를 들어 `${__theme.typography.fontSize}`는 `14`를 반환합니다. 직접 단위를 추가할 수 있습니다: `${__theme.typography.fontSize}px`.
- **픽셀 글꼴 크기에는 `typography.size` 사용:** 제목과 본문 텍스트 같은 테마의 텍스트 스타일은 페이지의 기본 글꼴 크기에 상대적인 단위인 `rem`으로 글꼴 크기를 설정합니다. 픽셀 단위의 글꼴 크기에는 `${__theme.typography.size.sm}` 또는 `xs`, `md`, `lg`를 사용합니다.
- **시각화 색에는 hues 사용:** `${__theme.visualization.hues.<HUE>.shades.<SHADE>.color}`를 사용합니다. 여기서 `<HUE>`는 `0`부터 `5`까지(빨강, 주황, 노랑, 초록, 파랑, 보라)이고 `<SHADE>`는 `0`(가장 밝음)부터 `4`(가장 어두움)까지입니다. 예를 들어 `${__theme.visualization.hues.2.shades.3.color}`는 `#F2CC0C`를 반환합니다.
- **간격은 사용할 수 없음:** 항상 `8`을 반환하는 `${__theme.spacing.gridSize}`를 사용하여 곱합니다. 예를 들어 `calc(${__theme.spacing.gridSize}px * 2)`는 `16px`를 반환합니다.

## `$timeFilter` 또는 `$__timeFilter`

`$timeFilter` 변수는 활성 시간 범위 선택을 표현식으로 반환합니다. 예를 들어 시간 범위 간격 `Last 7 days`의 표현식은 `time > now() - 7d`입니다.

다음을 포함하여 여러 곳에서 사용됩니다.

- InfluxDB 데이터 소스의 `WHERE` 절. 쿼리 편집기 모드에서는 Grafana가 InfluxDB 쿼리에 자동으로 추가합니다. 텍스트 편집기 모드에서는 수동으로 추가할 수 있습니다: `WHERE $timeFilter`.
- Azure Monitor 데이터 소스의 Log Analytics 쿼리.
- MySQL, Postgres, MSSQL의 SQL 쿼리.
- `$__timeFilter` 변수는 MySQL 데이터 소스에서 사용됩니다.

## `$__timezone`

`$__timezone` 변수는 활성 시간대 선택을 반환하며, `utc` 또는 `America/New_York` 같은 IANA 시간대 데이터베이스의 항목입니다.

활성 시간대 선택이 *Browser Time*이면 Grafana는 브라우저 시간대를 확인하려고 시도합니다.

## `$__url_time_range`

`$__url_time_range` 변수는 현재 대시보드 시간 범위를 URL 쿼리 매개변수로 반환합니다.
쿼리 편집기가 아니라 데이터 링크와 패널 링크에서 사용하도록 만들어졌습니다.

이 변수는 `from=1607687293000&to=1607687293100` 같은 문자열로 확장되며, 값은 현재 시간 범위 선택과 일치하는 Unix 밀리초 타임스탬프입니다.

URL을 구성할 때는 `?` 또는 `&` 구분자를 직접 포함해야 합니다.

| 사용법 | 예제 결과 |
| ----- | -------------- |
| `https://example.com/d/abc?${__url_time_range}`         | `https://example.com/d/abc?from=1594671549254&to=1594672349254`         |
| `https://example.com/d/abc?orgId=1&${__url_time_range}` | `https://example.com/d/abc?orgId=1&from=1594671549254&to=1594672349254` |

현재 시간 범위를 유지하면서 다른 대시보드로 연결하려면 다음 패턴을 따르세요.

```text
https://your-grafana/d/other-dashboard?${__url_time_range}
```

현재 대시보드의 변수 값도 전달하려면 다음 패턴을 따르세요.

```text
https://your-grafana/d/other-dashboard?{__url_time_range}&var-host= {host}
```

!!! note

    `$__url_time_range`는 항상 Unix 밀리초 epoch 타임스탬프를 사용합니다.
    특정 형식으로 시간 범위의 시작이나 끝만 포함하려면 대신 [`$__from`과 `$__to` 변수](#__from-and-__to)를 사용하세요.
