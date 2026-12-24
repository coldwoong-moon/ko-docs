<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/variables/advanced-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 고급 변수 설정

이 페이지에서 설명하는 고급 변수 설정은 복잡한 데이터 구조와 사용자 선택에 맞춰 바뀌는 대시보드를 만드는 데 도움이 됩니다.

- **다중 프로퍼티 변수**: 하나의 논리적 값을 소스별 여러 값에 매핑합니다.
- **연쇄 변수**: 한 변수의 선택에 따라 다른 변수의 옵션을 업데이트합니다.
- **정규 표현식 필터링**: 변수 쿼리가 반환한 값을 필터링합니다.

이러한 설정은 여러 환경, 데이터 소스, 지역, 클러스터, 네임스페이스 또는 그 밖의 계층적 데이터에 걸친 대시보드에 유용합니다.

## 다중 프로퍼티 변수

한 소스에서는 `dev`로, 다른 소스에서는 `development`로 식별되는 환경처럼 다중 소스 대시보드가 같은 논리적 개념에 여러 값을 사용하는 경우, 다중 프로퍼티 변수를 사용하여 하나의 변수에서 이러한 값을 참조합니다. 이를 통해 관련된 식별자를 함께 매핑하고 패널과 쿼리에서 필요한 프로퍼티를 참조할 수 있습니다.

이렇게 하려면 각 객체가 원하는 만큼 프로퍼티를 가질 수 있는 JSON 배열을 설정합니다.
그러면 해당 변수를 사용할 때 어떤 프로퍼티든 참조할 수 있습니다.

이는 다음 변수 유형에 적용됩니다.

- 사용자 지정
- 쿼리
    - Infinity
    - PostgreSQL

### 다중 프로퍼티 사용자 지정 변수

여러 프로퍼티가 있는 사용자 지정 변수를 만들려면 다음과 같이 JSON 배열을 정의합니다.

```json
[
  { "value": "1", "text": "Development", "aws": "dev", "azure": "development", "google": "googledev" },
  { "value": "2", "text": "Staging", "aws": "stag", "azure": "staging", "google": "googlestag" },
  { "value": "3", "text": "Production", "aws": "prod", "azure": "production", "google": "googleprod" }
]
```

이러한 값은 미리 보기에 다음과 같이 표시됩니다.

