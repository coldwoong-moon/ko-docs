<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/geomap/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 지오맵

지오맵을 사용하면 지리 공간 데이터를 사용하여 세계 지도를 보고 사용자 지정할 수 있습니다. 위치 정보가 포함된 데이터가 있고 이를 지도에 표시하려는 경우 이상적인 시각화입니다.

히트맵과 네트워크 같은 [지도 레이어](#layer-type)를 설정하고 겹쳐 놓을 수 있으며, 포함된 기본 지도나 직접 만든 사용자 지정 지도를 혼합할 수 있습니다. 이를 통해 데이터의 중요한 위치 기반 특성에 쉽게 집중할 수 있습니다.

[그림: 지오맵 시각화](https://grafana.com/static/img/docs/geomap-panel/geomap-example-8-1-0.png)

지오맵에 포커스가 있으면 일반적인 마우스 조작 외에도 화살표 키를 사용하여 이동하거나 더하기(`+`) 및 빼기(`-`) 키 또는 아이콘을 사용하여 확대하고 축소할 수 있습니다.

지오맵은 실시간으로 변하는 위치 데이터가 있고 자동 새로 고침을 사용하여 요소가 어디로 이동하는지 시각화하려는 경우에도 유용합니다.

다음이 필요한 경우 지오맵 시각화를 사용할 수 있습니다.

- 차량과 관련 메트릭 추적
- 네트워크에 있는 데이터 센터나 기타 연결된 자산의 위치와 상태 표시
- 히트맵으로 지리적 추세 표시
- 위치별 HVAC 소비량 또는 태양광 발전량과 태양 위치의 관계 시각화

!!! note

    지오맵 시각화에 대한 의견을 기다립니다. 필요에 따라 [열려 있는 Github 이슈](https://github.com/grafana/grafana/issues?page=1&q=is%3Aopen+is%3Aissue+label%3Aarea%2Fpanel%2Fgeomap)를 확인하고 [새 기능 요청을 제출](https://github.com/grafana/grafana/issues/new?assignees=&labels=type%2Ffeature-request,area%2Fpanel%2Fgeomap&title=Geomap:&projects=grafana-dataviz&template=1-feature_requests.md)해 주세요.

## 지오맵 시각화 설정하기

다음 동영상은 지오맵 시각화를 만드는 초보자용 단계를 제공합니다. 데이터 요구 사항과 주의 사항, 특별한 사용자 지정, 미리 설정된 표시 등을 배울 수 있습니다.

[동영상](https://www.youtube.com/watch?v=HwM8AFQ7EUs)

[Grafana Play: 지오맵 예제](https://play.grafana.org/d/panel-geomap/)

## 지원되는 데이터 형식

지오맵 시각화를 만들려면 위치 정보가 있는 필드가 포함된 데이터셋이 필요합니다.

지원되는 위치 형식은 다음과 같습니다.

- 위도와 경도
- 지오해시(Geohash)
- 조회 코드: 국가, 미국 주 또는 공항

자세히 알아보려면 [Location mode](#location-mode)를 참고하세요.

지오맵은 레이블, 숫자, 히트 크기, 색 등을 정의하기 위해 다양한 데이터 유형의 추가 필드도 지원합니다.

### 예제 - 위도와 경도

위도 및 경도 좌표를 사용할 계획이라면 데이터셋에 필드(또는 열)가 두 개 이상 있어야 합니다. 하나는 `latitude`(`lat`도 사용 가능), 다른 하나는 `longitude`(`lon` 또는 `lng`도 사용 가능)여야 합니다. 이 명명 규칙을 사용하면 시각화가 필드를 자동으로 감지하고 요소를 표시합니다. 위도 하나와 경도 하나가 있으면 필드의 순서는 중요하지 않습니다.

| Name | latitude | longitude | value |
| --------------- | --------- | --------- | ----- |
| Disneyland | 33.8121 | -117.9190 | 4 |
| DisneyWorld | 28.3772 | -81.5707 | 10 |
| EuroDisney | 48.867374 | 2.784018 | 3 |
| Tokyo Disney | 35.6329 | 139.8804 | 70 |
| Shanghai Disney | 31.1414 | 121.6682 | 1 |

위도와 경도 필드의 이름이 다르면 [Location mode](#location-mode) 섹션에 나와 있는 대로 필드를 지정할 수 있습니다.

### 예제 - 지오해시

위치 데이터가 지오해시 형식이면 시각화에는 위치 데이터가 포함된 필드(또는 열)가 하나 이상 필요합니다.

필드 이름이 `geohash`이면 시각화가 위치를 자동으로 감지하고 요소를 표시합니다. 필드의 순서는 중요하지 않으며 데이터셋에는 다른 숫자, 텍스트, 시간 필드가 여러 개 있을 수 있습니다.

| Name | geohash | trips |
| --------- | ------------ | ----- |
| Cancun | d5f21 | 8 |
| Honolulu | 87z9ps | 0 |
| Palm Cove | rhzxudynb014 | 1 |
| Mykonos | swdj02ey9gyx | 3 |

지오해시 위치 데이터가 포함된 필드의 이름이 위와 다르면 [Location mode](#location-mode) 섹션에 설명된 대로 지오해시를 사용하도록 시각화를 설정하고 사용할 필드를 지정할 수 있습니다.

### 예제 - 조회 코드

지오맵 시각화는 국가, 공항 또는 미국 주 코드를 기반으로 위치를 식별할 수 있습니다.

이 설정을 사용하려면 데이터셋에 위치 코드가 포함된 필드(또는 열)가 하나 이상 있어야 합니다.

필드 이름이 `lookup`이면 시각화가 이를 자동으로 감지하고 국가 코드를 기준으로 포인트를 표시합니다.

| Year | lookup | gdp |
| ---- | ------ | --------- |
| 2016 | MEX | 104171935 |
| 2016 | DEU | 94393454 |
| 2016 | FRA | 83654250 |
| 2016 | BRA | 80921527 |
| 2016 | CAN | 79699762 |

공항 코드나 미국 주 코드 같은 다른 위치 유형은 자동으로 감지되지 않습니다.

다른 코드를 사용하거나 필드에 사용자 지정 이름을 지정하려면 [Location mode](#location-mode) 섹션의 단계를 따르세요.

## 설정 옵션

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

### Map view options

지도 뷰는 대시보드를 불러올 때 지도의 초기 뷰를 제어합니다.

#### Initial View

초기 뷰는 패널을 처음 불러올 때 지오맵이 렌더링되는 방식을 설정합니다.

- **View** - 패널을 처음 불러올 때 지도의 중심을 설정합니다. 뷰 선택 항목은 이 목록 다음의 표를 참고하세요.
- **Zoom** - 초기 확대/축소 수준을 설정합니다.
- **Use current map settings** - 현재 지도의 설정을 사용하여 중심을 설정합니다.

| 뷰 선택 항목 | 설명 |
|---|---|
| Fit to data | Map layers의 데이터 범위에 맞게 지도 뷰를 맞추고 데이터가 변경되면 업데이트합니다.<ul><li>**Data** - "All layers", 단일 "Layer" 또는 선택한 레이어의 "Last value"의 데이터를 기준으로 범위를 선택할 수 있는 옵션입니다.</li><li>**Layer** - 단일 "Layer" 또는 레이어의 "Last value"의 데이터에 맞추는 경우 선택할 수 있습니다.</li><li>**Padding** - 데이터 범위를 넘어서는 여백을 상대 백분율로 설정합니다("Last value"만 볼 때는 사용할 수 없습니다).</li><li>**Max zoom** - 데이터에 맞출 때의 최대 확대/축소 수준을 설정합니다.</li> |
| (0°, 0°) | |
| Coordinates | **Latitude**와 **Longitude**를 기준으로 지도 뷰를 설정합니다. |

다음을 포함한 기본 뷰도 사용할 수 있습니다.

|               |               |        |        |           |
| ------------- | ------------- | ------ | ------ | --------- |
| 북아메리카 | 남아메리카 | 유럽 | 아프리카 | 서아시아 |
| 남아시아 | 동남아시아 | 동아시아 | 오스트레일리아 | 오세아니아 |

#### Share view

**Share view** 옵션을 사용하면 같은 대시보드 안에 있는 여러 지도 시각화의 이동 및 확대/축소 동작을 연결할 수 있습니다. 이 옵션이 활성화된 지도 시각화는 그중 하나를 이동하거나 확대/축소할 때 함께 동작하고, 나머지는 독립적으로 유지됩니다.

!!! note

    이 기능이 작동하려면 대시보드를 다시 불러와야 할 수 있습니다.

#### No map repeating

**No map repeating** 옵션은 세계 지도를 이동할 때 기본 지도 타일이 가로로 반복되지 않게 합니다. 이렇게 하면 뷰가 세계 지도의 단일 인스턴스로 제한되고 전 세계 데이터셋을 표시할 때 시각적 혼란을 피할 수 있습니다. 이 옵션을 활성화하면 지도를 다시 초기화해야 합니다.

#### 뷰를 대시보드 변수와 동기화하기

현재 지도의 뷰 범위를 선택한 대시보드 변수에 저장합니다. 지도의 현재 범위를 기준으로 데이터를 동적으로 쿼리할 때 특히 유용합니다.

이 옵션을 사용하려면 다음 단계를 따르세요.

1. **Custom** 유형의 대시보드 변수를 만듭니다.
2. 패널 설정으로 돌아가 이 스위치를 켭니다.
3. **Variable name** 드롭다운 목록에서 새로 만든 변수를 선택합니다.
4. 쿼리에서 변수를 사용합니다.

이 변수에는 쉼표로 구분된 좌표(EPSG:4326)가 포함됩니다. `minLon,minLat,maxLon,maxLat`

### Map layers options

지오맵은 여러 레이어의 표시를 지원합니다. 각 레이어는 기본 지도 위에 지리 공간 데이터를 시각화하는 방식을 결정합니다.

모든 지도에 설정해야 하는 옵션은 세 가지입니다.

- [Layer type](#layer-type)
- [Data](#data)
- [Location mode](#location-mode)

다른 옵션은 지도 레이어 유형에 따라 다르며 레이어 유형 섹션에 설명되어 있습니다.

레이어 컨트롤을 사용하면 레이어를 만들고, 이름을 변경하고, 순서를 바꾸고, 삭제할 수 있습니다.

- **Add layer**는 지오맵에 설정 가능한 데이터 레이어를 추가로 만듭니다. 레이어를 추가하면 레이어 유형을 선택하라는 메시지가 표시됩니다. 패널을 설정하는 동안 언제든지 레이어 유형을 변경할 수 있습니다. 각 레이어 유형에 대한 자세한 내용은 위의 **Layer Types** 섹션을 참고하세요.
- **Edit layer name (pencil icon)** 은 레이어의 이름을 변경합니다.
- **Trash Bin**은 레이어를 삭제합니다.
- **Reorder (six dots/grab handle)** 를 사용하면 레이어 순서를 변경할 수 있습니다. 상위 레이어의 데이터는 하위 레이어의 데이터 위에 나타납니다. 레이어 순서를 쉽게 선택할 수 있도록 끌어다 놓는 동안 시각화가 레이어 순서를 업데이트합니다.

하나의 지오맵에 여러 데이터 레이어를 추가하여 풍부하고 자세한 시각화를 만들 수 있습니다.

#### Layer type

지오맵에는 데이터 레이어 유형 9개와 기본 지도 레이어 유형 5개가 있습니다.

- [Markers](#markers-layer)는 각 데이터 포인트에 마커를 렌더링합니다.
- [Heatmap](#heatmap-layer)은 데이터의 히트맵을 시각화합니다.
- [GeoJSON](#geojson-layer)은 GeoJSON 파일의 정적 데이터를 렌더링합니다.
- [Night / Day](#night--day-layer)는 밤/낮 영역을 렌더링합니다.
- [Route](#route-layer)는 데이터 포인트를 경로로 렌더링합니다.
- [Photos](#photos-layer)는 각 데이터 포인트에 사진을 렌더링합니다.
- [Network](#network-layer)는 데이터에서 네트워크 그래프를 시각화합니다.
- [OpenStreetMap](#openstreetmap-layer)은 협업으로 만든 무료 세계 지리 데이터베이스의 지도를 추가합니다.
- [CARTO basemap](#carto-basemap-layer)은 CARTO Raster 기본 지도의 레이어를 추가합니다.
- [ArcGIS MapServer](#arcgis-mapserver-layer)는 ESRI ArcGIS MapServer의 레이어를 추가합니다.
- [XYZ Tile layer](#xyz-tile-layer)는 일반 타일 레이어의 지도를 추가합니다.
- [MapLibre Style layer](#maplibre-style-layer)는 MapLibre/Mapbox 스타일 URL의 지도를 추가합니다.

실험적인 알파 레이어 유형도 두 가지 있습니다.

- **Icon at last point (Alpha)** 는 마지막 데이터 포인트에 아이콘을 렌더링합니다.
- **Dynamic GeoJSON (Alpha)** 는 쿼리 결과를 기반으로 GeoJSON 파일의 스타일을 지정합니다. **GeoJSON URL**, **ID Field**, **Data style**, **Default style** 옵션이 포함됩니다.

실험적 레이어를 활성화하려면 설정 파일에서 `enable_alpha`를 `true`로 설정합니다.

```
[panels]
enable_alpha = true
```

Docker를 사용하여 실험적 레이어를 활성화하려면 다음 명령을 실행합니다.

```
docker run -p 3000:3000 -e "GF_PANELS_ENABLE_ALPHA=true" grafana/grafana:<VERSION>
```

#### Data

지오맵에는 데이터 소스 쿼리에서 수집한 지리 데이터의 소스가 필요하며, 이 쿼리는 여러 데이터셋을 반환할 수 있습니다. 기본적으로 Grafana는 첫 번째 데이터셋을 선택하지만, 쿼리가 둘 이상의 데이터셋을 반환하면 이 드롭다운에서 다른 데이터셋을 선택할 수 있습니다.

#### Location Mode

선택한 쿼리가 반환하는 데이터를 매핑하는 옵션은 네 가지입니다.

- **Auto**는 위치 데이터를 자동으로 검색합니다. 쿼리가 다음 데이터 필드 이름 중 하나를 기반으로 하는 경우 이 옵션을 사용하세요.
    - geohash: “geohash”
    - latitude: “latitude”, “lat”
    - longitude: “longitude”, “lng”, “lon”
    - lookup: “lookup”
- **Coords**는 쿼리에 좌표 데이터가 있음을 지정합니다. 데이터베이스 쿼리에서 위도와 경도에 해당하는 숫자 데이터 필드를 선택하라는 메시지가 표시됩니다.
- **Geohash**는 쿼리에 지오해시 데이터가 있음을 지정합니다. 데이터베이스 쿼리에서 지오해시에 해당하는 문자열 데이터 필드를 선택하라는 메시지가 표시됩니다.
- **Lookup**은 쿼리에 값으로 매핑해야 하는 위치 이름 데이터가 있음을 지정합니다. 데이터베이스 쿼리의 조회 필드와 지명 사전(gazetteer)을 선택하라는 메시지가 표시됩니다. 지명 사전은 쿼리한 데이터를 지리적 지점에 매핑하는 데 사용되는 디렉터리입니다.

#### Markers 레이어

마커 레이어를 사용하면 데이터 포인트를 원, 사각형, 삼각형, 별 등 다양한 마커 모양으로 표시할 수 있습니다.

[그림: Markers 레이어](https://grafana.com/static/img/docs/geomap-panel/geomap-markers-8-1-0.png)

| 옵션 | 설명 |
| ------ | ----------- |
| Data | 레이어의 데이터 설정을 지정합니다. 자세한 내용은 [Data](#data)를 참고하세요. |
| Location | 레이어의 데이터 설정을 지정합니다. 자세한 내용은 [Location Mode](#location-mode)를 참고하세요. |
| Size | 마커의 크기를 설정합니다. 기본값은 데이터와 관계없이 모든 마커 크기를 같게 만드는 `Fixed size`입니다. 선택한 필드에 해당하는 데이터를 기준으로 마커 크기를 지정하는 옵션도 있습니다. 마커가 이 범위 안에서 조정될 수 있도록 `Min` 및 `Max` 마커 크기를 설정해야 합니다. |
| Symbol | 데이터에 추가적인 시각적 맥락을 제공하는 데 도움이 되는 기호, 아이콘 또는 그래픽을 선택할 수 있습니다. 단순한 기호나 Unicon 라이브러리처럼 Grafana에 포함된 자산 중에서 선택하세요. 이미지 자산이 있는 URL을 지정할 수도 있습니다. 이미지는 SVG(Scalable Vector Graphic)여야 합니다. |
| Symbol vertical align | 데이터 포인트를 기준으로 기호의 세로 정렬을 설정합니다. 기호의 회전 각도가 데이터 포인트를 중심으로 먼저 적용된 다음 기호의 회전을 기준으로 세로 정렬이 적용됩니다. |
| Symbol horizontal align | 데이터 포인트를 기준으로 기호의 가로 정렬을 설정합니다. 기호의 회전 각도가 데이터 포인트를 중심으로 먼저 적용된 다음 기호의 회전을 기준으로 가로 정렬이 적용됩니다. |
| Color | 마커의 색을 설정합니다. 기본값인 `Fixed color`는 모든 마커를 특정 색으로 설정합니다. 선택한 필드의 데이터 포인트 값과 `Standard options` 섹션에 설정된 색 구성표에 따라 조건부로 색을 지정하는 옵션도 있습니다. |
| Fill opacity | 각 마커의 투명도를 설정합니다. |
| Rotation angle | 각 마커의 회전 각도를 도 단위로 설정합니다. 기본값은 데이터와 관계없이 모든 마커를 같은 각도로 회전시키는 `Fixed value`입니다. 선택한 필드에 해당하는 데이터를 기준으로 마커의 회전을 설정하는 옵션도 있습니다. |
| Text label | 각 마커의 텍스트 레이블을 설정합니다. |
| Show legend | 레이어의 범례를 켜거나 끌 수 있습니다. |
| Display tooltip | 레이어의 툴팁을 켜거나 끌 수 있습니다. |

#### Heatmap 레이어

히트맵 레이어는 여러 데이터 포인트를 군집화하여 밀도가 서로 다른 위치를 시각화합니다. 히트맵 레이어를 추가하는 방법은 다음과 같습니다.

Data Layer 아래의 드롭다운 메뉴를 클릭하고 `Heatmap`을 선택합니다.

`Markers`와 마찬가지로 시각화할 데이터 포인트와 시각화 방식을 결정하는 다양한 옵션이 표시됩니다.

[그림: Heatmap 레이어](https://grafana.com/static/img/docs/geomap-panel/geomap-heatmap-8-1-0.png)

| 옵션 | 설명 |
| ------ | ----------- |
| Data | 레이어의 데이터 설정을 지정합니다. 자세한 내용은 [Data](#data)를 참고하세요. |
| Location | 레이어의 데이터 설정을 지정합니다. 자세한 내용은 [Location mode](#location-mode)를 참고하세요. |
| Weight values | 마커의 크기를 설정합니다. 기본값은 데이터와 관계없이 모든 마커 크기를 같게 만드는 `Fixed size`입니다. 선택한 필드에 해당하는 데이터를 기준으로 마커 크기를 지정하는 옵션도 있습니다. 마커가 이 범위 안에서 조정될 수 있도록 `Min` 및 `Max` 마커 크기를 설정해야 합니다. |
| Radius | 히트맵 클러스터의 크기를 설정합니다. |
| Blur | 각 클러스터의 흐림 정도를 설정합니다. |
| Opacity | 각 클러스터의 불투명도를 설정합니다. |
| Display tooltip | 레이어의 툴팁을 켜거나 끌 수 있습니다. |

#### GeoJSON 레이어

GeoJSON 레이어를 사용하면 파일 시스템에서 정적 GeoJSON 파일을 선택하고 불러올 수 있습니다.

| 옵션 | 설명 |
| ------ | ----------- |
| GeoJSON URL | Grafana에 포함된 GeoJSON 파일을 선택할 수 있게 합니다. URL을 직접 입력할 수도 있으며 변수가 지원됩니다. |
| Default style | 위의 규칙 중 일치하는 것이 없을 때 적용할 스타일을 제어합니다.<ul><li>**Color** - 기본 스타일의 색을 설정합니다</li><li>**Opacity** - 기본 불투명도를 설정합니다</li></ul> |
| Style Rules | 피처 프로퍼티를 기반으로 스타일을 적용합니다. <ul><li>**Rule** - 규칙을 정의하기 위해 GeoJSON 파일에서 *feature*, *condition*, *value*를 선택할 수 있습니다. 휴지통 아이콘을 사용하여 현재 규칙을 삭제할 수 있습니다.</li><li>**Color** - 현재 규칙의 스타일 색을 설정합니다</li><li>**Opacity** - 현재 규칙의 투명도 수준을 설정합니다</li> |
| Display tooltip | 레이어의 툴팁을 켜거나 끌 수 있습니다. |

스타일은 GeoJSON의 "properties" 객체 안에서 설정할 수 있으며 다음 지오메트리를 지원합니다.

**Polygon, MultiPolygon**

- **"fill"** - 폴리곤 내부의 색
- **"fill-opacity"** - 폴리곤 내부의 불투명도
- **"stroke-width"** - 폴리곤을 이루는 선의 너비

**Point, MultiPoint**

- **"marker-color"** - 포인트의 색
- **"marker-size"** - 포인트의 크기

**LineString, MultiLineString**

- **"stroke"** - 선의 색
- **"stroke-width"** - 선의 너비

#### Night / Day 레이어

Night / Day 레이어는 현재 시간 범위를 기준으로 밤과 낮 영역을 표시합니다.

[그림: 지오맵 패널 Night / Day](https://grafana.com/static/img/docs/geomap-panel/geomap-day-night-9-1-0.png)

| 옵션 | 설명 |
| ------ | ----------- |
| Data | 레이어의 데이터셋을 설정합니다. 자세한 내용은 [Data](#data)를 참고하세요. |
| Show | 밤과 낮 영역을 결정할 패널 시간 범위의 끝점을 선택합니다. **From** 또는 **To**를 선택하세요. |
| Night region color | 밤 영역의 색을 선택합니다. |
| Display sun | 태양 아이콘을 켜거나 끕니다. |
| Opacity | 불투명도를 `0`(투명)에서 `1`(불투명)까지 설정합니다. |
| Display tooltip | 레이어의 툴팁을 켜거나 끌 수 있습니다. |

[OpenLayers 확장 - DayNight](https://viglino.github.io/ol-ext/examples/layer/map.daynight.html)

#### Route 레이어

Route 레이어는 데이터 포인트를 경로로 렌더링합니다.

[그림: 지오맵 패널 Route](https://grafana.com/media/docs/grafana/geomap-route-layer-basic-9-4-0.png)

이 레이어는 화살표가 있는 경로를 렌더링할 수도 있습니다.

[그림: 크기가 있는 지오맵 패널 Route 화살표](https://grafana.com/media/docs/grafana/geomap-route-layer-arrow-size-9-4-0.png)

| 옵션 | 설명 |
| ------ | ----------- |
| Data | 레이어의 데이터 설정을 지정합니다. 자세한 내용은 [Data](#data)를 참고하세요. |
| Location | 레이어의 데이터 설정을 지정합니다. 자세한 내용은 [Location mode](#location-mode)를 참고하세요. |
| Size | 경로 두께를 설정합니다. 기본적으로 고정 값입니다. 필드 데이터를 선택하면 필드 데이터가 조정될 수 있는 Min 및 Max 범위를 설정할 수 있습니다. |
| Color | 경로 색을 설정합니다. 기본적으로 `Fixed color`로 설정됩니다. 색을 필드 데이터에 연결할 수도 있습니다. |
| Fill opacity | 경로의 불투명도를 설정합니다. |
| Text label | 각 경로의 텍스트 레이블을 설정합니다. |
| Arrow | 데이터 순서에 따라 경로를 따라 표시할 화살표 스타일을 설정합니다. **None**, **Forward**, **Reverse** 중에서 선택합니다. |
| Display tooltip | 레이어의 툴팁을 켜거나 끌 수 있습니다. |

[OpenLayers 확장 - Flow Line Style](http://viglino.github.io/ol-ext/examples/style/map.style.gpxline.html)

#### Photos 레이어

Photos 레이어는 각 데이터 포인트에 사진을 렌더링합니다.

[그림: 지오맵 패널 Photos](https://grafana.com/static/img/docs/geomap-panel/geomap-photos-9-3-0.png)

| 옵션 | 설명 |
| ------ | ----------- |
| Data | 레이어의 데이터 설정을 지정합니다. 자세한 내용은 [Data](#data)를 참고하세요. |
| Location | 레이어의 데이터 설정을 지정합니다. 자세한 내용은 [Location mode](#location-mode)를 참고하세요. |
| Image Source field | 다음 형식 중 하나의 이미지 데이터가 포함된 문자열 필드를 선택할 수 있습니다.<ul><li>**Image URLs**</li><li>**Base64 encoded** - 이미지 바이너리("data:image/png;base64,...")</li></ul> |
| Kind | 이미지 둘레의 프레임 스타일을 설정합니다. **Square**, **Circle**, **Anchored**, **Folio** 중에서 선택합니다. |
| Crop | 이미지를 맞게 자를지 여부를 전환합니다. |
| Shadow | 이미지 뒤의 상자 그림자를 켜거나 끕니다. |
| Border | 이미지 둘레의 테두리 크기를 설정합니다. |
| Border color | 이미지 둘레의 테두리 색을 설정합니다. |
| Radius | 이미지의 전체 크기를 픽셀 단위로 설정합니다. |
| Display tooltip | 레이어의 툴팁을 켜거나 끌 수 있습니다. |

[OpenLayers 확장 - Image Photo Style](http://viglino.github.io/ol-ext/examples/style/map.style.photo.html)

#### Network 레이어

Network 레이어는 네트워크 그래프를 렌더링합니다. 이 레이어는 [노드 그래프 시각화가 지원하는 데이터 형식](../node-graph/index.md#data-api)과 같은 형식을 지원하며, 노드 데이터에 [지리 공간 데이터](#location-mode)가 추가로 포함됩니다. 지리 공간 데이터는 지도에서 노드의 위치를 찾아 렌더링하는 데 사용됩니다.

[그림: 지오맵 네트워크 레이어](https://grafana.com/media/docs/grafana/screenshot-grafana-10-1-geomap-network-layer-v2.png)

노드 그래프 데이터를 네트워크 레이어로 변환할 수 있습니다.

[동영상](https://grafana.com/media/docs/grafana/screen-recording-10-1-geomap-network-layer-from-node-graph.mp4)

| 옵션 | 설명 |
| ------ | ----------- |
| Data | 레이어의 데이터 설정을 지정합니다. 자세한 내용은 [Data](#data)를 참고하세요. |
| Location | 레이어의 데이터 설정을 지정합니다. 자세한 내용은 [Location mode](#location-mode)를 참고하세요. |
| Arrow | 각 엣지에 표시할 화살표 방향을 설정합니다. forward는 소스에서 대상으로 향함을 의미합니다. **None**, **Forward**, **Reverse**, **Both** 중에서 선택합니다. |
| Show legend | 레이어의 범례를 켜거나 끌 수 있습니다. **참고:** 현재 범례는 노드 데이터만 지원합니다. |
| Display tooltip | 레이어의 툴팁을 켜거나 끌 수 있습니다. |

##### Node styles options

| 옵션 | 설명 |
| ------ | ----------- |
| Size | 노드의 크기를 설정합니다. 기본값은 데이터와 관계없이 모든 노드 크기를 같게 만드는 `Fixed size`입니다. 선택한 필드에 해당하는 데이터를 기준으로 노드 크기를 지정하는 옵션도 있습니다. 노드가 이 범위 안에서 조정될 수 있도록 `Min` 및 `Max` 노드 크기를 설정해야 합니다. |
| Symbol | 데이터에 추가적인 시각적 맥락을 제공하는 데 도움이 되는 기호, 아이콘 또는 그래픽을 선택할 수 있습니다. 단순한 기호나 Unicon 라이브러리처럼 Grafana에 포함된 자산 중에서 선택하세요. 이미지 자산이 있는 URL을 지정할 수도 있습니다. 이미지는 SVG(Scalable Vector Graphic)여야 합니다. |
| Color | 노드의 색을 설정합니다. 기본값인 `Fixed color`는 모든 노드를 특정 색으로 설정합니다. 선택한 필드의 데이터 포인트 값과 `Standard options` 섹션에 설정된 색 구성표에 따라 조건부로 색을 지정하는 옵션도 있습니다. |
| Fill opacity | 각 노드의 투명도를 설정합니다. |
| Rotation angle | 각 노드의 회전 각도를 도 단위로 설정합니다. 기본값은 데이터와 관계없이 모든 노드를 같은 각도로 회전시키는 `Fixed value`입니다. 선택한 필드에 해당하는 데이터를 기준으로 노드의 회전을 설정하는 옵션도 있습니다. |
| Text label | 각 노드의 텍스트 레이블을 설정합니다. |

##### Edge styles options

| 옵션 | 설명 |
| ------ | ----------- |
| Size | 엣지의 선 너비를 설정합니다. 기본값은 데이터와 관계없이 모든 엣지의 선 너비를 같게 만드는 `Fixed size`입니다. 선택한 필드에 해당하는 데이터를 기준으로 엣지 크기를 지정하는 옵션도 있습니다. 엣지가 이 범위 안에서 조정될 수 있도록 `Min` 및 `Max` 엣지 크기를 설정해야 합니다. |
| Color | 엣지의 색을 설정합니다. 기본값인 `Fixed color`는 모든 엣지를 특정 색으로 설정합니다. 선택한 필드의 데이터 포인트 값과 `Standard options` 섹션에 설정된 색 구성표에 따라 조건부로 색을 지정하는 옵션도 있습니다. |
| Fill opacity | 각 엣지의 투명도를 설정합니다. |
| Text label | 각 엣지의 텍스트 레이블을 설정합니다. |

#### OpenStreetMap 레이어

협업으로 만든 무료 세계 지리 데이터베이스의 지도입니다.

[그림: 지오맵 패널 OpenStreetMap](https://grafana.com/static/img/docs/geomap-panel/geomap-osm-9-1-0.png)

- **Opacity** 0(투명)에서 1(불투명)까지
- **Display tooltip** - 레이어의 툴팁을 켜거나 끌 수 있습니다.

[OpenStreetMap 소개](https://www.openstreetmap.org/about)

#### CARTO basemap 레이어

CARTO 레이어는 CARTO Raster 기본 지도에서 가져옵니다.

- **Theme**
    - Auto
    - Light

        [그림: 지오맵 패널 CARTO light 예제](https://grafana.com/static/img/docs/geomap-panel/geomap-carto-light-9-1-0.png)

    - Dark

        [그림: 지오맵 패널 CARTO dark 예제](https://grafana.com/static/img/docs/geomap-panel/geomap-carto-dark-9-1-0.png)

- **Show labels**는 지도 위에 국가 세부 정보를 표시합니다.
- **Opacity** 0(투명)에서 1(불투명)까지
- **Display tooltip** - 레이어의 툴팁을 켜거나 끌 수 있습니다.

[CARTO 소개](https://carto.com/about-us/)

#### ArcGIS MapServer 레이어

ArcGIS 레이어는 ESRI ArcGIS MapServer의 레이어입니다.

- 지도 유형을 선택하는 **Server Instance**.
    - World Street Map

        [그림: 지오맵 패널 ArcGIS World Street Map](https://grafana.com/static/img/docs/geomap-panel/geomap-arcgis-wsm-9-1-0.png)

    - World Imagery

        [그림: 지오맵 패널 ArcGIS World Imagery](https://grafana.com/static/img/docs/geomap-panel/geomap-arcgis-wi-9-1-0.png)

    - World Physical

        [그림: 지오맵 패널 ArcGIS World Physical](https://grafana.com/static/img/docs/geomap-panel/geomap-arcgis-wp-9-1-0.png)

    - Topographic

        [그림: 지오맵 패널 ArcGIS Topographic](https://grafana.com/static/img/docs/geomap-panel/geomap-arcgis-topographic-9-1-0.png)

    - USA Topographic

        [그림: 지오맵 패널 ArcGIS USA Topographic](https://grafana.com/static/img/docs/geomap-panel/geomap-arcgis-usa-topographic-9-1-0.png)

    - World Ocean

        [그림: 지오맵 패널 ArcGIS World Ocean](https://grafana.com/static/img/docs/geomap-panel/geomap-arcgis-ocean-9-1-0.png)

    - Custom MapServer(형식은 [XYZ](#xyz-tile-layer) 참고)
        - URL template
        - Attribution
- **Opacity** 0(투명)에서 1(불투명)까지
- **Display tooltip** - 레이어의 툴팁을 켜거나 끌 수 있습니다.

##### 추가 정보

- [ArcGIS Services](https://services.arcgisonline.com/arcgis/rest/services)
- [ESRI 소개](https://www.esri.com/en-us/about/about-esri/overview)

#### XYZ Tile 레이어

XYZ Tile 레이어는 일반 타일 레이어의 지도입니다.

[그림: 지오맵 패널 xyz 예제](https://grafana.com/static/img/docs/geomap-panel/geomap-xyz-9-1-0.png)

- **URL template** - {z}/{x}/{y}가 포함된 유효한 타일 서버 URL을 설정합니다. 예: `https://tile.openstreetmap.org/{z}/{x}/{y}.png`. 대시보드 변수가 지원됩니다. 예: `https://example.com/maps/${version}/{z}/{x}/{y}.png`.
- **Attribution**은 [지도 컨트롤](#show-optional-attribution)에 표시되는 경우 레이어의 출처 문자열을 설정합니다. 대시보드 변수가 지원됩니다.
- **Min zoom** - 최소 확대/축소 수준입니다. 이 수준 아래에서는 타일을 불러오지 않습니다.
- **Max zoom** - 서버가 제공하는 최대 확대/축소 수준입니다. 이 수준을 넘으면 기존 타일을 확대하여 지도를 렌더링합니다.
- **Opacity** 0(투명)에서 1(불투명)까지

##### 추가 정보

- [Tiled Web Map 위키백과](https://en.wikipedia.org/wiki/Tiled_web_map)
- [OpenStreetMap 타일 서버 목록](https://wiki.openstreetmap.org/wiki/Tile_servers)

#### MapLibre Style 레이어

MapLibre Style 레이어는 MapLibre/Mapbox `style.json` URL을 사용하여 정의된 지도입니다. 스타일에는 타일의 URL, 레이어 정의 등이 포함됩니다. 일반적으로 래스터 타일이 아니라 벡터 타일을 기반으로 합니다.

- **URL template** - 유효한 스타일 URL을 설정합니다. 예: `https://demotiles.maplibre.org/style.json`
- **Public access token** - mapbox 지도용 API 토큰입니다. `mapbox://` URL에서만 작동합니다. 자세한 내용은 [mapbox 액세스 토큰 문서](https://docs.mapbox.com/help/dive-deeper/access-tokens/)를 참고하세요. 그 밖의 경우에는 URL에 토큰을 포함해야 할 수 있습니다. 예: `https://example.com/map/style.json?key=XXX`.

### Basemap layer options

기본 지도 레이어는 지도 애플리케이션의 시각적 토대를 제공합니다. 일반적으로 전 세계를 포괄하는 데이터가 포함됩니다. 여러 기본 레이어 옵션을 사용할 수 있으며, 각각 기본 지도의 스타일을 지정하는 고유한 설정 옵션이 있습니다.

기본 지도 레이어 유형은 레이어로도 추가할 수 있습니다. 불투명도를 지정할 수 있습니다.

지오맵에서 선택할 수 있는 기본 지도 레이어 유형은 다섯 가지입니다.

- [OpenStreetMap](#openstreetmap-layer)은 협업으로 만든 무료 세계 지리 데이터베이스의 지도를 추가합니다.
- [CARTO basemap](#carto-basemap-layer)은 CARTO Raster 기본 지도의 레이어를 추가합니다.
- [ArcGIS MapServer](#arcgis-mapserver-layer)는 ESRI ArcGIS MapServer의 레이어를 추가합니다.
- [XYZ Tile layer](#xyz-tile-layer)는 일반 타일 레이어의 지도를 추가합니다.
- [MapLibre Style layer](#maplibre-style-layer)는 MapLibre/Mapbox 스타일 URL의 지도를 추가합니다.

기본값으로 사용되는 기본 지도 레이어는 CARTO 지도입니다. `.ini` 설정 파일에서 사용자 지정 기본 레이어를 정의할 수 있습니다.

[그림: 기본 지도 레이어 옵션](https://grafana.com/static/img/docs/geomap-panel/geomap-baselayer-8-1-0.png)

#### 프로비저닝으로 기본 베이스 레이어 설정하기

Grafana의 프로비저닝 시스템과 설정 파일을 사용하여 기본값으로 쓸 베이스 지도를 설정할 수 있습니다. 모든 설정에 대한 자세한 내용은 [프로비저닝 문서 페이지](../../../../administration/provisioning/index.md)를 참고하세요.

JSON 설정 옵션 `default_baselayer_config`를 사용하여 기본값으로 쓸 베이스 지도를 정의합니다. 현재 `carto`, `esri-xyz`, `osm-standard`, `xyz`, `maplibre` 다섯 가지 베이스 지도 옵션 중에서 선택할 수 있습니다. 다음은 각 베이스 지도 옵션의 프로비저닝 예제입니다.

- **carto**는 CartoDB 타일 서버를 불러옵니다. 베이스 지도의 테마로 `auto`, `dark`, `light` 중에서 선택할 수 있으며 아래와 같이 설정할 수 있습니다. `showLabels` 태그는 Grafana가 지도 위에 국가 세부 정보를 표시할지 여부를 결정합니다. 예를 들면 다음과 같습니다.

```ini
[geomap]
default_baselayer_config = `{
  "type": "carto",
  "config": {
    "theme": "auto",
    "showLabels": true
  }
}`
```

- **esri-xyz**는 ESRI 타일 서버를 불러옵니다. 다양한 지도 스타일을 표시하는 서버 인스턴스 `world-imagery`, `world-physical`, `topo`, `usa-topo`, `ocean`이 이미 구현되어 있습니다. `custom` 서버 옵션을 사용하면 자체 ArcGIS 지도 서버를 설정할 수 있습니다. 예를 들면 다음과 같습니다.

=== "World imagery"

    ```ini
    [geomap]
    default_baselayer_config = `{
      "type": "esri-xyz",
      "config": {
        "server": "world-imagery"
      }
    }`
    ```

=== "Custom"

    ```ini
    [geomap]
    default_baselayer_config = `{
      "type": "esri-xyz",
      "config": {
        "server": "custom",
        "url": "[tile server url]",
        "attribution": "[tile server attribution]"
      }
    }`
    ```

- **osm-standard**는 OpenStreetMap 타일 서버를 불러옵니다. 추가 설정이 필요하지 않으며 `config` 필드는 비워 둘 수 있습니다. 예를 들면 다음과 같습니다.

```ini
default_baselayer_config = `{
  "type": "osm-standard",
  "config": {}
}`
```

- **xyz**는 사용자가 정의한 사용자 지정 타일 서버를 불러옵니다. 이 옵션에서 기본 베이스 지도를 제대로 불러오려면 {z}/{x}/{y}가 포함된 유효한 타일 서버 `url`을 설정하세요. 예를 들면 다음과 같습니다.

```ini
default_baselayer_config = `{
  "type": "xyz",
  "config": {
    "attribution": "OpenStreetMap",
    "url": "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
  }
}`
```

- **maplibre**는 사용자가 정의한 사용자 지정 타일 서버를 불러옵니다. 이 옵션에서 기본 베이스 지도를 제대로 불러오려면 유효한 스타일 `url`을 설정하세요. 예를 들면 다음과 같습니다.

```ini
default_baselayer_config = `{
  "type": "maplibre",
  "config": {
    "url": "https://demotiles.maplibre.org/style.json"
  }
}`
```

`enable_custom_baselayers`를 사용하면 이미 구현되어 있는 사용자 지정 오픈 소스 베이스 지도를 활성화하거나 비활성화할 수 있습니다. 기본값은 `true`입니다.

### Map controls options

지도 컨트롤 섹션에는 지도 정보와 도구 오버레이에 대한 다양한 옵션이 있습니다.

| 옵션 | 설명 |
| ------ | ----------- |
| [Show zoom control](#show-zoom-control) | 왼쪽 위 모서리에 확대/축소 컨트롤을 표시합니다. |
| [Mouse wheel zoom](#mouse-wheel-zoom) | 마우스 휠을 사용하여 확대하거나 축소할 수 있게 합니다. |
| [Show optional attribution](#show-optional-attribution) | 라이선스에서 출처 표시를 요구하지 않는 기본 지도 레이어의 출처를 표시합니다. |
| [Show scale](#show-scale) | 왼쪽 아래 모서리에 축척 정보를 미터(m) 또는 킬로미터(km) 단위로 표시합니다. |
| [Show measure tools](#show-measure-tools) | 오른쪽 위 모서리에 측정 도구를 표시합니다. [Length](#length) 및 [Area](#area) 옵션이 포함됩니다. |
| [Show debug](#show-debug) | 오른쪽 위 모서리에 디버그 정보를 표시합니다. |
| [Tooltip](#tooltip) | 툴팁의 표시를 제어합니다. |

#### Show zoom control

왼쪽 위 모서리에 확대/축소 컨트롤을 표시합니다. 이 컨트롤은 마우스가 없는 시스템을 사용할 때 유용할 수 있습니다.

[그림: 지오맵 패널 확대/축소](https://grafana.com/static/img/docs/geomap-panel/geomap-map-controls-zoom-9-1-0.png)

#### Mouse wheel zoom

마우스 휠을 사용하여 확대하거나 축소할 수 있게 합니다.

#### Show optional attribution

라이선스에서 출처 표시를 요구하지 않는 기본 지도 레이어의 출처를 표시합니다. 레이어 라이선스가 출처 표시를 요구하는 경우 Grafana는 항상 출처를 표시하며 이 옵션은 효과가 없습니다.

[그림: 지오맵 패널 출처 표시](https://grafana.com/static/img/docs/geomap-panel/geomap-map-controls-attribution-9-1-0.png)

#### Show scale

왼쪽 아래 모서리에 축척 정보를 미터(m) 또는 킬로미터(km) 단위로 표시합니다.

[그림: 지오맵 패널 축척](https://grafana.com/static/img/docs/geomap-panel/geomap-map-controls-scale-9-1-0.png)

#### Show measure tools

오른쪽 위 모서리에 측정 도구를 표시합니다. 측정값은 이 컨트롤이 열려 있을 때만 나타납니다.

[그림: 지오맵 패널 측정](https://grafana.com/static/img/docs/geomap-panel/geomap-map-controls-measure-9-1-0.png)

- **클릭**하여 측정을 시작합니다
- **계속 클릭**하여 측정을 이어 갑니다
- **두 번 클릭**하여 측정을 끝냅니다

측정 유형이나 단위를 변경하면 이전 측정값이 지도에서 제거됩니다. 컨트롤을 닫았다가 다시 열면 가장 최근의 측정값이 표시됩니다. 측정값은 클릭하고 끌어서 수정할 수 있습니다.

##### Length

지오메트리의 구면 길이를 구합니다. 이 길이는 좌표 사이 대권 거리의 합입니다. 여러 부분으로 된 지오메트리의 경우 길이는 각 부분 길이의 합입니다. 지오메트리는 'EPSG:3857'인 것으로 가정합니다.

- **미터법(m/km)**
- **피트(ft)**
- **마일(mi)**
- **해리(nmi)**

[그림: 지오맵 패널 길이 측정](https://grafana.com/static/img/docs/geomap-panel/geomap-map-controls-measure-length-9-1-0.png)

##### Area

지오메트리의 구면 면적을 구합니다. 이 면적은 폴리곤의 변이 구면 위 대권의 선분이라고 가정하여 계산됩니다. 지오메트리는 'EPSG:3857'인 것으로 가정합니다.

- **제곱미터(m²)**
- **제곱킬로미터(km²)**
- **제곱피트(ft²)**
- **제곱마일(mi²)**
- **에이커(acre)**
- **헥타르(ha)**

[그림: 지오맵 패널 면적 측정](https://grafana.com/static/img/docs/geomap-panel/geomap-map-controls-measure-area-9-1-0.png)

#### Show debug

오른쪽 위 모서리에 디버그 정보를 표시합니다. 데이터 소스를 디버깅하거나 검증할 때 유용할 수 있습니다.

- **Zoom**은 지도의 현재 확대/축소 수준을 표시합니다.
- **Center**는 지도 중심의 현재 **경도**, **위도**를 표시합니다.

[그림: 지오맵 패널 디버그](https://grafana.com/static/img/docs/geomap-panel/geomap-map-controls-debug-9-1-0.png)

#### Tooltip

툴팁은 **Markers**, **Heatmap**, **Photos** 레이어에서 지원됩니다. 이러한 레이어 유형에서는 다음 툴팁 옵션 중에서 선택합니다.

- **None**은 데이터 포인트를 클릭할 때만 툴팁을 표시합니다.
- **Details**는 데이터 포인트 위에 마우스 포인터를 올리면 툴팁을 표시합니다.

지오맵의 데이터 포인트가 한 행을 나타내는 경우, 즉 응답 데이터의 한 행만 해당 포인트와 관련된 경우 툴팁은 행의 이름과 값이 있는 그리드를 표시합니다.

[그림: 연결된 데이터 행이 하나인 데이터 포인트](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-single-row-marker-v12.1.png)

데이터 포인트가 둘 이상의 행을 나타내는 경우, 즉 행은 다르지만 지리 정보가 같은 경우 각 행이 단일 항목으로 나타납니다.

[그림: 연결된 데이터 행이 여러 개인 데이터 포인트](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-multiple-row-marker-v12.1.png)

각 툴팁 행에 표시되는 텍스트는 각 데이터 행의 첫 번째 필드 값과 연결됩니다. 클릭하면 펼쳐져 데이터 행의 전체 세부 정보가 표시됩니다.

!!! note

    각 세부 정보 행에 나타나는 데이터는 기본 쿼리와 쿼리 결과에 적용된 변환에 따라 결정되며 툴팁 옵션으로 직접 제어할 수 없습니다.

### Standard options

패널 편집기 창의 **Standard options**를 사용하면 시각화에서 필드 데이터가 표시되는 방식을 변경할 수 있습니다. 표준 옵션을 설정하면 변경 사항이 모든 필드나 시리즈에 적용됩니다. 필드 표시를 더 세밀하게 제어하려면 [재정의 설정하기](../../configure-overrides/index.md)를 참고하세요.

| 옵션 | 설명 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit | 필드가 사용할 단위를 선택합니다. |
| Min/Max | 백분율 임계값 계산에 사용되는 최솟값과 최댓값을 설정하거나, 자동으로 계산되도록 이 필드를 비워 둡니다. |
| Field min/max | 필드의 최솟값이나 최댓값에 따라 Grafana가 각 필드의 최소 또는 최대를 개별적으로 계산하게 하려면 **Field min/max**를 활성화합니다. |
| Decimals | Grafana가 렌더링된 값에 포함하는 소수 자릿수를 지정합니다. |
| Display name | 모든 필드의 표시 제목을 설정합니다. 필드 제목에 변수를 사용할 수 있습니다. |
| Color scheme | 전체 시각화의 단일 색 또는 여러 색을 설정합니다. |
| No value | 필드 값이 비어 있거나 null일 때 Grafana가 표시할 내용을 입력합니다. 기본값은 하이픈(-)입니다. |

더 알아보려면 [표준 옵션 설정하기](../../configure-standard-options/index.md)를 참고하세요.

### Data links and actions

데이터 링크를 사용하면 원본 패널의 맥락을 유지하면서 다른 패널, 대시보드, 외부 리소스로 연결할 수 있습니다.
시리즈 이름이나 커서 아래의 값까지 포함하는 링크를 만들 수 있습니다.

!!! note

    이 시각화에서는 액션이 지원되지 않습니다.

데이터 링크마다 다음 옵션을 설정합니다.

- **Title**
- **URL**
- **Open in new tab**

더 알아보려면 [데이터 링크와 액션 설정하기](../../configure-data-links/index.md)를 참고하세요.

### Value mappings

값 매핑은 시각화에 데이터가 표시되는 방식을 변경하는 데 사용할 수 있는 기법입니다.

값 매핑마다 다음 옵션을 설정합니다.

- **Condition** - 표시 텍스트와 (선택적으로) 색에 매핑할 대상을 선택합니다.
    - **Value** - 특정 값
    - **Range** - 숫자 범위
    - **Regex** - 정규 표현식
    - **Special** - `Null`, `NaN`(숫자가 아님) 같은 특수 값이나 `true`, `false` 같은 불리언 값
- **Display text**
- **Color**(선택 사항)
- **Icon**(캔버스 전용)

더 알아보려면 [값 매핑 설정하기](../../configure-value-mappings/index.md)를 참고하세요.

### Thresholds

임계값은 메트릭에 설정하는 값이나 제한으로, 이를 충족하거나 초과하면 시각적으로 반영됩니다. 임계값은 쿼리 결과에 따라 시각화의 스타일과 색을 조건부로 지정하는 한 가지 방법입니다.

임계값마다 다음 옵션을 설정합니다.

| 옵션 | 설명 |
| --------------- | -------------------------------------------- |
| Value | 각 임계값의 값을 설정합니다. |
| Thresholds mode | **Absolute**와 **Percentage** 중에서 선택합니다. |

더 알아보려면 [임계값 설정하기](../../configure-thresholds/index.md)를 참고하세요.

### Field overrides

재정의를 사용하면 특정 필드나 시리즈의 시각화 설정을 맞춤 설정할 수 있습니다. 재정의 규칙을 추가하면 특정 필드 집합을 대상으로 하며 해당 필드가 표시되는 방식에 대한 여러 옵션을 정의할 수 있습니다.

다음 재정의 옵션 중에서 선택합니다.

| 옵션 | 설명 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Fields with name | 사용할 수 있는 모든 필드의 목록에서 필드를 선택합니다. |
| Field with name matching regex | 정규 표현식으로 재정의할 필드를 지정합니다. |
| Fields with type | 문자열, 숫자, 시간 같은 유형으로 필드를 선택합니다. |
| Fields returned by query | A, B, C 같은 특정 쿼리가 반환한 모든 필드를 선택합니다. |
| Fields with values | **Min**, **Max**, **Count**, **Total** 같은 정의된 리듀서 조건이 반환한 모든 필드를 선택합니다. |

더 알아보려면 [필드 재정의 설정하기](../../configure-overrides/index.md)를 참고하세요.
