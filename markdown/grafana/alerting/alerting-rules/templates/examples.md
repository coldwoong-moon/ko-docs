<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/templates/examples/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 레이블 및 어노테이션 템플릿 예제

템플릿을 사용하면 쿼리의 동적 데이터를 경보 레이블과 어노테이션에 추가할 수 있습니다. 동적 데이터는 경보의 컨텍스트를 강화하여 대응자가 문제를 빠르게 평가하고 해결하기 쉽게 합니다.

이 페이지에서는 레이블과 어노테이션을 템플릿으로 만드는 일반적인 예제를 제공합니다. 템플릿에 대한 자세한 정보는 다음을 참고하세요.

- [어노테이션과 레이블을 템플릿으로 만들기](index.md)
- [어노테이션 및 레이블 템플릿 레퍼런스](reference.md)
- [경보 템플릿 언어](language.md)

## 어노테이션 예제

[어노테이션](../../fundamentals/alert-rules/annotation-label.md#annotations)은 경보 인스턴스에 추가 세부 정보를 더하며, 문제를 식별하고 대응을 안내하는 데 유용한 정보를 제공하는 데 자주 사용됩니다.

어노테이션의 일반적인 사용 사례는 경보를 트리거한 특정 쿼리 값이나 임계값을 표시하는 것입니다.

예를 들어 [`$values`](reference.md#values) 변수의 쿼리 값을 표시하여 경보를 트리거한 CPU 값을 알릴 수 있습니다.

```
CPU usage has exceeded 80% ({{ $values.A.value }}) for the last 5 minutes.
```

또는 다음과 같이 [`index()`](language.md#functions) 함수를 사용하여 쿼리 값을 가져올 수 있습니다.

```
CPU usage has exceeded 80% ({{ index $values "A" }}) for the last 5 minutes.
```

```template_output
CPU usage has exceeded 80% (81.2345) for the last 5 minutes.
```

### 추가 세부 정보를 위해 레이블 포함하기

추가 컨텍스트를 제공하려면 [`$labels`](reference.md#labels) 변수를 사용하여 쿼리의 레이블을 포함할 수 있습니다.

예를 들어 앞의 사례에 영향을 받는 `instance`도 포함할 수 있습니다.

```
CPU usage for {{ $labels.instance }} has exceeded 80% ({{ $values.A.Value }}) for the last 5 minutes.
```

```template_output
CPU usage for Instance 1 has exceeded 80% (81.2345) for the last 5 minutes.
```

쿼리가 반환한 모든 레이블을 템플릿에 넣을 수 있습니다. 예를 들어 다음 템플릿에는 경보가 발생한 환경과 리전에 대한 정보가 포함됩니다.

```
Alert triggered in {{ $labels.environment }} on {{ $labels.region }} region.
```

```template_output
Alert triggered in production on AMER region.
```

### 범위 쿼리 출력하기

인스턴트 쿼리의 값을 출력하려면 `index` 함수나 `$values` 변수를 사용하여 Ref ID를 출력할 수 있습니다.

```
{{ $values.A.Value }}
```

범위 쿼리의 경우 reduce 표현식을 사용하여 시계열을 인스턴트 벡터로 축소합니다. 그런 다음 Ref ID를 참조하여 결과를 출력할 수 있습니다. 예를 들어 reduce 표현식이 `A`의 평균을 구하고 Ref ID가 `B`이면 `$values.B`를 출력합니다.

```
{{ $values.B.Value }}
```

### 쿼리 값을 읽기 쉽게 표시하기

인스턴트 쿼리의 값을 읽기 쉽게 출력하려면 [`humanize`](reference.md#humanize) 함수를 사용합니다.

```
{{ humanize $values.A.Value }}
```

또는 다음과 같습니다.

```
{{ humanize (index $values "A").Value }}
```

```template_output
554.9
```

인스턴트 쿼리의 값을 백분율로 출력하려면 [`humanizePercentage`](reference.md#humanizepercentage) 함수를 사용합니다.

```
{{ humanizePercentage $values.A.Value }}
```

```template_output
10%
```

데이터를 표시하거나 형식을 지정하는 추가 함수는 다음을 참고하세요.

- [어노테이션 및 레이블 템플릿 함수](reference.md#functions)
- [템플릿 언어 함수](language.md#functions)

## 레이블 예제

[레이블](../../fundamentals/alert-rules/annotation-label.md#labels)은 경보가 라우팅되고 관리되는 방식을 결정하여 알림이 적절한 시점에 적절한 팀에 도달하도록 합니다. 쿼리가 반환한 레이블이 필요한 컨텍스트를 충분히 담지 못하면 새 레이블을 만들고 쿼리 데이터에 따라 값을 설정할 수 있습니다.

### 쿼리 값 기반

다음은 쿼리 값에 따라 `severity` 레이블을 만드는 예입니다.

```go
{{- if (gt $values.A.Value 90.0) -}}critical
{{- else if (gt $values.A.Value 80.0) -}}high
{{- else if (gt $values.A.Value 60.0) -}}medium
{{- else -}}low
{{- end -}}
```

이 예제에서 `severity` 레이블은 쿼리 값에 따라 결정됩니다.

- 90을 초과하는 값은 `critical`,
- 80을 초과하는 값은 `high`,
- 60을 초과하는 값은 `medium`,
- 그 이하는 모두 `low`입니다.

그런 다음 `severity` 레이블을 사용하여 경보가 처리되는 방식을 제어할 수 있습니다. 예를 들어 `critical` 경보는 즉시 보내고 심각도가 `low`인 경보는 추가 조사를 위해 팀으로 라우팅할 수 있습니다.

> **참고:** 경보 인스턴스는 레이블 집합으로 고유하게 식별됩니다.
>
> - 레이블에 쿼리 값을 표시하지 마세요. 서로 다른 레이블 집합마다 하나씩 수많은 경보 인스턴스가 만들어질 수 있습니다. 대신 쿼리 값에는 어노테이션을 사용하세요.
> - 템플릿으로 만든 레이블의 값이 변경되면 다른 경보 인스턴스에 매핑되며 이전 인스턴스는 **오래된(stale)** 것으로 간주됩니다. 자세한 내용은 모두 이 [동적 레이블을 사용하는 예제](../../examples/dynamic-labels.md)에서 알아보세요.

### 쿼리 레이블 기반

레이블을 사용하여 다양한 환경(예: production, staging, dev)에서 오는 경보를 구분할 수 있습니다. 예를 들어 인스턴스의 레이블에 따라 환경을 설정하는 레이블을 추가할 수 있습니다. 다음과 같이 템플릿으로 만들 수 있습니다.

```go
{{- if eq $labels.instance "prod-server-1" -}}
production
{{- else if eq $labels.instance "staging-server-1" -}}
staging
{{- else -}}
development
{{- end -}}
```

다음과 같이 출력됩니다.

- 인스턴스 `prod-server-1`의 경우 레이블은 `production`입니다.
- `staging-server-1`의 경우 레이블은 `staging`입니다.
- 다른 모든 인스턴스에는 `development` 레이블이 지정됩니다.

이 템플릿을 더 유연하게 만들려면 [`match()`](reference.md#match) 함수를 사용하여 인스턴스 이름을 인스턴스 이름 접두사와 일치시키는 정규 표현식을 사용할 수 있습니다.

```go
{{- if match "^prod-server-.*" $labels.instance -}}
production
{{- else if match "^staging-server-.*" $labels.instance -}}
staging
{{- else -}}
development
{{- end -}}
```

??? note "레거시 경보 템플릿"

    ## 레거시 경보 템플릿

    Grafana의 레거시 경보 시스템을 사용하는 사용자도 템플릿을 활용하여 경보 조건에서 유용한 정보를 추출할 수 있습니다. 하지만 클래식 조건을 사용하는 경우 `$labels`를 사용하여 쿼리의 레이블을 출력할 수 없고 대신 `$values`를 사용해야 한다는 점에 유의해야 합니다. 그 이유는 클래식 조건이 단일 차원 동작(경보 규칙당 최대 하나의 경보)을 강제하기 위해 이러한 레이블을 버리기 때문입니다. 클래식 조건이 이러한 레이블을 버리지 않으면 경보 규칙이 평가될 때마다 레이블이 바뀌므로 많은 시계열을 반환하는 쿼리가 경보를 발생과 해결 사이에서 계속 플래핑하게 만들 것입니다.

    대신 `$values` 변수에는 발생 중인 모든 조건에 대한 모든 시계열의 축소된 값이 포함됩니다. 예를 들어 두 개의 시계열을 반환하는 쿼리 A와 두 개의 조건이 있는 클래식 조건 B가 있는 경보 규칙의 경우 `$values`에는 `B0`, `B1`, `B2`, `B3`이 포함됩니다. 클래식 조건 B에 조건이 하나만 있으면 `$values`에는 `B0`과 `B1`만 포함됩니다.

    #### 클래식 조건의 모든 레이블 출력하기

    발생 중인 모든 시계열의 모든 레이블을 출력하려면 다음 템플릿을 사용합니다(클래식 조건의 Ref ID가 다르면 정규 표현식의 `B`를 해당 Ref ID로 바꾸세요).

    ```go
    {{ range $k, $v := $values -}}
    {{ if (match "B[0-9]+" $k) -}}
    {{ $k }}: {{ $v.Labels }}{{ end }}
    {{ end }}
    ```

    예를 들어 두 시계열이 단일 조건을 초과하는 클래식 조건은 다음과 같이 출력합니다.

    ```
    B0: instance=server1
    B1: instance=server2
    ```

    클래식 조건에 조건이 두 개 이상 있고 시계열이 동시에 여러 조건을 초과하면 초과한 각 조건마다 레이블이 중복됩니다.

    ```
    B0: instance=server1
    B1: instance=server2
    B2: instance=server1
    B3: instance=server2
    ```

    고유한 레이블을 출력해야 하는 경우 대신 경보 규칙을 단일 차원에서 다차원으로 변경하는 것을 고려해야 합니다. 클래식 조건을 reduce 및 math 표현식으로 바꾸면 됩니다.

    #### 클래식 조건의 모든 값 출력하기

    클래식 조건의 모든 값을 출력하려면 앞의 예에서 `$v.Labels`를 `$v.Value`로 바꿉니다.

    ```go
    {{ range $k, $v := $values -}}
    {{ if (match "B[0-9]+" $k) -}}
    {{ $k }}: {{ $v.Value }}{{ end }}
    {{ end }}
    ```

    예를 들어 두 시계열이 단일 조건을 초과하는 클래식 조건은 다음과 같이 출력합니다.

    ```
    B0: 81.2345
    B1: 84.5678
    ```

    클래식 조건에 조건이 두 개 이상 있고 시계열이 동시에 여러 조건을 초과하면 `$values`에 모든 조건의 값이 포함됩니다.

    ```
    B0: 81.2345
    B1: 92.3456
    B2: 84.5678
    B3: 95.6789
    ```