[그림: 사용자 지정 변수 설정과 값 미리 보기](https://grafana.com/media/docs/grafana/dashboards/screenshot-multipropvar-preview-vals-v12.4.png)

그런 다음 `${varName.someProperty}` 구문을 사용하여 대시보드 패널이나 메트릭에서 어떤 프로퍼티든 참조할 수 있습니다.

[그림: 텍스트 패널에서 사용된 다중 프로퍼티 변수](https://grafana.com/media/docs/grafana/dashboards/screenshot-multipropvar-used-12.4.png)

프로퍼티를 깊게 중첩하고도 익숙한 변수 구문으로 접근할 수 있습니다. 다음 예제에서 각 사용자에는 주소의 모든 요소가 중첩된 주소 프로퍼티가 있습니다.

[그림: 중첩된 변수 설정](https://grafana.com/media/docs/grafana/dashboards/screenshot-multipropvar-nested-v12.4.png)

### 다중 프로퍼티 쿼리 변수

쿼리 설정은 데이터 소스마다 다르므로 다중 프로퍼티 쿼리 변수를 만들기 위해 JSON 배열을 설정하는 단일한 방법은 없습니다.
PostgreSQL은 [PostgreSQL 템플릿 변수](https://grafana.com/docs/grafana/latest/datasources/postgres/template-variables/)를 참고하세요.
다른 데이터 소스의 경우 사전 설치된 데이터 소스 플러그인은 해당 [데이터 소스 문서](../../../datasources/index.md)를 참고하세요.
그 밖의 모든 데이터 소스 플러그인의 설정 정보는 [플러그인 문서](https://grafana.com/docs/plugins/)를 참고하세요.

## 연쇄 변수

*연결된 변수* 또는 *중첩 변수*라고도 하는 *연쇄 변수*는 변수 쿼리에 하나 이상의 다른 변수가 있는 쿼리 변수입니다.

연쇄 변수는 한 변수에서 사용할 수 있는 옵션이 다른 변수의 선택에 따라 달라지는 종속 관계를 만듭니다.
이 패턴을 사용하면 사용자가 계층적 데이터 구조를 드릴다운하는 데 도움이 되는 연쇄 필터를 만들 수 있습니다.

연쇄 필터 패턴은 지역 > 클러스터 > 네임스페이스 > 파드 같은 여러 계층의 필터링 시나리오에서 흔히 사용됩니다.
각 단계는 이전 선택에 따라 사용할 수 있는 옵션을 좁혀 인프라나 데이터 계층을 직관적으로 탐색하게 해 줍니다.

기술적으로 연결할 수 있는 변수의 수에는 제한이 없지만, 연결이 많을수록 쿼리 부하가 커집니다.

### Grafana Play 대시보드 예제

다음 Grafana Play 대시보드에는 연쇄 변수가 포함되어 있습니다. 변수와 설정을 보려면 대시보드 모드 드롭다운 목록에서 **Editing**을 선택하고, 도구 모음에서 **Dashboard options** 아이콘을 클릭하고, **Variables** 섹션을 펼칩니다. 두 예제는 다음 절에서 자세히 설명합니다.

- [템플릿 - 중첩 변수 드릴다운](https://play.grafana.org/d/testdata-nested-variables-drilldown/templating-nested-variables-drilldown?orgId=1)
- [InfluxDB Templated](https://play.grafana.org/d/dbg1erw7kech6oe/placeholder-dashboard)

예제는 데이터 소스별로 다르지만 개념은 폭넓게 적용할 수 있습니다.

#### 템플릿 - 중첩 변수 드릴다운 예제 설명

이 예제에는 여러 데이터 센터가 있습니다. 각 데이터 센터에는 서로 다른 서버 집합이 있고, 각 서버에는 서로 다른 파드 집합이 있습니다. 이 예제는 TestData 데이터 소스를 사용하며, 이 데이터 소스의 변수 쿼리는 Graphite 메트릭 경로와 비슷하게 `*` 와일드카드가 있는 점으로 구분된 경로를 사용합니다.

데이터 센터, 서버, 파드에 대해 별도의 변수를 만들 수 있지만, 그러면 어떤 서버가 어떤 데이터 센터에 속하고 어떤 파드가 어떤 서버에서 실행되는지 알아야 합니다. 더 나은 해결책은 한 변수로 다음 변수를 필터링하는 것입니다. 이 예제에서 `datacenter` 변수의 값을 변경하면 `server` 변수가 반환하는 드롭다운 옵션이 변경됩니다. `server` 변수의 값을 변경하면 `pod` 변수가 반환하는 드롭다운 옵션이 변경됩니다. 세 변수 모두 **Multi-value** 옵션과 **Include all option**을 사용하므로 언제든지 일부 또는 모든 옵션을 선택할 수 있습니다.

##### `datacenter` 변수

이 변수의 쿼리는 존재하는 모든 데이터 센터를 반환합니다.

```
*
```

반환되는 값은 `A`부터 `H`까지와 `All`입니다.

##### `server` 변수

이 변수의 쿼리는 현재 선택된 데이터 센터의 모든 서버를 반환합니다.

```
$datacenter.*
```

`A`를 선택하면 쿼리는 다음과 같이 변경됩니다.

```
A.*
```

이 쿼리는 데이터 센터 `A`의 모든 서버인 `AA`, `AB` 등 `AH`까지를 반환합니다.

`B`를 선택하면 쿼리는 다음과 같이 변경됩니다.

```
B.*
```

이 쿼리는 데이터 센터 `B`의 모든 서버인 `BA`, `BB` 등 `BH`까지를 반환합니다.

`datacenter`는 다중 값 변수이므로 데이터 센터를 둘 이상 선택할 수 있습니다. `A`와 `B`를 모두 선택하면 쿼리는 다음과 같이 변경됩니다.

```
{A,B}.*
```

이 쿼리는 두 데이터 센터의 서버인 `AA`부터 `AH`까지와 `BA`부터 `BH`까지를 반환합니다.

##### `pod` 변수

이 변수의 쿼리는 현재 선택된 데이터 센터와 서버의 모든 파드를 반환합니다.

```
$datacenter.$server.*
```

데이터 센터 `A`와 서버 `AB`를 선택하면 쿼리는 다음과 같이 변경됩니다.

```
A.AB.*
```

이 쿼리는 서버 `AB`의 모든 파드인 `ABA`, `ABB` 등 `ABH`까지를 반환합니다.

대시보드에는 `$datacenter`, `$server`, `$pod`의 현재 값을 표시하는 텍스트 패널이 포함되어 있으므로, 각 선택이 다음 변수의 옵션을 어떻게 좁히는지 확인할 수 있습니다.

#### InfluxDB 예제 설명

이 예제에는 여러 데이터 센터가 있습니다. 각 데이터 센터에는 서로 다른 호스트 하위 집합이 있습니다. [InfluxDB Templated](https://play.grafana.org/d/dbg1erw7kech6oe/placeholder-dashboard) 대시보드를 기반으로 합니다.

이 예제에서 사용자가 `datacenter` 변수의 값을 변경하면 `host` 변수가 반환하는 드롭다운 옵션이 변경됩니다. `host` 변수는 **Multi-value** 옵션과 **Include all option**을 사용하므로 사용자는 제시된 옵션의 일부 또는 전부를 언제든지 선택할 수 있습니다. `datacenter`는 두 옵션을 모두 사용하지 않으므로 한 번에 하나의 데이터 센터만 선택할 수 있습니다.

##### `datacenter` 변수

이 변수의 쿼리는 존재하는 모든 데이터 센터를 반환합니다.

```
SHOW TAG VALUES WITH KEY = "datacenter"
```

반환되는 값은 `America`, `Africa`, `Asia`, `Europe`입니다.

##### `host` 변수

이 변수의 쿼리는 현재 선택된 데이터 센터의 모든 호스트를 반환합니다.

```
SHOW TAG VALUES WITH KEY = "hostname" WHERE "datacenter" =~ /^$datacenter$/
```

사용자가 `America`를 선택하면 쿼리는 다음과 같이 변경됩니다.

```
SHOW TAG VALUES WITH KEY = "hostname" WHERE "datacenter" =~ /^America/
```

이 쿼리는 `server1`, `server2` 등 `America`와 연결된 모든 서버를 반환합니다.

사용자가 `Europe`을 선택하면 쿼리는 다음과 같이 변경됩니다.

```
SHOW TAG VALUES WITH KEY = "hostname" WHERE "datacenter" =~ /^Europe/
```

이 쿼리는 `server3`, `server4` 등 `Europe`과 연결된 모든 서버를 반환합니다.

##### 추가 변수

!!! note

    이 예제는 이론적인 것입니다. 예제에서 사용하는 InfluxDB 서버에는 CPU 메트릭이 없습니다.

대시보드는 두 단계에서 멈추지만 계속 이어 갈 수 있습니다. 예를 들어 선택한 호스트의 CPU 메트릭을 가져오려면 `host` 변수를 복사하고 쿼리를 다음과 같이 확장할 수 있습니다.

```
SHOW TAG VALUES WITH KEY = "cpu" WHERE "datacenter" =~ /^$datacenter$/ AND "host" =~ /^$host$/
```

이 쿼리는 선택한 호스트의 CPU 메트릭을 반환합니다.

사용자가 선택한 변수 옵션에 따라 다음과 같은 쿼리가 만들어질 수 있습니다.

```bash
SHOW TAG VALUES WITH KEY = "cpu" WHERE "datacenter" =~ /^America/ AND "host" =~ /^server2/
SHOW TAG VALUES WITH KEY = "cpu" WHERE "datacenter" =~ /^Africa/ AND "host" =~ /^server/7/
SHOW TAG VALUES WITH KEY = "cpu" WHERE "datacenter" =~ /^Europe/ AND "host" =~ /^server3+server4/
```

### 연쇄 변수 모범 사례

다음 방법을 따르면 대시보드와 변수를 더 쉽게 사용할 수 있습니다.

#### 새 연결된 변수 만들기

- 변수를 연결하면 부모/자식 종속성이 만들어집니다. 사다리나 트리로 생각할 수 있습니다.
- 새 연쇄 변수를 만드는 가장 쉬운 방법은 새 변수의 기반이 될 변수를 복사하는 것입니다. 변수 목록에서 변수 항목 오른쪽의 **Duplicate variable** 아이콘을 클릭하여 사본을 만듭니다. 그런 다음 부모 변수의 쿼리에 내용을 추가할 수 있습니다.
- 이 방법으로 만든 새 변수는 목록의 맨 아래에 나타납니다. 논리적인 순서가 되도록 목록의 다른 위치로 끌어야 할 수 있습니다.

#### 변수 순서

대시보드 변수 목록에서 각 항목 오른쪽의 위쪽 및 아래쪽 화살표를 클릭하여 변수의 순서를 변경할 수 있습니다. Grafana는 이 목록에 따라 변수 드롭다운을 왼쪽에서 오른쪽으로 나열하며, 맨 위의 변수가 가장 왼쪽에 표시됩니다.

- 종속성이 없는 변수를 자식 변수보다 앞에 맨 위에 나열합니다.
- 각 변수는 종속된 변수 다음에 와야 합니다.
- UI에는 어떤 변수가 종속 관계에 있는지 표시되지 않습니다. 다른 사람이 더 쉽게 사용할 수 있도록 변수를 논리적인 순서로 나열하세요.

#### 복잡성 고려 사항

변수의 종속성 계층이 많을수록 변수를 변경한 후 대시보드를 업데이트하는 데 더 오래 걸립니다.

예를 들어 네 개의 연결된 변수(국가, 지역, 서버, 메트릭)가 있을 때 루트 변수 값(국가)을 변경하면, Grafana는 대시보드의 시각화를 업데이트하기 전에 모든 종속 변수에 대한 쿼리를 실행해야 합니다.

## 정규 표현식으로 변수 필터링하기 {#filter-variables-with-regex}

**Regex** 쿼리 옵션을 사용하면 변수 쿼리가 반환한 옵션 목록을 필터링하거나 반환된 옵션을 수정합니다.

이 절에서는 정규 표현식을 사용하여 변수 드롭다운 목록의 값을 필터링하거나 수정하는 방법을 보여 줍니다.

**Regex** 쿼리 옵션을 사용하면 변수 쿼리가 반환한 옵션 목록을 필터링하거나 반환된 옵션을 수정합니다. 자세한 내용은 Mozilla의 [정규 표현식](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions) 가이드를 참고하세요.

다음 옵션 목록에 대한 필터링 예제입니다.

```text
backend_01
backend_02
backend_03
backend_04
```

### `01` 또는 `02`로 끝나는 옵션만 반환하도록 필터링하기

**정규 표현식**:

```regex
/(01|02)$/
```

결과:

```text
backend_01
backend_02
```

### 정규 표현식 캡처 그룹을 사용하여 텍스트의 일부를 반환하도록 옵션을 필터링하고 수정하기

**정규 표현식**:

```regex
/.*(01|02)/
```

결과:

```text
01
02
```

### 필터링 및 수정: Prometheus 예제

옵션 목록:

```text
up{instance="demo.robustperception.io:9090",job="prometheus"} 1 1521630638000
up{instance="demo.robustperception.io:9093",job="alertmanager"} 1 1521630638000
up{instance="demo.robustperception.io:9100",job="node"} 1 1521630638000
```

**정규 표현식**:

```regex
/.*instance="([^"]*).*/
```

결과:

```text
demo.robustperception.io:9090
demo.robustperception.io:9093
demo.robustperception.io:9100
```

### 이름이 있는 text 및 value 캡처 그룹을 사용하여 필터링하고 수정하기

이름이 있는 캡처 그룹을 사용하면 변수 쿼리가 반환한 옵션에서 별도의 'text'와 'value' 부분을 캡처할 수 있습니다. 이렇게 하면 변수 드롭다운 목록에 선택할 수 있는 각 값의 알아보기 쉬운 이름을 포함할 수 있습니다.

예를 들어 `node_hwmon_chip_names` Prometheus 메트릭을 쿼리할 때 `chip_name`은 `chip` 값보다 훨씬 알아보기 쉽습니다. 따라서 다음 변수 쿼리 결과를

```text
node_hwmon_chip_names{chip="0000:d7:00_0_0000:d8:00_0",chip_name="enp216s0f0np0"} 1
node_hwmon_chip_names{chip="0000:d7:00_0_0000:d8:00_1",chip_name="enp216s0f0np1"} 1
node_hwmon_chip_names{chip="0000:d7:00_0_0000:d8:00_2",chip_name="enp216s0f0np2"} 1
node_hwmon_chip_names{chip="0000:d7:00_0_0000:d8:00_3",chip_name="enp216s0f0np3"} 1
```

다음 정규 표현식에 통과시키면

```regex
/chip_name="(?<text>[^"]+)|chip="(?<value>[^"]+)/g
```

다음 드롭다운 목록이 만들어집니다.

```text
Display Name          Value
------------          -------------------------
enp216s0f0np0         0000:d7:00_0_0000:d8:00_0
enp216s0f0np1         0000:d7:00_0_0000:d8:00_1
enp216s0f0np2         0000:d7:00_0_0000:d8:00_2
enp216s0f0np3         0000:d7:00_0_0000:d8:00_3
```

!!! note

    `text`와 `value` 캡처 그룹 이름만 지원됩니다.
