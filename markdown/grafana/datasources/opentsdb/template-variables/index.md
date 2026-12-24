<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/opentsdb/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# OpenTSDB 템플릿 변수

메트릭 쿼리에 서버, 애플리케이션, 센서 이름을 하드코딩하는 대신 템플릿 변수를 사용할 수 있습니다. 변수는 대시보드 상단에 드롭다운 메뉴로 나타나므로 쿼리를 편집하지 않고도 표시되는 데이터를 변경할 수 있습니다.

템플릿 변수에 대한 소개는 [변수](../../../visualizations/dashboards/variables/index.md) 문서를 참고하세요.

## 쿼리 변수

OpenTSDB 데이터 소스는 OpenTSDB에서 값을 직접 가져오는 쿼리 유형 템플릿 변수를 지원합니다. 이러한 변수는 OpenTSDB 데이터베이스의 데이터를 기반으로 동적으로 채워집니다.

### 지원되는 쿼리 함수

| 쿼리 | 설명 | 사용되는 API |
| ---------------------------- | -------------------------------------------------------------------------------- | --------------------------- |
| `metrics(prefix)` | 접두사와 일치하는 메트릭 이름을 반환합니다. 모든 메트릭을 반환하려면 빈 괄호를 사용합니다. | `/api/suggest?type=metrics` |
| `tag_names(metric)` | 특정 메트릭에 존재하는 태그 키(이름)를 반환합니다. | `/api/search/lookup` |
| `tag_values(metric, tagkey)` | 특정 메트릭과 태그 키의 태그 값을 반환합니다. | `/api/search/lookup` |
| `suggest_tagk(prefix)` | 모든 메트릭에 걸쳐 접두사와 일치하는 태그 키를 반환합니다. | `/api/suggest?type=tagk` |
| `suggest_tagv(prefix)` | 모든 메트릭에 걸쳐 접두사와 일치하는 태그 값을 반환합니다. | `/api/suggest?type=tagv` |

!!! note

    `tag_names`와 `tag_values` 함수는 데이터베이스에 메트릭이 존재해야 하는 OpenTSDB lookup API를 사용합니다. `suggest_tagk`와 `suggest_tagv` 함수는 모든 메트릭에 걸쳐 검색하는 suggest API를 사용합니다.

### 쿼리 변수 만들기

쿼리 변수를 만들려면 다음을 수행합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Variable**을 클릭합니다.
1. 변수 유형으로 **Query**를 선택합니다.
1. 변수의 **Name**을 입력합니다(예: `host`).
1. **Display** 드롭다운 목록에서 옵션을 선택하여 대시보드에서 변수가 표시되는 위치를 제어합니다.
1. **Open variable editor**를 클릭하여 **Query Variable** 대화 상자를 엽니다.
1. **OpenTSDB** 데이터 소스를 선택합니다.
1. 지원되는 쿼리 함수 중 하나를 사용하여 쿼리를 입력합니다.
1. 쿼리 설정을 완료했으면 **Close**를 클릭합니다.
1. (선택 사항) 여러 값을 선택할 수 있도록 **Multi-value**를 설정합니다.
1. (선택 사항) "All" 옵션을 추가하도록 **Include All value**를 설정합니다.
1. (선택 사항) 사용자가 사용자 지정 변수 값을 입력할 수 있도록 **Allow custom values** 스위치를 켭니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

### 쿼리 변수 예제

**모든 메트릭 나열하기:**

```
metrics()
```

OpenTSDB 데이터베이스의 모든 메트릭 이름을 반환합니다. 메트릭 선택기를 만드는 데 유용합니다.

**접두사가 있는 메트릭 나열하기:**

```
metrics(sys.cpu)
```

`sys.cpu.user`, `sys.cpu.system`, `sys.cpu.idle`처럼 `sys.cpu`로 시작하는 메트릭을 반환합니다.

**메트릭의 태그 키 나열하기:**

```
tag_names(sys.cpu.user)
```

`sys.cpu.user` 메트릭에 존재하는 `host`, `env`, `datacenter` 같은 태그 키를 반환합니다.

**메트릭과 태그 키의 태그 값 나열하기:**

```
tag_values(sys.cpu.user, host)
```

`webserver01`, `webserver02`, `dbserver01`처럼 `sys.cpu.user` 메트릭의 모든 호스트 값을 반환합니다.

**접두사로 태그 키 검색하기:**

```
suggest_tagk(host)
```

`host`, `hostname`, `host_id`처럼 모든 메트릭에 걸쳐 `host`와 일치하는 태그 키를 반환합니다.

**접두사로 태그 값 검색하기:**

```
suggest_tagv(web)
```

`webserver01`, `webserver02`, `web-prod-01`처럼 모든 메트릭에 걸쳐 `web`과 일치하는 태그 값을 반환합니다.

**Preview of values** 섹션에 템플릿 변수가 채워지지 않으면 [문제 해결하기](../troubleshooting/index.md)를 참고하세요.

## 중첩 템플릿 변수

한 템플릿 변수를 사용하여 다른 템플릿 변수의 값을 필터링할 수 있습니다. 이렇게 하면 먼저 데이터 센터를 선택한 다음 그 데이터 센터의 호스트만 표시하는 것과 같은 계단식 필터가 만들어집니다.

### 필터 구문

`tag_values` 함수는 태그 키 뒤에 추가 태그 필터를 받습니다.

