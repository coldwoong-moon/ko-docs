<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/pyroscope/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Pyroscope 템플릿 변수

템플릿 변수를 사용하면 서비스 이름이나 프로파일 유형 같은 하드코딩된 값을 선택 가능한 변수로 바꿔 재사용할 수 있는 동적 대시보드를 만들 수 있습니다. Grafana는 이러한 변수를 대시보드 상단에 드롭다운 메뉴로 표시하므로, 보는 사용자가 쿼리를 편집하지 않고도 표시되는 데이터를 변경할 수 있습니다.

템플릿과 템플릿 변수에 대한 소개는 [템플릿](../../../visualizations/dashboards/variables/index.md)과 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md)를 참고하세요.

## 쿼리 변수 유형

쿼리 변수는 Pyroscope 데이터 소스를 쿼리하여 드롭다운 값을 채웁니다. 쿼리 변수를 만들 때 Pyroscope 데이터 소스를 선택하고 쿼리 유형을 고릅니다.

| 쿼리 유형 | 필수 입력 | 설명 |
| ---------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Profile type** | 없음 | 데이터 소스에서 사용 가능한 프로파일 유형을 반환합니다. 드롭다운에는 읽기 쉬운 레이블이 표시되지만, 변수 값은 `process_cpu:cpu:nanoseconds:cpu:nanoseconds` 같은 전체 프로파일 유형 ID입니다. |
| **Label** | 프로파일 유형 | 선택한 프로파일 유형에서 사용할 수 있는 `service_name`, `namespace`, `region` 같은 레이블 이름을 반환합니다. |
| **Label value** | 프로파일 유형, 레이블 | 선택한 프로파일 유형 범위에서 선택한 레이블의 값을 반환합니다. |

**Label**과 **Label value** 쿼리 유형에는 프로파일 유형이 필요하고 **Label value**에는 레이블도 필요하므로, 각 변수가 이전 선택에 의존하도록 변수를 연결할 수 있습니다.

## 쿼리 변수 만들기

쿼리 변수를 만들려면 다음을 수행합니다.

1. **Dashboard settings** > **Variables**로 이동합니다.
1. **Add variable**을 선택합니다.
1. **Select variable type**을 **Query**로 설정합니다.
1. Pyroscope 데이터 소스를 선택합니다.
1. **Query type**으로 **Profile type**, **Label**, **Label value** 중 하나를 선택합니다.
1. **Label** 또는 **Label value** 쿼리의 경우 **Profile type**을 선택합니다.
1. **Label value** 쿼리의 경우 **Label**을 선택합니다.
1. **Apply**를 선택하여 변수를 저장합니다.

## 쿼리 변수 예제

다음 예제는 Pyroscope 쿼리 변수를 사용하는 일반적인 방법을 보여 줍니다.

**드롭다운에서 프로파일 유형 선택하기:**

보는 사용자가 쿼리를 편집하지 않고 프로파일 유형을 전환할 수 있도록 `profile_type`이라는 변수를 만듭니다.

1. **Query type**을 **Profile type**으로 설정합니다.
1. 변수를 저장합니다. 드롭다운에는 읽기 쉬운 레이블이 표시되고, 각 값은 `process_cpu:cpu:nanoseconds:cpu:nanoseconds` 같은 전체 프로파일 유형 ID입니다.

그런 다음 쿼리 편집기의 프로파일 유형 필드에서 `$profile_type`을 참조할 수 있습니다.

**드롭다운을 서비스로 채우기:**

프로파일을 전송하는 서비스를 나열하는 `service`라는 변수를 만듭니다.

1. **Query type**을 **Label value**로 설정합니다.
1. **Profile type**을 `process_cpu:cpu:nanoseconds:cpu:nanoseconds` 같은 프로파일 유형으로 설정합니다.
1. **Label**을 `service_name`으로 설정합니다.
1. 변수를 저장합니다. 이제 드롭다운에 `service_name` 레이블의 값이 나열됩니다.

**의존하는 변수 연결하기:**

각 변수가 다음 변수의 범위를 좁히도록 변수를 결합합니다. 이 예제는 모두 함께 업데이트되는 프로파일 유형 선택기, 레이블 선택기, 레이블 값 선택기를 만듭니다.

