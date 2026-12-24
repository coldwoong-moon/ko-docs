<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/logs/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 로그

*로그*는 시스템이나 애플리케이션이 생성한 이벤트나 메시지의 구조화된 기록입니다. 즉, 시스템이나 앱의 상태 업데이트가 담긴 일련의 텍스트 레코드입니다. 일반적으로 타임스탬프, 메시지, 그리고 기록된 이벤트의 심각도 같은 컨텍스트 정보를 포함합니다.

로그 시각화는 Elastic, Influx, Loki처럼 로그를 지원하는 데이터 소스의 이러한 레코드를 표시합니다. 로그 시각화는 기본적으로 타임스탬프, 로그 상태를 나타내는 색이 지정된 문자열, 로그 줄 본문, 그리고 생성된 정보를 분석하는 데 도움이 되는 접을 수 있는 로그 이벤트를 보여 줍니다.

[그림: 로그 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-logs-v12.3.png)

로그 줄 세부 정보가 열려 있으면 다음 추가 옵션을 사용할 수 있습니다.

- Assistant에서 로그 줄 설명하기
- 로그 줄로 스크롤하기
- 로그 줄 표시하기 또는 숨기기
- 클립보드에 복사하기
- 짧은 링크 복사하기
- 압축 보기로 전환하기
- 오른쪽에 고정하기

[그림: 로그 아이콘](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-logs-options-v12.3.png)

처음 세 옵션은 로그 줄 세부 정보나 로그 줄 메뉴에서 접근할 수 있습니다.

[그림: 로그 줄 메뉴](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-log-line-menu-v12.3.png)

