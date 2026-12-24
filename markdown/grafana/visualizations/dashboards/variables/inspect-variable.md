<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/variables/inspect-variable/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 변수 관리 및 검사하기

사이드바의 **Variables** 섹션에서 변수를 [추가](add-template-variables.md)하고 기존 변수를 관리할 수 있습니다. 변수를 검사하여 변수 간의 종속성을 식별할 수도 있습니다.

[그림: 사이드바의 대시보드 옵션에 있는 변수 섹션](https://grafana.com/media/docs/grafana/dashboards/screenshot-manage-variables-v13.2.png)

## 변수 관리하기

사이드바의 **Variables** 섹션에서 다음 작업을 할 수 있습니다.

- **편집**: 제어에서 **Select**를 클릭하여 사이드바에서 열고 업데이트합니다. 그런 다음 다음 옵션에 접근할 수 있습니다.
    - **복제**: 사이드바 헤더의 복제 아이콘을 클릭하여 변수를 복제합니다. 그러면 원래 변수의 이름 앞에 `copy`와 사본 번호가 붙은 변수 사본이 만들어집니다(예: "copy1").
    - **삭제**: 사이드바 헤더의 휴지통 아이콘을 클릭하여 변수를 삭제합니다.
- **순서 변경**: 제어를 끌어서 놓아 순서를 변경합니다.
- **표시 변경**: 하위 섹션 **Above dashboard**, **Controls menu**, **Hidden** 사이에서 제어를 끌어서 놓아 제어 표시 옵션을 업데이트합니다. 링크는 숨길 수 없습니다.

## 변수 검사하기

변수를 관리하는 것 외에도 **Variables** 섹션에서는 변수에 종속성이 있는지 빠르게 식별할 수 있습니다.
확인하려면 목록 아래쪽의 **Show dependencies**를 클릭합니다. 그러면 종속성 다이어그램이 열립니다.

[그림: 대시보드 변수 간의 관계를 보여 주는 종속성 맵](https://grafana.com/media/docs/grafana/dashboards/screenshot-variable-dependencies-v13.2.png)