1. **Query type**을 **Profile type**으로 설정하여 `profile_type` 변수를 만듭니다.
1. **Query type**을 **Label**로, **Profile type**을 `$profile_type`으로 설정하여 `label` 변수를 만듭니다.
1. **Query type**을 **Label value**로, **Profile type**을 `$profile_type`으로, **Label**을 `$label`로 설정하여 `label_value` 변수를 만듭니다.

보는 사용자가 `profile_type`을 변경하면 `label` 드롭다운은 해당 프로파일 유형의 레이블로 새로 고쳐지고, `label_value`는 선택한 레이블의 값으로 새로 고쳐집니다.

## 쿼리에서 변수 사용하기

변수를 만든 후 쿼리 편집기에서 `$variable` 또는 `${variable}` 구문을 사용하여 참조합니다. 프로파일 유형 필드와 레이블 선택기 모두에서 변수를 참조할 수 있습니다.

예를 들어 `service_name` 레이블에 **Label value** 쿼리 유형으로 만든 `service`라는 변수가 있으면 레이블 선택기에서 다음과 같이 참조합니다.

```
{service_name="$service"}
```

보는 사용자가 프로파일 유형을 전환할 수 있게 하려면 쿼리 편집기의 프로파일 유형 필드에 `$profile_type`을 입력합니다.

변수에 **Multi-value** 또는 **Include All**이 활성화되면 값은 `value1|value2` 같은 정규식 패턴이 됩니다. 레이블 선택기에서 `=` 대신 `=~` 연산자를 사용하세요.

```
{service_name=~"$service"}
```

## 템플릿 변수를 사용할 수 있는 위치

Pyroscope 데이터 소스는 쿼리 편집기의 일부에서만 템플릿 변수를 보간합니다. 다음 표는 변수를 지원하는 필드를 나열합니다.

| 쿼리 편집기 필드 | 템플릿 변수 지원 |
| ------------------ | --------------------------- |
| Profile type | 예 |
| Label selector | 예 |
| Group by | 아니요 |
| Span ID | 아니요 |
| Max Nodes | 아니요 |
| Limit | 아니요 |

쿼리 변수 정의도 변수를 지원합니다. [의존하는 변수 연결하기](#query-variable-examples)에서 보여 준 것처럼 한 변수에서 다른 변수를 참조하여 **Label** 및 **Label value** 쿼리를 연결할 수 있습니다.

!!! note

    프로파일 유형과 레이블 선택기 이외의 필드는 템플릿 변수를 보간하지 않습니다. **Group by**, **Span ID**, **Max Nodes**, **Limit** 필드에 `$group` 같은 변수를 입력하면 Grafana는 변수의 값이 아니라 리터럴 텍스트를 백엔드에 전달합니다.

## Filters 변수

Pyroscope 데이터 소스는 대시보드를 보는 사용자가 쿼리를 편집하지 않고 레이블 필터를 추가할 수 있는 [필터](../../../visualizations/dashboards/variables/add-template-variables.md#add-ad-hoc-filters) 변수 유형을 지원합니다.

Filters 변수를 설정하려면 다음과 같이 합니다.

1. **Dashboard settings** > **Variables**로 이동합니다.
1. **Add variable**을 선택합니다.
1. **Select variable type**을 **Filters**로 설정합니다.
1. Pyroscope 데이터 소스를 선택합니다.
1. **Apply**를 선택하여 변수를 저장합니다.

변수를 추가하면 대시보드 상단에 필터 막대가 나타납니다. 보는 사용자는 레이블, 연산자(`=`, `!=`, `=~`, `!~`), 값을 선택하여 필터를 추가할 수 있습니다. Grafana는 이러한 필터를 대시보드의 모든 Pyroscope 쿼리에 적용합니다.

## 관련 자료

- [프로파일 데이터 쿼리하기](../query-editor/index.md): 레이블 선택기에서 변수를 사용합니다.
- [Pyroscope 데이터 소스 문제 해결하기](../troubleshooting/index.md): 변수와 관련된 쿼리 문제를 해결합니다.
