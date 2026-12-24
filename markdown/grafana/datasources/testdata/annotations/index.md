<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/testdata/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# TestData 어노테이션

TestData 데이터 소스는 시뮬레이션된 [어노테이션](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md) 이벤트를 생성할 수 있습니다. 외부 소스에 연결하지 않고 대시보드와 패널이 어노테이션 마커와 오버레이를 렌더링하는 방식을 테스트하는 데 사용하세요. 생성된 이벤트는 브라우저에서 만들어지며 저장되지 않습니다.

## 시작하기 전에

- [TestData 데이터 소스를 설정](../configure/index.md)합니다.
- Grafana의 [어노테이션](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)을 숙지합니다.

## 어노테이션 쿼리 추가하기

TestData를 사용하는 대시보드 어노테이션 쿼리를 추가하려면 다음을 수행합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Settings**를 클릭합니다.
1. **Annotations** 탭을 선택합니다.
1. **Add annotation query**를 클릭합니다.
1. 어노테이션의 이름을 입력합니다.
1. **Data source** 드롭다운에서 **TestData**를 선택합니다. 드롭다운에는 어노테이션을 지원하는 데이터 소스만 나열됩니다.
1. **Count** 필드를 생성할 이벤트 수로 설정합니다. 기본값: `10`.
1. **Save dashboard**를 클릭합니다.

TestData는 생성된 이벤트를 현재 대시보드 시간 범위에 고르게 분포시킵니다. 각 이벤트에는 링크가 있는 샘플 텍스트와 `text` 및 `server` 태그가 포함됩니다.

## 패널에서 Annotations 시나리오 사용하기

**Annotations** 시나리오를 사용하여 패널 쿼리로 어노테이션 데이터를 생성할 수도 있습니다. 이 시나리오는 어노테이션 데이터 토픽으로 데이터를 반환하므로, Grafana는 이벤트를 시리즈로 그리지 않고 패널 위에 겹쳐진 마커로 렌더링합니다.

Annotations 시나리오는 그 자체로는 눈에 보이는 시리즈를 반환하지 않으므로, 마커를 겹쳐 표시할 대상이 있도록 데이터를 반환하는 두 번째 쿼리를 추가합니다.

1. 패널을 추가하거나 편집하고 **TestData** 데이터 소스를 선택합니다.
1. 첫 번째 쿼리의 **Scenario** 드롭다운에서 **Random Walk**처럼 시리즈를 반환하는 시나리오를 선택합니다.
1. 두 번째 쿼리를 추가한 다음 해당 쿼리의 **Scenario** 드롭다운에서 **Annotations** 시나리오를 선택합니다.
1. Annotations 쿼리의 **Count** 필드를 생성할 이벤트 수로 설정합니다. 기본값: `10`.
1. **Run queries**를 클릭합니다.

Grafana는 첫 번째 쿼리의 시리즈를 그리고 그 위에 어노테이션 마커를 겹쳐 표시합니다. Annotations 시나리오만 단독으로 실행하면 쿼리가 어노테이션 이벤트를 반환하지만 패널에는 눈에 보이는 시리즈가 표시되지 않습니다.

모든 TestData 시나리오에 대한 참조는 [TestData 쿼리 편집기](https://grafana.com/docs/grafana/latest/datasources/testdata/query-editor/)를 참고하세요.

## 예제: 시계열 패널에 어노테이션 겹쳐 표시하기

이 예제에서는 시뮬레이션된 데이터로 시계열 패널을 만든 다음, 패널이 어노테이션 마커를 렌더링하는 방식을 확인할 수 있도록 TestData 어노테이션 쿼리를 추가합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add** 아이콘을 클릭하고 **Visualization**을 선택합니다.
1. **TestData** 데이터 소스를 선택합니다.
1. **Scenario** 드롭다운에서 **Random Walk** 시나리오를 선택합니다.
1. **Run queries**를 클릭하여 시계열을 렌더링합니다.
1. **Back to dashboard**를 클릭한 다음 **Settings**를 클릭합니다.
1. **Annotations** 탭을 선택합니다.
1. **Add annotation query**를 클릭합니다.
1. 어노테이션의 이름을 입력합니다(예: `Test events`).
1. **Data source** 드롭다운에서 **TestData**를 선택합니다.
1. **Count** 필드를 `5`로 설정합니다.
1. **Save dashboard**를 클릭합니다.

Grafana는 시계열 패널의 시간 범위에 세로 어노테이션 마커 다섯 개를 고르게 그립니다. 마커 위로 마우스를 가져가면 샘플 텍스트와 태그가 표시됩니다. 표시되는 마커의 수를 변경하려면 **Count** 필드를 조정합니다.

!!! tip

    패널이 빽빽한 오버레이를 처리하는 방식을 테스트하려면 **Count** 필드를 `100` 같은 높은 값으로 늘립니다. 그러면 간격이 좁은 마커가 많이 생성되어, 밀도가 높을 때의 마커 렌더링과 툴팁 동작을 확인하는 데 유용합니다.

## 제한 사항

- **이벤트는 합성된 것입니다.** TestData는 고정된 샘플 텍스트와 태그를 생성합니다. 이벤트 내용은 맞춤 설정할 수 없습니다.
- **이벤트는 저장되지 않습니다.** 데이터 소스는 쿼리가 실행될 때마다 브라우저에서 이벤트를 만듭니다. TestData는 어노테이션을 저장하거나 외부 소스를 쿼리하지 않습니다.
- **경보 엔진이 평가하지 않습니다.** Annotations 시나리오는 브라우저에서 실행되므로 [Grafana 경보](https://grafana.com/docs/grafana/latest/datasources/testdata/alerting/)나 서버 측 평가가 필요한 상황에서는 사용할 수 없습니다.