[Grafana Play: 로그 패널](https://play.grafana.org/d/6NmftOxZz/)

일반적으로 로그는 관련 프로세스의 로그 출력을 표시하기 위해 그래프 시각화와 함께 사용합니다. 웹사이트 중단이나 코드 실패처럼 애플리케이션이나 시스템에 인시던트가 발생하면 로그 시각화를 사용하여 무엇이 언제, 심지어 왜 잘못되었는지 파악할 수 있습니다.

## 로그 시각화 설정하기

다음 동영상은 로그 시각화를 만드는 과정을 안내합니다. 일부 설정을 맞춤 설정하는 방법과 로그 시각화의 주의 사항도 배울 수 있습니다.

[동영상](https://www.youtube.com/watch?v=jSSi_x-fD_8)

## 지원되는 데이터 형식

로그 시각화는 Loki, Elastic, InfluxDB 같은 데이터 소스의 쿼리처럼 로그 유형 데이터셋에서 가장 잘 작동합니다.

권장되는 데이터플레인 로그 형식은 `timestamp` 시간 필드와 `body` 문자열 필드를 사용합니다. 선택적인 `severity`, `id`, `labels` 필드도 포함할 수 있습니다.

첫 번째 필드가 시간 유형이고 그 뒤에 문자열, 숫자, 시간 필드가 오기만 하면 다른 데이터 소스에서 레거시 로그 형식의 데이터를 만들 수도 있습니다. 맨 앞의 시간 필드는 로그를 정렬하고 타임스탬프를 지정하는 데 사용되며, 데이터에 다른 시간 유형 필드가 포함되어 있으면 기록된 레코드의 요소로 포함됩니다.

두 번째 필드는 시간, 숫자, 문자열 필드 여부와 관계없이 로그 레코드 제목으로 사용됩니다. 보통 두 번째 필드는 여러 문자열 요소가 포함된 텍스트 필드이지만, 메시지 수준(또는 `lvl`)이 있으면 [로그 수준 통합](../../../explore/logs-integration.md#log-level)에 설명된 대로 시각화가 그 값을 사용하여 레코드에 색을 추가합니다.

이후의 필드는 각 로그 레코드 안에 접힙니다.

시각화에 렌더링되는 로그 줄의 수를 제한하려면 패널 **Query options**의 **Max data points** 설정을 사용할 수 있습니다. 해당 옵션이 설정되어 있지 않으면 일반적으로 데이터 소스가 자체 기본 제한을 적용합니다.

### 예제

| Time | TitleMessage | Element1 | Element2 | Element3 |
| ------------------- | -------------------- | -------- | -------- | ------------------- |
| 2023-02-01 12:00:00 | title=Log1 lvl=info | 1 | server2 | 2023-02-01 11:00:00 |
| 2023-02-01 11:30:00 | title=Log1 lvl=error | 1 | server2 | 2023-02-01 11:00:00 |
| 2023-02-01 11:00:00 | title=Log1 lvl=trace | 1 | server2 | 2023-02-01 11:00:00 |

[그림: 로그 예제](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-logs-example2-v12.3.png)

## 로그 수준

Grafana는 첫 번째로 일치하는 `level`, `detected_level`, `lvl`, `loglevel` 레이블에서 로그 수준을 결정하고 그에 따라 색을 업데이트합니다. 로그에 이러한 레이블이 없으면 Grafana는 내용이 지원되는 표현식 중 하나와 일치하는지 확인합니다. Grafana가 로그 수준을 결정할 수 없으면 해당 줄을 **unknown** 로그 수준으로 시각화합니다. [지원되는 로그 수준과 로그 수준 약어 및 표현식의 매핑](../../../explore/logs-integration.md#log-level)을 참고하세요.

## 설정 옵션

다음 절에서는 이 시각화의 패널 편집기 창에서 사용할 수 있는 설정 옵션을 설명합니다. 이러한 옵션은 가능한 한 Grafana에 나타나는 순서대로 나열되어 있습니다.

### Panel options

패널 편집기 창의 **Panel options** 섹션에서 패널 제목, 설명, 표시/숨기기 규칙 같은 옵션을 설정합니다.
더 알아보려면 [패널 옵션 설정하기](../../configure-panel-options/index.md)를 참고하세요.

| 옵션 | 설명 |
| ---------------------- | ------------------------------------------------------------------------------------- |
| Title | 이 필드에 입력한 텍스트는 패널 편집기와 대시보드에서 패널 상단에 나타납니다. [정의한 변수](../../../dashboards/variables/index.md)나 [내장 변수](../../../dashboards/variables/built-in-variables.md)를 사용할 수 있습니다. |
| Description | 패널의 용도 같은 중요한 정보를 사용자와 공유하기 위해 패널에 설명을 추가합니다. 이 필드에 입력한 텍스트는 패널의 왼쪽 위 모서리에 있는 툴팁에 나타납니다. 반대로 **Use as subtitle** 스위치를 켜면 설명이 패널 제목 바로 아래에 표시됩니다. [정의한 변수](../../../dashboards/variables/index.md)나 대시보드 범위의 [내장 변수](../../../dashboards/variables/built-in-variables.md)(예: `$__from`, `$__to`, `$__dashboard`, `$__org`, `$__user`)를 사용할 수 있습니다. 쿼리 범위의 전역 변수(예: `$__interval`, `$__interval_ms`)는 이 필드에서 사용할 수 없습니다. |
| Transparent background | 이 스위치를 켜고 꺼서 패널의 배경색을 대시보드와 같게 할지 여부를 제어합니다. |
| Panel links | 다른 대시보드, 패널, 외부 웹사이트로 가는 바로 가기를 만들려면 [패널에 링크](../../../dashboards/build-dashboards/manage-dashboard-links/index.md#panel-links)를 추가합니다. 패널 제목 옆의 아이콘을 클릭하여 패널 링크에 접근합니다. |
| Repeat options | 선택한 변수의 각 값에 대해 패널을 반복할지 여부를 설정합니다. |
| Show/hide rules | 다양한 규칙에 따라 패널을 표시하거나 숨길지 여부를 설정합니다. |

### Logs options

시각화를 조정하려면 다음 설정을 사용합니다.

| 옵션 | 설명 |
| --------------- | --------------- |
| Show timestamps | 시간 열을 표시하거나 숨깁니다. 데이터 소스에서 보고된 로그 줄과 연결된 타임스탬프입니다. 기본값은 꺼짐입니다. |
| Timestamp resolution | 타임스탬프 정밀도를 **Milliseconds** 또는 **Nanoseconds** 중에서 선택합니다. |
| Display log level | 감지된 로그 수준을 표시하거나 숨깁니다. |
| Font size | **Default** 또는 **Small** 중에서 선택합니다. |
| Wrap lines | 줄바꿈을 켜거나 끕니다. |
| Prettify JSON | 스위치를 켜면 모든 JSON 로그를 보기 좋게 출력합니다. 이 설정은 JSON 이외의 형식으로 된 로그에는 영향을 주지 않습니다. |
| Enable columns for displayed fields | 표시하도록 선택한 필드를 열로 표시합니다. |
| Enable logs highlighting | 미리 정의된 구문 색 지정 문법을 사용하여 로그 줄의 관련 부분을 강조 표시합니다. |
| Enable log details | 스위치를 켜면 레이블과 감지된 필드를 포함한 로그 세부 정보가 있는 확장 가능한 영역이 표시됩니다. 각 필드나 레이블에는 표시된 모든 로그와 관련된 임시 통계를 표시하는 통계 아이콘이 있습니다. 기본 설정은 켜짐입니다. |
| Log Details panel mode | 로그 세부 정보를 사이드바 패널에 표시할지, 로그 줄 아래에 인라인으로 표시할지 선택합니다. |
| Enable infinite scrolling | 로그 목록의 맨 아래로 스크롤하여 더 많은 결과를 요청합니다. |
| Show controls | 마지막 또는 첫 번째 로그 줄로 이동하고 로그 수준으로 필터링하는 컨트롤을 표시합니다. |
| Display download control | **Show controls**가 활성화되어 있을 때 로그 줄을 다운로드하는 컨트롤을 표시합니다. |
| Font size | 기본 글꼴 크기와 작은 글꼴 크기 중에서 선택합니다. |
| Unique labels | 공통되지 않은 레이블만 보여 주는 고유 레이블 열을 표시하거나 숨깁니다. |
| Deduplication | 선택한 기준에 따라 표시된 다른 로그와 중복되는 로그 메시지를 숨깁니다. 다음 중에서 선택합니다. <ul><li>**None** - 로그 줄의 중복을 제거하지 않습니다.</li><li>**Exact** - ISO 날짜 및 시간을 무시합니다.</li><li>**Numbers** - IP나 지연 시간처럼 숫자만 다른 것을 무시합니다.</li><li>**Signature** - 구두점과 공백이 같은 연속된 줄을 제거합니다.</li></ul> |
| Order | 결과를 **Newest first**로 표시할지 **Oldest first**로 표시할지 설정합니다. |
