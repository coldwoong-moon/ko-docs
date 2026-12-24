<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/explore/correlations-editor-in-explore/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Explore의 상관관계 편집기

!!! note

    Explore 편집기는 10.1 이상 버전에서 사용할 수 있습니다. 편집기의 변환은 Grafana 10.3 이상 버전에서 사용할 수 있습니다.

상관관계를 사용하면 두 데이터 소스 사이에 링크를 만들 수 있습니다. 상관관계 전반에 대한 자세한 내용은 관리 페이지의 [상관관계](https://grafana.com/docs/grafana/latest/administration/correlations/) 주제를 참고하세요.

## 상관관계 만들기

1. Grafana에서 Explore 페이지로 이동합니다.
1. 새 상관관계의 [원본 데이터 소스](https://grafana.com/docs/grafana/latest/administration/correlations/correlation-configuration/#source-data-source-and-result-field)로 사용할 데이터 소스를 선택합니다.
1. [지원되는 시각화](https://grafana.com/docs/grafana/latest/administration/correlations/#correlations)로 데이터를 생성하는 쿼리를 실행합니다.
1. 상단 도구 모음에서 **+ Add**를 클릭하고 **Add correlation**을 선택합니다([명령 팔레트](https://grafana.com/docs/grafana/latest/administration/search/#command-palette)에서 **Correlations Editor**를 선택할 수도 있습니다).
1. 이제 Explore가 상관관계 편집기 모드이며 파란색 테두리와 상단 표시줄로 표시됩니다. 상단 표시줄에서 **Exit**를 클릭하여 상관관계 편집기를 종료할 수 있습니다.
1. 이제 데이터에 첨부된 링크가 있는 시각화에 대해 새 쿼리를 만드는 데 사용할 수 있는 다음과 같은 새 상관관계를 만들 수 있습니다.
    - 로그: 각 로그 행의 로그 세부 정보 안에서 필드 값 옆에 링크가 표시됩니다.
    - 테이블: 모든 테이블 셀이 링크입니다.
1. 새 상관관계를 추가하려면 링크를 클릭합니다.
    링크는 [상관관계의 결과 필드](https://grafana.com/docs/grafana/latest/administration/correlations/correlation-configuration/)로 사용되는 필드와 연결됩니다.
1. 열리는 분할 보기에서 오른쪽 창을 사용하여 [상관관계의 대상 쿼리 소스](https://grafana.com/docs/grafana/latest/administration/correlations/correlation-configuration/#target-query)를 설정합니다.
1. 창 상단에 제공된 목록의 변수와 [변수 구문](../dashboards/variables/variable-syntax.md)을 사용하여 대상 쿼리를 만듭니다. 목록에는 선택한 데이터 행의 샘플 값이 포함됩니다.
1. 레이블과 설명(선택 사항)을 제공합니다.
    레이블은 시각화 안의 링크 이름으로 사용되며 변수를 포함할 수 있습니다.
1. 변환을 제공합니다(선택 사항, 자세한 내용은 아래 참고).
1. 상단 도구 모음에서 **Save**를 클릭하여 상관관계를 저장하고 상관관계 편집기 모드를 종료합니다.
    상관관계를 만드는 데 사용한 링크는 각 행에서 데이터 링크로 바뀝니다. 링크를 클릭하면 정의한 쿼리가 다른 창에서 실행되며 변수는 선택한 행의 값으로 동적으로 바뀝니다.

## 변환

변환을 사용하면 다른 데이터와 함께 필드에 존재하는 값을 추출할 수 있습니다. 예를 들어 변환을 사용하여 로그 줄의 한 부분을 추출하여 상관관계에 사용할 수 있습니다. 상관관계의 변환에 대한 자세한 내용은 [상관관계](#transformations)를 참고하세요.

편집기 모드에서 생성된 링크 중 하나를 클릭한 후 Transformations 드롭다운 메뉴에서 **Add transformation**을 클릭하여 변환을 추가할 수 있습니다.

다음 단계로 상관관계에 변환을 사용할 수 있습니다.

1. 변환을 적용할 필드를 선택합니다.
    변환에 사용하려는 필드의 부분을 선택합니다. 예를 들어 로그 줄을 선택합니다.
    선택하면 이 필드의 값이 변환을 만드는 데 도움이 되도록 사용됩니다.
1. 변환의 유형을 선택합니다.
    옵션과 관련 설정은 [상관관계](#transformations)를 참고하세요.
1. 선택에 따라 하나 이상의 변수가 채워지거나 표시되는 옵션에 더 많은 사양을 제공해야 할 수 있습니다.
1. **Add transformation to correlation**을 선택하여 지정된 변수를 사용할 수 있는 변수 목록에 추가합니다.

### 정규 표현식에 대한 참고 사항

이 대화 상자의 정규 표현식에서 다른 문서에서 언급하는 `mapValue`는 여기에서 `Variable Name`이라고 합니다. Grafana는 필드 값에서 표현식과 일치하는 모든 텍스트를 강조 표시합니다. 일치 항목에서 추출할 부분을 선택하려면 정규 표현식 캡처 그룹을 사용합니다. 유효한 정규 표현식을 제공하면 변수와 해당 변수의 값이 `Variable Name` 필드 아래에 나타납니다.

## 상관관계 예제

다음 예제는 Explore의 상관관계 편집기를 사용하여 상관관계를 만드는 방법을 보여 줍니다. 이 예제를 따라 하려면 [테스트 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/testdata/#testdata-data-source)를 설정해야 합니다.

### 텍스트에서 그래프로의 상관관계 만들기

이 예제는 Explore의 상관관계 편집기를 사용하여 상관관계를 만드는 방법을 보여 줍니다.

상관관계를 사용하면 한 쿼리의 결과를 사용하여 모든 데이터 소스에서 새 쿼리를 실행할 수 있습니다. 이 예제에서는 테이블 형식 데이터를 렌더링하는 쿼리를 실행합니다. 이 데이터는 그래프 결과를 산출하는 다른 쿼리를 실행하는 데 사용됩니다.

이 예제를 따라 하려면 [테스트 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/testdata/#testdata-data-source)를 설정했는지 확인하세요.

1. Grafana에서 **Explore**로 이동합니다.
1. 페이지 왼쪽 상단의 드롭다운 메뉴에서 **테스트 데이터 소스**를 선택합니다.
1. 오른쪽의 드롭다운 메뉴에서 **+ Add**를 클릭하고 **Add correlation**을 선택합니다.
1. 이제 Explore가 상관관계 편집기 모드이며 파란색 테두리로 표시됩니다.
1. 시나리오 드롭다운 메뉴에서 **CSV File** 시나리오를 선택합니다.
1. **population_by_state.csv** 파일을 선택합니다.
    각 셀은 클릭하여 새 상관관계를 만들기 시작할 수 있는 링크입니다.

    [그림: 상관관계의 원본 선택하기](https://grafana.com/static/img/docs/correlations/screenshot-correlations-editor-source-10.2.png)

1. `State` 열의 셀을 클릭하여 해당 항목에 데이터 링크를 첨부하는 새 상관관계를 만듭니다. 예를 들어 "California"를 선택합니다.
1. 분할 보기에서 왼쪽 창에서 선택한 것과 같은 데이터 소스를 선택합니다.
    쿼리 편집기 위의 도우미에는 대상 쿼리에 사용할 수 있는 모든 변수가 포함됩니다. 변수에는 선택한 행의 모든 데이터 필드(테이블 열)가 포함됩니다.
1. **Scenario** 메뉴에서 **CSV Metric Values**를 선택합니다.
    쿼리 편집기의 `String Input` 필드는 연도별 인구 값이 있는 변수 `${1980},${2000},${2020}`을 제공합니다. 이는 변수 값을 사용하여 그래프를 생성합니다.
1. 쿼리 편집기의 **Alias** 필드에 "${State}"를 입력합니다.

    [그림: 상관관계의 대상 설정하기](https://grafana.com/static/img/docs/correlations/screenshot-correlations-editor-target-10.2.png)

    쿼리를 실행하여 변수의 샘플 값을 사용한 그래프가 생성되는지 확인합니다.

1. **Save**를 클릭하여 상관관계를 저장하고 상관관계 편집기를 종료합니다.

    상관관계가 저장되면 Explore가 왼쪽 창의 쿼리를 다시 실행합니다. 주 이름을 클릭하면 행의 값이 CSV에 삽입된 상태로 오른쪽의 쿼리가 다시 실행되어 그래프가 변경됩니다. 쿼리는 주 이름을 클릭할 때마다 업데이트된 값으로 다시 실행됩니다.

    [그림: 데이터 링크를 클릭한 결과](https://grafana.com/static/img/docs/correlations/screenshot-correlations-example-link-10.2.png)

모든 데이터 소스에 같은 단계를 적용할 수 있습니다. 상관관계를 사용하면 선택한 데이터를 기반으로 동적 쿼리를 실행하는 링크를 시각화에 만들 수 있습니다. 이 예제에서는 쿼리가 반환한 데이터를 사용하여 같은 데이터 소스에서 다른 시각화를 생성하는 새 쿼리를 만들었습니다. 하지만 모든 데이터 소스 사이에 상관관계를 만들어 사용자 지정 탐색 흐름을 만들 수 있습니다.

### 로그에서 테이블로의 상관관계 만들기

이 예제에서는 변환을 사용하여 로그 줄과 다른 필드에서 값을 추출하는 방법을 보여 주는 상관관계를 만듭니다.

이 예제를 따라 하려면 [테스트 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/testdata/#testdata-data-source)를 설정했는지 확인하세요.

1. Grafana에서 **Explore**로 이동합니다.
1. 페이지 왼쪽 상단의 드롭다운 메뉴에서 **테스트 데이터 소스**를 선택합니다.
1. 오른쪽의 드롭다운 메뉴에서 **+ Add**를 클릭하고 **Add correlation**을 선택합니다.
1. 이제 Explore가 상관관계 편집기 모드이며 파란색 테두리로 표시됩니다.
1. **Scenario** 메뉴에서 **Logs**를 선택합니다.
1. 로그 줄을 펼쳐 상관관계 링크를 봅니다. `Correlate with hostname`을 선택합니다.
1. Explore가 분할 보기로 열립니다. 왼쪽 창에서 선택한 것과 같은 데이터 소스를 선택합니다.
    쿼리 편집기 위의 도우미에는 대상 쿼리에 사용할 수 있는 모든 변수가 포함됩니다.
1. 변환 섹션을 펼치고 **Add transformation**을 클릭합니다.
1. **Field** 드롭다운 메뉴에서 **message**를 선택합니다.
    로그 줄이 예제 데이터로 표시됩니다.
1. **Type**에서 **Logfmt**를 선택합니다.
    그러면 변수 목록이 채워집니다.
1. **Add transformation to correlation**을 클릭합니다.
1. **Add transformation**을 다시 클릭하고 **Field**에서 **hostname**을 선택합니다.
1. **Type**에서 **Regular expression**을 선택합니다.
1. **Expression**에 다음을 입력합니다.
    `-([0-9]\*)`
    이는 대시 오른쪽의 모든 숫자를 선택합니다.
1. **Variable Name**에 다음을 입력합니다.
    hostNumber
    그러면 변수 목록이 채워집니다.
1. **Add transformation to correlation**을 클릭하여 다른 변수에 추가합니다.
1. 데이터 소스 편집기에서 **Scenario** 드롭다운 메뉴를 열고 **CSV Content**를 선택합니다.
1. 아래 텍스트 상자에 다음을 입력하고 상관관계를 저장합니다.

    ```csv
    time,msg,hostNumber,status
    ${time},${msg},${hostNumber},${status}
    ```

    그러면 분할 보기가 닫히고 왼쪽 쿼리가 다시 실행됩니다. 로그 줄을 펼쳐 상관관계 버튼을 봅니다. 상관관계 버튼을 클릭하면 `time`(필드), `msg`(로그 줄에서 `logfmt`로 추출), 호스트 번호(`hostname`에서 `regex`로 추출), `status`(로그 줄에서 `logfmt`로 추출)가 있는 분할 보기가 열립니다.
