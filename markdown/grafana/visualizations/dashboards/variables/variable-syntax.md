<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/variables/variable-syntax/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 변수 구문

패널 제목과 메트릭 쿼리는 서로 다른 두 가지 구문을 사용하여 변수를 참조할 수 있습니다.

- `$varname`
    이 구문은 읽기 쉽지만 단어 중간에서는 변수를 사용할 수 없습니다.
    **예:** apps.frontend.$server.requests.count
- `${var_name}` 표현식 중간에 변수를 보간하려면 이 구문을 사용합니다.
- `${var_name:<format>}` 이 형식을 사용하면 Grafana가 값을 보간하는 방식을 더 세밀하게 제어할 수 있습니다. 모든 형식 유형에 대한 자세한 내용은 [고급 변수 형식 옵션](#advanced-variable-format-options)을 참고하세요.
- `[[varname]]` 사용하지 마세요. 사용 중단된 구문으로 향후 릴리스에서 제거됩니다.

쿼리가 데이터 소스로 전송되기 전에 쿼리가 *보간*됩니다. 즉 변수가 현재 값으로 대체됩니다.
보간하는 동안 변수 값은 쿼리 언어의 구문과 사용되는 위치에 맞게 *이스케이프*될 수 있습니다.
예를 들어 InfluxDB나 Prometheus 정규 표현식 쿼리의 변수는 자동으로 이스케이프됩니다.
보간 중 값 이스케이프에 대한 자세한 내용은 데이터 소스별 문서 주제를 읽어 보세요.

데이터 소스의 기본 형식을 재정의하는 고급 구문은 [고급 변수 형식 옵션](#advanced-variable-format-options)을 참고하세요.

## 고급 변수 형식 옵션

변수 보간의 형식은 데이터 소스에 따라 다르지만 기본 형식을 변경하고 싶은 상황이 있습니다.

예를 들어 MySql 데이터 소스의 기본값은 여러 값을 따옴표와 함께 쉼표로 구분하여 결합하는 것입니다(`'server01','server02'`).
경우에 따라 따옴표 없이 쉼표로 구분된 문자열(`server01,server02`)이 필요할 수 있습니다.
아래에 나열된 고급 변수 형식 옵션을 사용하면 이렇게 할 수 있습니다.

### 일반 구문

구문: `${var_name:option}`

[Grafana Play 사이트](https://play.grafana.org/d/cJtIfcWiz/template-variable-formatting-options?orgId=1)에서 형식 옵션을 테스트해 보세요.

잘못된 형식 옵션을 지정하면 `glob`이 기본/대체 옵션으로 사용됩니다.

(향후 사용 중단될 수 있는) 대체 구문은 `[[var_name:option]]`입니다.

### CSV

여러 값이 있는 변수를 쉼표로 구분된 문자열로 만듭니다.

```bash
servers = ['test1', 'test2']
String to interpolate: '${servers:csv}'
Interpolation result: 'test1,test2'
```

### 분산 - OpenTSDB

여러 값이 있는 변수를 OpenTSDB용 사용자 지정 형식으로 만듭니다.

```bash
servers = ['test1', 'test2']
String to interpolate: '${servers:distributed}'
Interpolation result: 'test1,servers=test2'
```

### `doublequote`

단일 값 및 다중 값 변수를 쉼표로 구분된 문자열로 만들고, 각 값의 `"`를 `\"`로 이스케이프하고, 각 값을 `"`로 감쌉니다.

```bash
servers = ['test1', 'test2']
String to interpolate: '${servers:doublequote}'
Interpolation result: '"test1","test2"'
```

### Glob - Graphite

여러 값이 있는 변수를 glob으로 만듭니다(Graphite 쿼리용).

```bash
servers = ['test1', 'test2']
String to interpolate: '${servers:glob}'
Interpolation result: '{test1,test2}'
```

### Join

다중 값 변수를 사용자 지정 구분자로 결합합니다. 구분자 인수를 제공하지 않으면 `,`로 결합됩니다.

```bash
servers = ["test1", "test2"]
String to interpolate: '${servers:join:&}'
Interpolation result: "test1&test2"
```

### JSON

여러 값이 있는 변수를 쉼표로 구분된 문자열로 만듭니다.

```bash
servers = ['test1', 'test2']
String to interpolate: '${servers:json}'
Interpolation result: '["test1", "test2"]'
```

### Lucene - Elasticsearch

여러 값이 있는 변수를 Elasticsearch용 Lucene 형식으로 만듭니다.

```bash
servers = ['test1', 'test2']
String to interpolate: '${servers:lucene}'
Interpolation result: '("test1" OR "test2")'
```

### `percentencode`

단일 값 및 다중 값 변수를 URL 매개변수에서 사용할 수 있는 형식으로 만듭니다.

```bash
servers = ['foo()bar BAZ', 'test2']
String to interpolate: '${servers:percentencode}'
Interpolation result: 'foo%28%29bar%20BAZ%2Ctest2'
```

### Pipe

여러 값이 있는 변수를 파이프로 구분된 문자열로 만듭니다.

```bash
servers = ['test1.', 'test2']
String to interpolate: '${servers:pipe}'
Interpolation result: 'test1.|test2'
```

### 쿼리 매개변수

단일 값 및 다중 값 변수를 쿼리 매개변수 표현으로 만듭니다. 예: `var-foo=value1&var-foo=value2`

```bash
servers = ["test1", "test2"]
String to interpolate: '${servers:queryparam}'
Interpolation result: "var-servers=test1&var-servers=test2"
```

쿼리 매개변수의 형식을 맞춤 설정하려면 `customqueryparam` 포매터를 사용합니다. 매개변수 이름과 값 접두사를 지정하는 두 개의 선택적 인수를 받습니다.

```bash
servers = ["test1", "test2"]
String to interpolate: '${servers:customqueryparam:v-servers:x-}'
Interpolation result: "v-servers=x-test1&v-servers=x-test2"
```

### Raw

변수에 데이터 소스별 형식을 적용하지 않습니다.

예를 들어 Prometheus 데이터 소스와 다중 값 변수가 있는 대시보드가 있다고 가정합니다.
Grafana는 일반적으로 Prometheus에 맞게 변수 값을 다음과 같이 변환합니다.

```bash
servers = ['test1.', 'test2']
String to interpolate: '${servers}'
Interpolation result: '(test1 | test2)'
```

raw 형식을 사용하면 값이 이러한 형식 지정 없이 반환됩니다.

```bash
servers = ['test1.', 'test2']
String to interpolate: '${servers:raw}'
Interpolation result: 'test1,test2'
```

### Regex

여러 값이 있는 변수를 정규 표현식 문자열로 만듭니다.

```bash
servers = ['test1.', 'test2']
String to interpolate: '${servers:regex}'
Interpolation result: '(test1\.|test2)'
```

### `singlequote`

단일 값 및 다중 값 변수를 쉼표로 구분된 문자열로 만들고, 각 값의 `'`를 `\'`로 이스케이프하고, 각 값을 `'`로 감쌉니다.

```bash
servers = ['test1', 'test2']
String to interpolate: '${servers:singlequote}'
Interpolation result: "'test1','test2'"
```

### `sqlstring`

단일 값 및 다중 값 변수를 쉼표로 구분된 문자열로 만들고, 각 값의 `'`를 `''`로 이스케이프하고, 각 값을 `'`로 감쌉니다.

```bash
servers = ["test'1", "test2"]
String to interpolate: '${servers:sqlstring}'
Interpolation result: "'test''1','test2'"
```

### 텍스트

단일 값 및 다중 값 변수를 텍스트 표현으로 만듭니다. 단일 변수의 경우 텍스트 표현만 반환합니다. 다중 값 변수의 경우 `+`로 결합된 텍스트 표현을 반환합니다.

```bash
servers = ["test1", "test2"]
String to interpolate: '${servers:text}'
Interpolation result: "test1 + test2"
```