```
tag_values(metric, tagkey, tag1=value1, tag2=value2, ...)
```

템플릿 변수를 필터 값으로 사용하여 동적 의존성을 만듭니다.

```
tag_values(metric, tagkey, tag1=$variable1, tag2=$variable2)
```

### 중첩 변수 예제

| 쿼리 | 설명 |
| ---------------------------------------------------------- | ------------------------------------------------------------ |
| `tag_values(sys.cpu.user, host, env=$env)` | 선택한 `env` 값으로 필터링된 호스트 값을 반환합니다. |
| `tag_values(sys.cpu.user, host, env=$env, datacenter=$dc)` | `env`와 `datacenter` 모두로 필터링된 호스트 값을 반환합니다. |
| `tag_values(app.requests, endpoint, service=$service)` | 선택한 서비스의 엔드포인트 값을 반환합니다. |

### 계단식 필터 만들기

의존하는 변수의 계층 구조를 만들려면 다음을 수행합니다.

1. **부모 변수를 만듭니다.**
    - 이름: `datacenter`
    - 쿼리: `tag_values(sys.cpu.user, datacenter)`

2. **자식 변수를 만듭니다.**
    - 이름: `host`
    - 쿼리: `tag_values(sys.cpu.user, host, datacenter=$datacenter)`

3. **필요에 따라 추가 수준을 만듭니다.**
    - 이름: `cpu`
    - 쿼리: `tag_values(sys.cpu.user, cpu, datacenter=$datacenter, host=$host)`

사용자가 데이터 센터 선택을 변경하면 호스트 변수가 자동으로 새로 고쳐져 해당 데이터 센터의 호스트만 표시합니다.

## 쿼리에서 변수 사용하기

쿼리에서 `$variablename` 또는 `${variablename}` 구문을 사용하여 변수를 참조합니다. Grafana는 쿼리가 실행될 때 변수를 현재 값으로 바꿉니다.

### 변수를 사용하는 위치

다음 쿼리 편집기 필드에서 변수를 사용할 수 있습니다.

| 필드 | 예 | 설명 |
| ----------------------- | ------------------- | ------------------------------------------- |
| **Metric** | `$metric` | 쿼리할 메트릭을 동적으로 선택합니다. |
| **Tag value** | `host=$host` | 변수로 선택한 태그 값으로 필터링합니다. |
| **Filter value** | `$host` | 필터링을 위해 필터 값 필드에 사용합니다. |
| **Alias** | `$tag_host - $host` | 범례 레이블에 변수 값을 포함합니다. |
| **Downsample interval** | `$interval` | 다운샘플링 간격에 변수를 사용합니다. |

### 변수 구문 옵션

| 구문 | 설명 |
| ------------------------ | -------------------------------------------------------------------------------- |
| `$variablename` | 대부분의 경우에 사용하는 간단한 구문입니다. |
| `${variablename}` | 변수가 다른 텍스트와 붙어 있을 때 사용합니다(예: `${host}_suffix`). |
| `${variablename:format}` | 변수 값에 특정 형식을 적용합니다. |

## 다중 값 변수

변수에 **Multi-value**를 활성화하면 사용자가 여러 값을 동시에 선택할 수 있습니다. OpenTSDB 데이터 소스는 파이프(`|`) 구분을 사용하여 다중 값 변수를 처리하며, 이는 OpenTSDB의 `literal_or` 필터 유형과 호환됩니다.

### 다중 값 변수 설정하기

1. 변수를 만들 때 **Multi-value**를 활성화합니다.
1. 선택적으로 **Include All option**을 활성화하여 "All" 선택 항목을 추가합니다.
1. `literal_or` 필터 유형을 사용하는 필터에서 변수를 사용합니다.

### 다중 값 예제

`host` 변수가 다중 값으로 설정된 경우는 다음과 같습니다.

| 필드 | 값 |
| ------------ | ------------ |
| Filter Key | `host` |
| Filter Type | `literal_or` |
| Filter Value | `$host` |

사용자가 `webserver01`, `webserver02`, `webserver03`을 선택하면 필터 값은 `webserver01|webserver02|webserver03`이 됩니다.

### All 값의 동작

사용자가 "All"을 선택하면 Grafana는 사용 가능한 모든 값을 파이프로 구분하여 보냅니다. 값 집합이 큰 경우 대신 와일드카드 필터를 사용하는 것을 고려하세요.

| 필드 | 값 |
| ------------ | ---------- |
| Filter Key | `host` |
| Filter Type | `wildcard` |
| Filter Value | `*` |

## 간격 및 자동 간격 변수

Grafana는 OpenTSDB 다운샘플링에 유용한 내장 간격 변수를 제공합니다.

| 변수 | 설명 |
| ---------------- | ---------------------------------------------------------------------- |
| `$__interval` | 시간 범위와 패널 너비를 기반으로 자동 계산된 간격입니다. |
| `$__interval_ms` | `$__interval`과 같지만 밀리초 단위입니다. |

간격이 자동으로 조정되도록 다운샘플링 간격 필드에 다음을 사용합니다.

| 필드 | 값 |
| ------------------- | ------------- |
| Downsample Interval | `$__interval` |

## 다음 단계

- 템플릿 변수를 사용하여 [쿼리를 작성합니다](../query-editor/index.md).
- 템플릿 쿼리로 [경보를 설정합니다](../alerting/index.md).
- 변수가 채워지지 않으면 [문제를 해결합니다](../troubleshooting/index.md).
